import type { SupabaseClient } from '@supabase/supabase-js';
import { isUuid } from '@/lib/api/v1/pagination';
import {
  classifyClinicMessage,
  parseReasonAndDate,
  type ClinicChatStep,
} from './chat-bot';
import { getLocalDateStr } from './daily-report';
import {
  DEFAULT_EMERGENCY_DISCLAIMER,
  formatAppointmentDateTime,
  generateAvailableSlots,
  generateBookingCode,
} from './slots';
import { notifyWaitlistForFreedSlot } from './waitlist-service';
import { queryAccountWhatsAppConfig } from '@/lib/whatsapp/config-selector';
import { decrypt } from '@/lib/whatsapp/encryption';
import {
  sendInteractiveButtons,
  sendTextMessage,
} from '@/lib/whatsapp/meta-api';
import { isOptedOutContact } from '@/lib/whatsapp/opt-out';

interface ProviderRow {
  id: string;
  name: string;
  department: string;
  slot_duration_minutes: number;
  working_days: number[];
  day_start_time: string;
  day_end_time: string;
  break_start_time: string | null;
  break_end_time: string | null;
}

interface SessionRow {
  account_id: string;
  contact_id: string;
  step: ClinicChatStep;
  draft_name: string | null;
  draft_reason: string | null;
  draft_date: string | null;
  selected_provider_id: string | null;
  selected_appointment_id: string | null;
}

const SESSION_TTL_MS = 2 * 60 * 60_000;

async function safeSendButtons(
  phoneNumberId: string,
  accessToken: string,
  to: string,
  bodyText: string,
  buttons: { id: string; title: string }[],
  footerText?: string,
) {
  const safeButtons = buttons.slice(0, 3).map((b) => ({
    id: b.id,
    title: b.title.slice(0, 20),
  }));
  try {
    await sendInteractiveButtons({
      phoneNumberId,
      accessToken,
      to,
      bodyText,
      footerText,
      buttons: safeButtons,
    });
  } catch {
    await sendTextMessage({
      phoneNumberId,
      accessToken,
      to,
      text: `${bodyText}\n${safeButtons.map((b, i) => `${i + 1}. ${b.title}`).join('  ')}`,
    });
  }
}

async function fetchOpenSlotsForDate(
  admin: SupabaseClient,
  accountId: string,
  provider: ProviderRow,
  dateStr: string,
  timeZone: string,
) {
  const windowStart = new Date(Date.parse(`${dateStr}T00:00:00Z`) - 24 * 60 * 60_000).toISOString();
  const windowEnd = new Date(Date.parse(`${dateStr}T00:00:00Z`) + 48 * 60 * 60_000).toISOString();
  const { data: existing } = await admin
    .from('appointments')
    .select('slot_start')
    .eq('account_id', accountId)
    .eq('provider_id', provider.id)
    .in('status', ['pending', 'confirmed', 'rescheduled'])
    .gte('slot_start', windowStart)
    .lte('slot_start', windowEnd);

  return generateAvailableSlots({
    dateStr,
    timeZone,
    provider: {
      slotDurationMinutes: provider.slot_duration_minutes,
      workingDays: provider.working_days,
      dayStartTime: provider.day_start_time,
      dayEndTime: provider.day_end_time,
      breakStartTime: provider.break_start_time,
      breakEndTime: provider.break_end_time,
    },
    bookedStartsIso: (existing ?? []).map((r) => r.slot_start),
    now: new Date(),
    minLeadMinutes: 15,
  });
}

async function saveSession(
  admin: SupabaseClient,
  accountId: string,
  contactId: string,
  conversationId: string,
  phoneNumberId: string,
  patch: Partial<SessionRow> & { step: ClinicChatStep },
) {
  await admin.from('appointment_chat_sessions').upsert(
    {
      account_id: accountId,
      contact_id: contactId,
      conversation_id: conversationId,
      phone_number_id: phoneNumberId,
      ...patch,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'account_id,contact_id' },
  );
}

