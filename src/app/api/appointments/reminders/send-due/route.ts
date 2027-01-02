import { NextResponse } from 'next/server'
import { requireRole, toErrorResponse } from '@/lib/auth/account'
import { supabaseAdmin } from '@/lib/commercial/admin-client'
import { sendAppointmentWhatsAppNotice } from '@/lib/appointments/messaging'
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from '@/lib/rate-limit'

/**
 * POST /api/appointments/reminders/send-due (agent+)
 *
 * Allows clinic/hospital reception staff to send due appointment reminders
 * strictly for their own workspace immediately — without waiting for the
 * daily scheduled cron job. Respects `STOP` / opt-out consent guards and
 * stamps `reminder_sent_at` so reminders never send twice.
 */
export async function POST() {
  try {
    const ctx = await requireRole('agent')
    const limit = checkRateLimit(
      `appointments-reminders:${ctx.accountId}:${ctx.userId}`,
      RATE_LIMITS.appointments,
    )
    if (!limit.success) return rateLimitResponse(limit)

    const admin = supabaseAdmin()
    const now = new Date()

    const { data: settings } = await admin
      .from('appointment_settings')
      .select(
        'clinic_name, timezone, reminder_hours_before, reminder_template_name, template_language',
      )
      .eq('account_id', ctx.accountId)
      .maybeSingle()

    const leadHours = settings?.reminder_hours_before ?? 24
    const windowEnd = new Date(now.getTime() + leadHours * 60 * 60_000).toISOString()

    const { data: rows, error } = await admin
      .from('appointments')
      .select(
        'id, contact_id, patient_name, patient_phone, slot_start, booking_code, appointment_providers(name)',
      )
      .eq('account_id', ctx.accountId)
      .in('status', ['confirmed', 'rescheduled'])
      .is('reminder_sent_at', null)
      .gt('slot_start', now.toISOString())
      .lte('slot_start', windowEnd)
      .order('slot_start', { ascending: true })
      .limit(50)

    if (error) {
      console.error('[appointments/reminders/send-due] lookup failed:', error.message)
      return NextResponse.json({ error: 'Could not load due appointments.' }, { status: 500 })
    }

    let sent = 0
    let skippedOptedOut = 0
    let failed = 0

    for (const row of rows ?? []) {
      const providerJoin = row.appointment_providers as
        | { name?: string }
        | { name?: string }[]
        | null
      const providerName = Array.isArray(providerJoin)
        ? providerJoin[0]?.name || 'Doctor'
        : providerJoin?.name || 'Doctor'

      // Atomically claim before sending so concurrent clicks never double-send.
      const claimStamp = new Date().toISOString()
      const { data: claimed } = await admin
        .from('appointments')
        .update({ reminder_sent_at: claimStamp })
        .eq('id', row.id)
        .eq('account_id', ctx.accountId)
        .is('reminder_sent_at', null)
        .select('id')
        .maybeSingle()
      if (!claimed) continue

      const res = await sendAppointmentWhatsAppNotice({
        admin,
        accountId: ctx.accountId,
        appointmentId: row.id,
        contactId: row.contact_id,
        patientName: row.patient_name,
        patientPhone: row.patient_phone,
        providerName,
        clinicName: settings?.clinic_name || 'Our Clinic',
        bookingCode: row.booking_code,
        slotStartIso: row.slot_start,
        timezone: settings?.timezone || 'Asia/Kolkata',
        templateName: settings?.reminder_template_name ?? null,
        templateLanguage: settings?.template_language || 'en',
        kind: 'reminder',
      })

      if (res.sent) {
        sent++
      } else if (res.skippedReason === 'opted_out') {
        // Keep stamp so opted-out patients are not re-scanned repeatedly.
        skippedOptedOut++
      } else {
        // Release claim on transient/config failure so staff or cron can retry.
        await admin
          .from('appointments')
          .update({ reminder_sent_at: null })
          .eq('id', row.id)
          .eq('account_id', ctx.accountId)
          .eq('reminder_sent_at', claimStamp)
        failed++
      }
    }

    return NextResponse.json({
      checked: rows?.length ?? 0,
      sent,
      skippedOptedOut,
      failed,
    })
  } catch (err) {
    return toErrorResponse(err)
  }
}
