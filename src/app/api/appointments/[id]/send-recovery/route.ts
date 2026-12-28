import { NextResponse } from 'next/server';

import { isUuid } from '@/lib/api/v1/pagination';
import { sendAppointmentWhatsAppNotice } from '@/lib/appointments/messaging';
import { requireRole, toErrorResponse } from '@/lib/auth/account';
import { supabaseAdmin } from '@/lib/commercial/admin-client';
import {
  checkRateLimit,
  RATE_LIMITS,
  rateLimitResponse,
} from '@/lib/rate-limit';
import { resolveSiteUrl } from '@/lib/site-url';

const RECOVERABLE_STATUSES = new Set(['no_show', 'cancelled']);

/**
 * POST /api/appointments/[id]/send-recovery (agent+)
 *
 * Sends a polite, single-bubble reschedule link via the workspace's connected
 * WhatsApp Cloud API number for a `no_show` or `cancelled` appointment.
 * Respects `STOP` / opt-out consent guards and strictly checks `account_id`.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const ctx = await requireRole('agent');
    const limit = checkRateLimit(
      `appointments-recovery:${ctx.accountId}:${ctx.userId}`,
      RATE_LIMITS.appointments,
    );
    if (!limit.success) return rateLimitResponse(limit);

    const { id } = await params;
    if (!isUuid(id)) {
      return NextResponse.json(
        { error: 'Invalid appointment ID.' },
        { status: 400 },
      );
    }

    const admin = supabaseAdmin();
    const [{ data: apt, error: aptErr }, { data: settings }] = await Promise.all([
      admin
        .from('appointments')
        .select(
          'id, contact_id, patient_name, patient_phone, slot_start, status, booking_code, appointment_providers(name)',
        )
        .eq('id', id)
        .eq('account_id', ctx.accountId)
        .maybeSingle(),
      admin
        .from('appointment_settings')
        .select('clinic_name, public_slug, timezone')
        .eq('account_id', ctx.accountId)
        .maybeSingle(),
    ]);

    if (aptErr) {
      console.error('[appointments/send-recovery] lookup failed:', aptErr.message);
      return NextResponse.json(
        { error: 'Could not load appointment.' },
        { status: 500 },
      );
    }
    if (!apt) {
      return NextResponse.json(
        { error: 'Appointment not found.' },
        { status: 404 },
      );
    }
    if (!RECOVERABLE_STATUSES.has(apt.status)) {
      return NextResponse.json(
        { error: 'Recovery nudges are only for no-show or cancelled slots.' },
        { status: 400 },
      );
    }

    const providerJoin = Array.isArray(apt.appointment_providers)
      ? apt.appointment_providers[0]
      : apt.appointment_providers;
    const origin = resolveSiteUrl(request.headers.get('origin') ?? undefined);
    const bookingUrl = settings?.public_slug
      ? `${origin}/book/${encodeURIComponent(settings.public_slug)}`
      : null;

    const result = await sendAppointmentWhatsAppNotice({
      admin,
      accountId: ctx.accountId,
      contactId: apt.contact_id,
      patientName: apt.patient_name,
      patientPhone: apt.patient_phone,
      providerName: providerJoin?.name ?? 'our team',
      clinicName: settings?.clinic_name ?? 'our desk',
      bookingCode: apt.booking_code,
      slotStartIso: apt.slot_start,
      timezone: settings?.timezone ?? 'Asia/Kolkata',
      bookingUrl,
      kind: 'recovery',
    });

    return NextResponse.json({
      ok: true,
      sent: result.sent,
      skippedReason: result.skippedReason ?? null,
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}