export function isStandaloneCancelKeyword(text: string | null | undefined): boolean {
  if (!text) return false;
  const normalized = text
    .trim()
    .toLowerCase()
    .replace(/[.!?,;:]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return normalized === 'cancel';
}

export async function hasUpcomingClinicAppointment(
  admin: SupabaseClient,
  input: { accountId: string; patientPhone: string },
): Promise<boolean> {
  try {
    const phoneDigits = input.patientPhone.replace(/\D+/g, '');
    if (!phoneDigits) return false;
    const { data: providers } = await admin
      .from('appointment_providers')
      .select('id')
      .eq('account_id', input.accountId)
      .eq('is_active', true)
      .limit(1);
    if (!providers || providers.length === 0) return false;

    const { data: settings } = await admin
      .from('appointment_settings')
      .select('whatsapp_booking_enabled')
      .eq('account_id', input.accountId)
      .maybeSingle();
    if (settings && settings.whatsapp_booking_enabled === false) return false;

    const { data: apt } = await admin
      .from('appointments')
      .select('id')
      .eq('account_id', input.accountId)
      .in('patient_phone', [phoneDigits, `+${phoneDigits}`])
      .in('status', ['pending', 'confirmed', 'rescheduled'])
      .gt('slot_start', new Date().toISOString())
      .limit(1)
      .maybeSingle();
    return Boolean(apt?.id);
  } catch {
    return false;
  }
}

/**
 * Handles WhatsApp patient intake, multi-doctor matching, live Postgres slot
 * booking, self-service Reschedule/Cancel, and atomic first-YES-wins Waitlist
 * claiming. Returns `{ consumed: false }` immediately for non-clinic workspaces
 * or unrelated messages so existing flows/automations/AI are completely untouched.
 */
export async function handleClinicInboundMessage(
  admin: SupabaseClient,
  input: {
    accountId: string;
    contactId: string;
    conversationId: string;
    patientPhone: string;
    patientName: string | null;
    inboundText: string;
    interactiveReplyId: string | null;
    allowStandaloneCancel?: boolean;
  },
): Promise<{ consumed: boolean }> {
  try {
    // 1. Check opt-out first (STOP always wins).
    const { data: contactRow } = await admin
      .from('contacts')
      .select('consent_status, name')
      .eq('id', input.contactId)
      .eq('account_id', input.accountId)
      .maybeSingle();
    if (isOptedOutContact(contactRow)) return { consumed: false };

    // 2. Load clinic settings + active providers (early exit for non-clinics).
    const [{ data: settings, error: setErr }, { data: providers, error: provErr }] =
      await Promise.all([
        admin
          .from('appointment_settings')
          .select('clinic_name, timezone, whatsapp_booking_enabled, disclaimer')
          .eq('account_id', input.accountId)
          .maybeSingle(),
        admin
          .from('appointment_providers')
          .select(
            'id, name, department, slot_duration_minutes, working_days, day_start_time, day_end_time, break_start_time, break_end_time',
          )
          .eq('account_id', input.accountId)
          .eq('is_active', true)
          .order('created_at', { ascending: true }),
      ]);

    if (setErr || provErr || !providers || providers.length === 0) {
      return { consumed: false };
    }
    if (settings && settings.whatsapp_booking_enabled === false) {
      return { consumed: false };
    }

    const clinicName = settings?.clinic_name || 'Our Clinic';
    const timeZone = settings?.timezone || 'Asia/Kolkata';
    const disclaimer = settings?.disclaimer || DEFAULT_EMERGENCY_DISCLAIMER;
    const activeProviders = providers as ProviderRow[];
    const phoneDigits = input.patientPhone.replace(/\D+/g, '');
    if (!phoneDigits) {
      // Username-only BSUID sender without phone number — skip phone-based clinic flow safely.
      return { consumed: false };
    }
    const phoneLookupVariants = [phoneDigits, `+${phoneDigits}`];

    // 3. Load active chat session + active waitlist offer for this patient.
    const [{ data: sessionRow }, { data: offeredWait }] = await Promise.all([
      admin
        .from('appointment_chat_sessions')
        .select(
          'account_id, contact_id, step, draft_name, draft_reason, draft_date, selected_provider_id, selected_appointment_id, updated_at',
        )
        .eq('account_id', input.accountId)
        .eq('contact_id', input.contactId)
        .maybeSingle(),
      admin
        .from('appointment_waitlist')
        .select('id, offered_provider_id, offered_slot_start')
        .eq('account_id', input.accountId)
        .in('patient_phone', phoneLookupVariants)
        .eq('status', 'offered')
        .order('offered_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    const sessionFresh =
      sessionRow &&
      sessionRow.step !== 'idle' &&
      Date.now() - Date.parse(sessionRow.updated_at) < SESSION_TTL_MS;
    const session: SessionRow | null = sessionFresh ? (sessionRow as SessionRow) : null;

    const rawIntent = classifyClinicMessage(
      input.inboundText,
      input.interactiveReplyId,
      Boolean(offeredWait),
    );
    const intent =
      rawIntent.type === 'text' &&
      input.allowStandaloneCancel &&
      isStandaloneCancelKeyword(input.inboundText)
        ? ({ type: 'start_cancel' } as const)
        : rawIntent;

    // Early exit when no active session and message is unrelated chat.
    if (!session && intent.type === 'text') {
      return { consumed: false };
    }

    // 4. Load WhatsApp credentials.
    const { data: cfg } = await queryAccountWhatsAppConfig<{
      phone_number_id: string;
      access_token: string;
    }>(admin, input.accountId, { columns: 'phone_number_id, access_token' });
    if (!cfg?.phone_number_id || !cfg?.access_token) {
      return { consumed: false };
    }
    const accessToken = decrypt(cfg.access_token);
    const phoneNumberId = cfg.phone_number_id;
    const reply = (text: string) =>
      sendTextMessage({ phoneNumberId, accessToken, to: phoneDigits, text });

    // --- A. First-YES-wins Waitlist Auto-Claim ---
    if (intent.type === 'waitlist_yes' && offeredWait) {
      const bookingCode = generateBookingCode();
      const { data: claimData, error: claimErr } = await admin.rpc('claim_waitlist_slot', {
        p_waitlist_id: offeredWait.id,
        p_booking_code: bookingCode,
      });

      if (claimErr) {
        console.error('[clinic-bot] claim_waitlist_slot failed:', claimErr.message);
        return { consumed: false };
      }
      const result = claimData as {
        outcome?: string;
        appointment_id?: string;
        booking_code?: string;
        provider_id?: string;
        slot_start?: string;
      };

      if (result.outcome === 'booked' && result.slot_start && result.appointment_id) {
        const doc = activeProviders.find((p) => p.id === result.provider_id);
        const when = formatAppointmentDateTime(new Date(result.slot_start), timeZone);
        await safeSendButtons(
          phoneNumberId,
          accessToken,
          phoneDigits,
          `Confirmed from waitlist!\nDoctor: ${doc?.name ?? 'Doctor'}\nWhen: ${when}\nBooking ID: ${result.booking_code ?? bookingCode}`,
          [
            { id: `apt_act:reschedule:${result.appointment_id}`, title: 'Reschedule' },
            { id: `apt_act:cancel:${result.appointment_id}`, title: 'Cancel' },
          ],
        );
      } else {
        await reply(
          'Sorry, that slot was just taken by another patient. You remain on the waitlist for the next opening.',
        );
      }
      return { consumed: true };
    }

    // --- B. Interactive Confirmation / Cancel / Reschedule actions ---
    if (intent.type === 'action_confirm' && isUuid(intent.appointmentId)) {
      const { data: apt } = await admin
        .from('appointments')
        .select('id, booking_code, slot_start')
        .eq('id', intent.appointmentId)
        .eq('account_id', input.accountId)
        .maybeSingle();
      if (apt) {
        await reply(
          `Thank you! Your appointment (${apt.booking_code}) on ${formatAppointmentDateTime(new Date(apt.slot_start), timeZone)} is confirmed.`,
        );
        return { consumed: true };
      }
      return { consumed: false };
    }

    if (intent.type === 'action_cancel' && isUuid(intent.appointmentId)) {
      const { data: apt } = await admin
        .from('appointments')
        .select('id, provider_id, slot_start, slot_end, status, booking_code')
        .eq('id', intent.appointmentId)
        .eq('account_id', input.accountId)
        .maybeSingle();
      if (apt && apt.status !== 'cancelled') {
        await admin
          .from('appointments')
          .update({ status: 'cancelled', updated_at: new Date().toISOString() })
          .eq('id', apt.id)
          .eq('account_id', input.accountId);
        await reply(`Your appointment (${apt.booking_code}) has been cancelled. Reply BOOK anytime for a new slot.`);
        await notifyWaitlistForFreedSlot(admin, {
          accountId: input.accountId,
          providerId: apt.provider_id,
          slotStartIso: apt.slot_start,
          slotEndIso: apt.slot_end,
          clinicName,
          timezone: timeZone,
        }).catch(() => {});
        return { consumed: true };
      }
      return { consumed: false };
    }

    if (intent.type === 'action_reschedule' && isUuid(intent.appointmentId)) {
      const { data: apt } = await admin
        .from('appointments')
        .select('id, provider_id, slot_start')
        .eq('id', intent.appointmentId)
        .eq('account_id', input.accountId)
        .maybeSingle();
      const doc = activeProviders.find((p) => p.id === apt?.provider_id);
      if (apt && doc) {
        const targetDate = getLocalDateStr(new Date(apt.slot_start), timeZone);
        const openSlots = await fetchOpenSlotsForDate(admin, input.accountId, doc, targetDate, timeZone);
        if (openSlots.length === 0) {
          await reply(`No other open slots left for ${doc.name} on ${targetDate}. Reply with another date (e.g. tomorrow) to rebook.`);
          await saveSession(admin, input.accountId, input.contactId, input.conversationId, phoneNumberId, {
            step: 'ask_reason_date',
            selected_provider_id: doc.id,
            selected_appointment_id: apt.id,
          });
          return { consumed: true };
        }
        await saveSession(admin, input.accountId, input.contactId, input.conversationId, phoneNumberId, {
          step: 'reschedule_slot',
          selected_provider_id: doc.id,
          selected_appointment_id: apt.id,
          draft_date: targetDate,
        });
        await safeSendButtons(
          phoneNumberId,
          accessToken,
          phoneDigits,
          `Sure! Pick a new time with ${doc.name} (${targetDate}):`,
          openSlots.slice(0, 3).map((s) => ({ id: `apt_resched:${s.startIso}`, title: s.label })),
        );
        return { consumed: true };
      }
    }

    if (intent.type === 'start_cancel' || intent.type === 'start_reschedule') {
      const { data: nextApt } = await admin
        .from('appointments')
        .select('id, booking_code, slot_start, appointment_providers(name)')
        .eq('account_id', input.accountId)
        .in('patient_phone', phoneLookupVariants)
        .in('status', ['pending', 'confirmed', 'rescheduled'])
        .gt('slot_start', new Date().toISOString())
        .order('slot_start', { ascending: true })
        .limit(1)
        .maybeSingle();

      if (!nextApt) {
        await reply('No upcoming appointment found for this number. Reply BOOK to schedule a new visit.');
        return { consumed: true };
      }
      const docName = Array.isArray(nextApt.appointment_providers)
        ? nextApt.appointment_providers[0]?.name
        : (nextApt.appointment_providers as { name?: string } | null)?.name;
      await safeSendButtons(
        phoneNumberId,
        accessToken,
        phoneDigits,
        `Found ${nextApt.booking_code} with ${docName ?? 'Doctor'} on ${formatAppointmentDateTime(new Date(nextApt.slot_start), timeZone)}. What would you like to do?`,
        [
          { id: `apt_act:reschedule:${nextApt.id}`, title: 'Reschedule' },
          { id: `apt_act:cancel:${nextApt.id}`, title: 'Cancel' },
        ],
        'Reply STOP to opt out',
      );
      return { consumed: true };
    }

    // --- C. Select rescheduled slot ---
    if (intent.type === 'select_reschedule_slot' && session?.selected_appointment_id && session.selected_provider_id) {
      const doc = activeProviders.find((p) => p.id === session.selected_provider_id);
      if (!doc) return { consumed: false };
      const start = new Date(intent.slotStartIso);
      if (Number.isNaN(start.getTime()) || start.getTime() <= Date.now()) {
        await reply('That time slot is no longer valid. Please reply RESCHEDULE to pick a fresh slot.');
        return { consumed: true };
      }
      const slotDateStr = getLocalDateStr(start, timeZone);
      const validSlots = await fetchOpenSlotsForDate(admin, input.accountId, doc, slotDateStr, timeZone);
      const matchedSlot = validSlots.find(
        (s) => Math.abs(new Date(s.startIso).getTime() - start.getTime()) < 60_000,
      );
      if (!matchedSlot) {
        await reply('That time slot is no longer open. Please reply RESCHEDULE to pick another available time.');
        return { consumed: true };
      }
      const confirmedStart = new Date(matchedSlot.startIso);
      const confirmedEnd = new Date(matchedSlot.endIso);
      const { data: oldApt } = await admin
        .from('appointments')
        .select('provider_id, slot_start, slot_end, booking_code')
        .eq('id', session.selected_appointment_id)
        .eq('account_id', input.accountId)
        .maybeSingle();

      const { error: updErr } = await admin
        .from('appointments')
        .update({
          slot_start: confirmedStart.toISOString(),
          slot_end: confirmedEnd.toISOString(),
          status: 'rescheduled',
          reminder_sent_at: null,
          reminder_1h_sent_at: null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', session.selected_appointment_id)
        .eq('account_id', input.accountId);

      if (updErr) {
        await reply('That time slot was just booked. Please reply BOOK to see fresh open timings.');
        return { consumed: true };
      }

      await saveSession(admin, input.accountId, input.contactId, input.conversationId, phoneNumberId, {
        step: 'idle',
      });
      const when = formatAppointmentDateTime(confirmedStart, timeZone);
      await safeSendButtons(
        phoneNumberId,
        accessToken,
        phoneDigits,
        `Rescheduled!\nDoctor: ${doc.name}\nNew time: ${when}\nBooking ID: ${oldApt?.booking_code ?? ''}`,
        [
          { id: `apt_act:reschedule:${session.selected_appointment_id}`, title: 'Reschedule' },
          { id: `apt_act:cancel:${session.selected_appointment_id}`, title: 'Cancel' },
        ],
      );
      if (oldApt) {
        await notifyWaitlistForFreedSlot(admin, {
          accountId: input.accountId,
          providerId: oldApt.provider_id,
          slotStartIso: oldApt.slot_start,
          slotEndIso: oldApt.slot_end,
          clinicName,
          timezone: timeZone,
        }).catch(() => {});
      }
      return { consumed: true };
    }

    // --- D. Guided New Booking Flow ---
    if (intent.type === 'start_booking') {
      await saveSession(admin, input.accountId, input.contactId, input.conversationId, phoneNumberId, {
        step: 'ask_name',
        draft_name: null,
        draft_reason: null,
        draft_date: null,
        selected_provider_id: null,
        selected_appointment_id: null,
      });
      await reply(
        `Hello! I'm the ${clinicName} appointment assistant. What is the patient's full name?\n\n(${disclaimer})`,
      );
      return { consumed: true };
    }

    if (session?.step === 'ask_name' && intent.type === 'text') {
      const name = intent.text.slice(0, 120) || input.patientName || 'Patient';
      await saveSession(admin, input.accountId, input.contactId, input.conversationId, phoneNumberId, {
        step: 'ask_reason_date',
        draft_name: name,
      });
      await reply(
        `Thanks, ${name}! Briefly share the reason/problem and preferred date (for example: "Fever, tomorrow" or "2026-12-31").`,
      );
      return { consumed: true };
    }

    if (session?.step === 'ask_reason_date' && intent.type === 'text') {
      const { reason, dateStr } = parseReasonAndDate(intent.text, timeZone);

      // Single doctor -> jump straight to live slots
      if (activeProviders.length === 1) {
        const doc = activeProviders[0];
        const openSlots = await fetchOpenSlotsForDate(admin, input.accountId, doc, dateStr, timeZone);
        if (openSlots.length === 0) {
          await reply(`No open slots left with ${doc.name} on ${dateStr}. Reply with another date (e.g. tomorrow) to check again.`);
          return { consumed: true };
        }
        await saveSession(admin, input.accountId, input.contactId, input.conversationId, phoneNumberId, {
          step: 'choose_slot',
          draft_name: session.draft_name,
          draft_reason: reason,
          draft_date: dateStr,
          selected_provider_id: doc.id,
        });
        await safeSendButtons(
          phoneNumberId,
          accessToken,
          phoneDigits,
          `Available timings with ${doc.name} on ${dateStr}:`,
          openSlots.slice(0, 3).map((s) => ({ id: `apt_slot:${s.startIso}`, title: s.label })),
        );
        return { consumed: true };
      }

      await saveSession(admin, input.accountId, input.contactId, input.conversationId, phoneNumberId, {
        step: 'choose_provider',
        draft_name: session.draft_name,
        draft_reason: reason,
        draft_date: dateStr,
      });
      await safeSendButtons(
        phoneNumberId,
        accessToken,
        phoneDigits,
        'Which specialist would you like to consult?',
        activeProviders.slice(0, 3).map((p) => ({
          id: `apt_prov:${p.id}`,
          title: p.department || p.name,
        })),
      );
      return { consumed: true };
    }

    if (intent.type === 'select_provider' && isUuid(intent.providerId)) {
      const doc = activeProviders.find((p) => p.id === intent.providerId);
      if (!doc) return { consumed: false };
      const dateStr = session?.draft_date || getLocalDateStr(new Date(), timeZone);
      const openSlots = await fetchOpenSlotsForDate(admin, input.accountId, doc, dateStr, timeZone);
      if (openSlots.length === 0) {
        await reply(`No open slots left with ${doc.name} on ${dateStr}. Reply with another date (e.g. tomorrow).`);
        await saveSession(admin, input.accountId, input.contactId, input.conversationId, phoneNumberId, {
          step: 'ask_reason_date',
          draft_name: session?.draft_name ?? input.patientName ?? 'Patient',
          selected_provider_id: doc.id,
        });
        return { consumed: true };
      }
      await saveSession(admin, input.accountId, input.contactId, input.conversationId, phoneNumberId, {
        step: 'choose_slot',
        draft_name: session?.draft_name ?? input.patientName ?? 'Patient',
        draft_reason: session?.draft_reason ?? 'Consultation',
        draft_date: dateStr,
        selected_provider_id: doc.id,
      });
      await safeSendButtons(
        phoneNumberId,
        accessToken,
        phoneDigits,
        `Available timings with ${doc.name} on ${dateStr}:`,
        openSlots.slice(0, 3).map((s) => ({ id: `apt_slot:${s.startIso}`, title: s.label })),
      );
      return { consumed: true };
    }

    if (intent.type === 'select_slot' && session?.selected_provider_id) {
      const doc = activeProviders.find((p) => p.id === session.selected_provider_id);
      if (!doc) return { consumed: false };
      const start = new Date(intent.slotStartIso);
      if (Number.isNaN(start.getTime()) || start.getTime() <= Date.now()) {
        await reply('That time slot is no longer valid. Please reply BOOK to see fresh open timings.');
        return { consumed: true };
      }
      const slotDateStr = getLocalDateStr(start, timeZone);
      const validSlots = await fetchOpenSlotsForDate(admin, input.accountId, doc, slotDateStr, timeZone);
      const matchedSlot = validSlots.find(
        (s) => Math.abs(new Date(s.startIso).getTime() - start.getTime()) < 60_000,
      );
      if (!matchedSlot) {
        await reply('That slot is no longer available. Please reply BOOK to pick another open time.');
        return { consumed: true };
      }
      const confirmedStart = new Date(matchedSlot.startIso);
      const confirmedEnd = new Date(matchedSlot.endIso);
      const bookingCode = generateBookingCode();
      const patientName = session.draft_name || input.patientName || contactRow?.name || 'Patient';

      const { data: created, error: insErr } = await admin
        .from('appointments')
        .insert({
          account_id: input.accountId,
          provider_id: doc.id,
          contact_id: input.contactId,
          conversation_id: input.conversationId,
          patient_name: patientName,
          patient_phone: phoneDigits,
          reason: session.draft_reason || null,
          source: 'whatsapp',
          slot_start: confirmedStart.toISOString(),
          slot_end: confirmedEnd.toISOString(),
          status: 'confirmed',
          booking_code: bookingCode,
          confirmation_sent_at: new Date().toISOString(),
          dpdp_consent_at: new Date().toISOString(),
        })
        .select('id, booking_code')
        .single();

      if (insErr) {
        if (insErr.code === '23505') {
          await reply('That slot was just booked by someone else! Reply BOOK to pick another open time.');
          return { consumed: true };
        }
        console.error('[clinic-bot] insert appointment failed:', insErr.message);
        return { consumed: false };
      }

      await saveSession(admin, input.accountId, input.contactId, input.conversationId, phoneNumberId, {
        step: 'idle',
      });
      const when = formatAppointmentDateTime(confirmedStart, timeZone);
      await safeSendButtons(
        phoneNumberId,
        accessToken,
        phoneDigits,
        `Appointment confirmed!\nPatient: ${patientName}\nDoctor: ${doc.name}\nWhen: ${when}\nBooking ID: ${created.booking_code}`,
        [
          { id: `apt_act:reschedule:${created.id}`, title: 'Reschedule' },
          { id: `apt_act:cancel:${created.id}`, title: 'Cancel' },
        ],
        'Reply STOP to opt out',
      );
      return { consumed: true };
    }

    return { consumed: false };
  } catch (err) {
    console.warn('[clinic-bot] inbound handler failed softly:', err);
    return { consumed: false };
  }
}
