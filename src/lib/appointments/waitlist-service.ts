import type { SupabaseClient } from '@supabase/supabase-js';
import { queryAccountWhatsAppConfig } from '@/lib/whatsapp/config-selector';
import { decrypt } from '@/lib/whatsapp/encryption';
import { sendTemplateMessage, sendTextMessage } from '@/lib/whatsapp/meta-api';
import { isOptedOutContact } from '@/lib/whatsapp/opt-out';
import { formatAppointmentDateTime } from './slots';
import {
  buildWaitlistOfferMessage,
  waitlistMatchesFreedSlot,
} from './waitlist';

interface WaitlistRow {
  id: string;
  provider_id: string | null;
  contact_id: string | null;
  patient_name: string;
  patient_phone: string;
  preferred_date: string | null;
  status: string;
}

/**
 * Broadcasts a newly cancelled future appointment slot to matching waitlisted
 * patients (first-YES-wins via `claim_waitlist_slot` RPC). Respects STOP opt-outs
 * and fails softly if WhatsApp is unconfigured or migration 086 isn't pushed.
 */
export async function notifyWaitlistForFreedSlot(
  admin: SupabaseClient,
  input: {
    accountId: string;
    providerId: string;
    slotStartIso: string;
    slotEndIso: string;
    clinicName?: string;
    providerName?: string;
    timezone?: string;
    maxNotify?: number;
  },
): Promise<{ matched: number; notified: number; skippedOptedOut: number }> {
  if (new Date(input.slotStartIso).getTime() <= Date.now()) {
    return { matched: 0, notified: 0, skippedOptedOut: 0 };
  }

  const maxNotify = Math.min(20, Math.max(1, input.maxNotify ?? 10));

  const [{ data: waitingRows, error: wErr }, { data: settings }, { data: provider }] =
    await Promise.all([
      admin
        .from('appointment_waitlist')
        .select('id, provider_id, contact_id, patient_name, patient_phone, preferred_date, status')
        .eq('account_id', input.accountId)
        .eq('status', 'waiting')
        .order('created_at', { ascending: true })
        .limit(50),
      admin
        .from('appointment_settings')
        .select('clinic_name, timezone')
        .eq('account_id', input.accountId)
        .maybeSingle(),
      admin
        .from('appointment_providers')
        .select('name')
        .eq('id', input.providerId)
        .eq('account_id', input.accountId)
        .maybeSingle(),
    ]);

  if (wErr || !waitingRows || waitingRows.length === 0) {
    return { matched: 0, notified: 0, skippedOptedOut: 0 };
  }

  const timezone = input.timezone || settings?.timezone || 'Asia/Kolkata';
  const clinicName = input.clinicName || settings?.clinic_name || 'Our Clinic';
  const providerName = input.providerName || provider?.name || 'the doctor';

  const candidates = (waitingRows as WaitlistRow[])
    .filter((row) =>
      waitlistMatchesFreedSlot(row, input.providerId, input.slotStartIso, timezone),
    )
    .slice(0, maxNotify);

  if (candidates.length === 0) {
    return { matched: 0, notified: 0, skippedOptedOut: 0 };
  }

  // Filter out opted-out contacts (STOP guard)
  const contactIds = candidates
    .map((c) => c.contact_id)
    .filter((id): id is string => Boolean(id));
  const optedOutSet = new Set<string>();
  if (contactIds.length > 0) {
    const { data: contacts } = await admin
      .from('contacts')
      .select('id, consent_status')
      .eq('account_id', input.accountId)
      .in('id', contactIds);
    for (const c of contacts ?? []) {
      if (isOptedOutContact(c)) optedOutSet.add(c.id);
    }
  }

  const { data: cfg } = await queryAccountWhatsAppConfig<{
    phone_number_id: string;
    access_token: string;
  }>(admin, input.accountId, { columns: 'phone_number_id, access_token' });

  const accessToken = cfg?.access_token ? decrypt(cfg.access_token) : null;
  if (!cfg?.phone_number_id || !accessToken) {
    // Do not transition patients to `offered` when WhatsApp isn't configured,
    // otherwise they stay stranded and can never receive a later offer.
    const skippedOptedOut = candidates.filter(
      (row) => row.contact_id && optedOutSet.has(row.contact_id),
    ).length;
    return { matched: candidates.length, notified: 0, skippedOptedOut };
  }

  const offerText = buildWaitlistOfferMessage({
    clinicName,
    providerName,
    slotStartIso: input.slotStartIso,
    timezone,
  });
  const slotLabel = formatAppointmentDateTime(new Date(input.slotStartIso), timezone);
  const templateName = process.env.WAITLIST_WHATSAPP_TEMPLATE_NAME?.trim() || null;
  const templateLanguage = process.env.WAITLIST_WHATSAPP_TEMPLATE_LANGUAGE?.trim() || 'en';

  let notified = 0;
  let skippedOptedOut = 0;
  const nowIso = new Date().toISOString();

  for (const row of candidates) {
    if (row.contact_id && optedOutSet.has(row.contact_id)) {
      skippedOptedOut += 1;
      continue;
    }

    // Atomically claim `waiting` -> `offered` before sending to prevent duplicate offers.
    const { data: claimed } = await admin
      .from('appointment_waitlist')
      .update({
        status: 'offered',
        offered_provider_id: input.providerId,
        offered_slot_start: input.slotStartIso,
        offered_slot_end: input.slotEndIso,
        offered_at: nowIso,
        updated_at: nowIso,
      })
      .eq('id', row.id)
      .eq('account_id', input.accountId)
      .eq('status', 'waiting')
      .select('id')
      .maybeSingle();

    if (!claimed) continue;

    try {
      const to = row.patient_phone.replace(/\D+/g, '');
      if (templateName) {
        await sendTemplateMessage({
          phoneNumberId: cfg.phone_number_id,
          accessToken,
          to,
          accountId: input.accountId,
          templateName,
          language: templateLanguage,
          params: [clinicName, providerName, slotLabel],
        });
      } else {
        await sendTextMessage({
          phoneNumberId: cfg.phone_number_id,
          accessToken,
          to,
          text: offerText,
        });
      }
      notified += 1;
    } catch (err) {
      // Revert back to `waiting` so patients outside Meta's 24h window or hit by
      // transient errors are not permanently stranded in `offered`.
      console.warn('[waitlist] WhatsApp offer send failed (reverted to waiting):', err);
      await admin
        .from('appointment_waitlist')
        .update({
          status: 'waiting',
          offered_provider_id: null,
          offered_slot_start: null,
          offered_slot_end: null,
          offered_at: null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', row.id)
        .eq('account_id', input.accountId)
        .eq('status', 'offered');
    }
  }

  return { matched: candidates.length, notified, skippedOptedOut };
}
