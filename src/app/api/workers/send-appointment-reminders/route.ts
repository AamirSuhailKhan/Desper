import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/commercial/admin-client";
import { verifyCronBearerToken } from "@/lib/commercial/razorpay";
import { sendAppointmentWhatsAppNotice } from "@/lib/appointments/messaging";

export const maxDuration = 60;

/**
 * GET / POST /api/workers/send-appointment-reminders
 *
 * Scans upcoming confirmed/rescheduled appointments inside each clinic's
 * configured `reminder_hours_before` window where `reminder_sent_at IS NULL`,
 * skips opted-out contacts (`STOP` guard), sends via Meta Cloud API, and stamps
 * `reminder_sent_at` so reminders never fire twice.
 */
export async function GET(request: Request) {
  return handleReminders(request);
}

export async function POST(request: Request) {
  return handleReminders(request);
}

async function handleReminders(request: Request) {
  const auth = verifyCronBearerToken(request);
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.status === 503 ? "Cron not configured" : "Unauthorized" },
      { status: auth.status },
    );
  }

  const admin = supabaseAdmin();
  const now = new Date();
  const horizonEnd = new Date(now.getTime() + 72 * 60 * 60_000).toISOString();

  const { data: rows, error } = await admin
    .from("appointments")
    .select(
      "id, account_id, contact_id, patient_name, patient_phone, slot_start, booking_code, appointment_providers(name)",
    )
    .in("status", ["confirmed", "rescheduled"])
    .is("reminder_sent_at", null)
    .gt("slot_start", now.toISOString())
    .lte("slot_start", horizonEnd)
    .order("slot_start", { ascending: true })
    .limit(100);

  if (error) {
    console.error("[workers/send-appointment-reminders] scan failed:", error.message);
    return NextResponse.json({ error: "Reminder scan failed" }, { status: 500 });
  }

  const accountIds = [...new Set((rows ?? []).map((r) => r.account_id))];
  const settingsMap = new Map<
    string,
    {
      clinic_name: string;
      timezone: string;
      reminder_hours_before: number;
      reminder_template_name: string | null;
      template_language: string;
    }
  >();

  if (accountIds.length > 0) {
    const { data: settingsRows } = await admin
      .from("appointment_settings")
      .select(
        "account_id, clinic_name, timezone, reminder_hours_before, reminder_template_name, template_language",
      )
      .in("account_id", accountIds);
    for (const s of settingsRows ?? []) {
      settingsMap.set(s.account_id, s);
    }
  }

  let sent24h = 0;
  let sent1h = 0;
  let skippedOptedOut = 0;
  let skippedOutsideWindow = 0;
  let skippedOther = 0;

  for (const row of rows ?? []) {
    const settings = settingsMap.get(row.account_id);
    const leadHours = settings?.reminder_hours_before ?? 24;
    const msUntil = new Date(row.slot_start).getTime() - now.getTime();
    if (msUntil > leadHours * 60 * 60_000) {
      skippedOutsideWindow++;
      continue;
    }

    const providerJoin = row.appointment_providers as
      | { name?: string }
      | { name?: string }[]
      | null;
    const providerName = Array.isArray(providerJoin)
      ? providerJoin[0]?.name || "Doctor"
      : providerJoin?.name || "Doctor";

    const claimStamp = new Date().toISOString();
    const { data: claimed } = await admin
      .from("appointments")
      .update({ reminder_sent_at: claimStamp })
      .eq("id", row.id)
      .eq("account_id", row.account_id)
      .is("reminder_sent_at", null)
      .select("id")
      .maybeSingle();
    if (!claimed) continue;

    const res = await sendAppointmentWhatsAppNotice({
      admin,
      accountId: row.account_id,
      appointmentId: row.id,
      contactId: row.contact_id,
      patientName: row.patient_name,
      patientPhone: row.patient_phone,
      providerName,
      clinicName: settings?.clinic_name || "Our Clinic",
      bookingCode: row.booking_code,
      slotStartIso: row.slot_start,
      timezone: settings?.timezone || "Asia/Kolkata",
      templateName: settings?.reminder_template_name ?? null,
      templateLanguage: settings?.template_language || "en",
      kind: "reminder",
    });

    if (res.sent) {
      sent24h++;
    } else if (res.skippedReason === "opted_out") {
      // Keep claim stamp so opted-out patients aren't re-scanned repeatedly
      skippedOptedOut++;
    } else {
      // Release claim on transient/unconfigured send failure so next cron retries.
      await admin
        .from("appointments")
        .update({ reminder_sent_at: null })
        .eq("id", row.id)
        .eq("account_id", row.account_id)
        .eq("reminder_sent_at", claimStamp);
      skippedOther++;
    }
  }

  // Second pass: 1-hour-before reminder (requires migration 086).
  const oneHourEnd = new Date(now.getTime() + 65 * 60_000).toISOString();
  const { data: soonRows, error: soonErr } = await admin
    .from("appointments")
    .select(
      "id, account_id, contact_id, patient_name, patient_phone, slot_start, booking_code, appointment_providers(name)",
    )
    .in("status", ["confirmed", "rescheduled"])
    .is("reminder_1h_sent_at", null)
    .gt("slot_start", now.toISOString())
    .lte("slot_start", oneHourEnd)
    .order("slot_start", { ascending: true })
    .limit(100);

  if (!soonErr && soonRows && soonRows.length > 0) {
    const missingAcctIds = [
      ...new Set(soonRows.map((r) => r.account_id).filter((id) => !settingsMap.has(id))),
    ];
    if (missingAcctIds.length > 0) {
      const { data: extraSettings } = await admin
        .from("appointment_settings")
        .select(
          "account_id, clinic_name, timezone, reminder_hours_before, reminder_template_name, template_language",
        )
        .in("account_id", missingAcctIds);
      for (const s of extraSettings ?? []) {
        settingsMap.set(s.account_id, s);
      }
    }

    for (const row of soonRows) {
      const settings = settingsMap.get(row.account_id);
      const providerJoin = row.appointment_providers as
        | { name?: string }
        | { name?: string }[]
        | null;
      const providerName = Array.isArray(providerJoin)
        ? providerJoin[0]?.name || "Doctor"
        : providerJoin?.name || "Doctor";

      const claimStamp = new Date().toISOString();
      const { data: claimed } = await admin
        .from("appointments")
        .update({ reminder_1h_sent_at: claimStamp })
        .eq("id", row.id)
        .eq("account_id", row.account_id)
        .is("reminder_1h_sent_at", null)
        .select("id")
        .maybeSingle();
      if (!claimed) continue;

      const res = await sendAppointmentWhatsAppNotice({
        admin,
        accountId: row.account_id,
        appointmentId: row.id,
        contactId: row.contact_id,
        patientName: row.patient_name,
        patientPhone: row.patient_phone,
        providerName,
        clinicName: settings?.clinic_name || "Our Clinic",
        bookingCode: row.booking_code,
        slotStartIso: row.slot_start,
        timezone: settings?.timezone || "Asia/Kolkata",
        templateName: settings?.reminder_template_name ?? null,
        templateLanguage: settings?.template_language || "en",
        kind: "reminder_1h",
      });

      if (res.sent) {
        sent1h++;
      } else if (res.skippedReason === "opted_out") {
        skippedOptedOut++;
      } else {
        await admin
          .from("appointments")
          .update({ reminder_1h_sent_at: null })
          .eq("id", row.id)
          .eq("account_id", row.account_id)
          .eq("reminder_1h_sent_at", claimStamp);
        skippedOther++;
      }
    }
  }

  return NextResponse.json({
    scanned: rows?.length ?? 0,
    scanned1h: soonErr ? 0 : (soonRows?.length ?? 0),
    sent: sent24h + sent1h,
    sent24h,
    sent1h,
    skippedOptedOut,
    skippedOutsideWindow,
    skippedOther,
  });
}
