import { NextResponse } from "next/server";
import { getCurrentAccount, requireRole, toErrorResponse } from "@/lib/auth/account";
import { supabaseAdmin } from "@/lib/commercial/admin-client";
import {
  CreateAppointmentSchema,
  generateBookingCode,
  isValidDateStr,
  normalizeBookingPhone,
  zonedWallTimeToUtc,
} from "@/lib/appointments/slots";
import { sendAppointmentWhatsAppNotice } from "@/lib/appointments/messaging";
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from "@/lib/rate-limit";

/**
 * GET /api/appointments?date=YYYY-MM-DD&providerId=...&status=...
 * Account-scoped list of appointments (RLS enforced via ctx.supabase).
 */
export async function GET(request: Request) {
  try {
    const ctx = await getCurrentAccount();
    const limit = checkRateLimit(
      `appointments-get:${ctx.accountId}:${ctx.userId}`,
      RATE_LIMITS.appointments,
    );
    if (!limit.success) return rateLimitResponse(limit);

    const url = new URL(request.url);
    const dateParam = url.searchParams.get("date");
    const providerId = url.searchParams.get("providerId");
    const status = url.searchParams.get("status");

    const { data: settings } = await ctx.supabase
      .from("appointment_settings")
      .select("timezone")
      .eq("account_id", ctx.accountId)
      .maybeSingle();
    const tz = settings?.timezone || "Asia/Kolkata";

    let query = ctx.supabase
      .from("appointments")
      .select(
        "id, provider_id, contact_id, conversation_id, patient_name, patient_phone, reason, source, slot_start, slot_end, status, booking_code, confirmation_sent_at, reminder_sent_at, notes, created_at, appointment_providers(id, name, department, slot_duration_minutes)",
      )
      .eq("account_id", ctx.accountId)
      .order("slot_start", { ascending: true })
      .limit(200);

    if (dateParam && isValidDateStr(dateParam)) {
      const startUtc = zonedWallTimeToUtc(dateParam, 0, tz).toISOString();
      const endUtc = zonedWallTimeToUtc(dateParam, 24 * 60, tz).toISOString();
      query = query.gte("slot_start", startUtc).lt("slot_start", endUtc);
    }

    if (providerId) {
      query = query.eq("provider_id", providerId);
    }
    if (status) {
      query = query.eq("status", status);
    }

    const { data, error } = await query;
    if (error) {
      console.error("[appointments GET] query failed:", error.message);
      return NextResponse.json({ error: "Failed to load appointments" }, { status: 500 });
    }

    return NextResponse.json({ appointments: data ?? [], timezone: tz });
  } catch (err) {
    return toErrorResponse(err);
  }
}

/**
 * POST /api/appointments — Agent / Admin / Owner.
 * Books a patient slot with Postgres unique-index conflict protection (409).
 */
export async function POST(request: Request) {
  try {
    const ctx = await requireRole("agent");
    const limit = checkRateLimit(
      `appointments-post:${ctx.accountId}:${ctx.userId}`,
      RATE_LIMITS.appointments,
    );
    if (!limit.success) return rateLimitResponse(limit);

    const raw = await request.json().catch(() => null);
    const parsed = CreateAppointmentSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid appointment details" },
        { status: 400 },
      );
    }

    const phone = normalizeBookingPhone(parsed.data.patientPhone);
    if (!phone) {
      return NextResponse.json(
        { error: "Enter a valid WhatsApp phone number (e.g. +919876543210)" },
        { status: 400 },
      );
    }

    // Verify provider belongs to this tenant
    const { data: provider, error: provErr } = await ctx.supabase
      .from("appointment_providers")
      .select("id, name, department, slot_duration_minutes, is_active")
      .eq("id", parsed.data.providerId)
      .eq("account_id", ctx.accountId)
      .maybeSingle();

    if (provErr || !provider || !provider.is_active) {
      return NextResponse.json({ error: "Selected doctor/provider not found" }, { status: 404 });
    }

    const slotStartDate = new Date(parsed.data.slotStart);
    const slotEndDate = new Date(
      slotStartDate.getTime() + Number(provider.slot_duration_minutes) * 60_000,
    );

    const admin = supabaseAdmin();

    // Auto-link or create CRM contact (never overwrite opted_out consent)
    let contactId: string | null = null;
    const { data: existingContact } = await admin
      .from("contacts")
      .select("id")
      .eq("account_id", ctx.accountId)
      .eq("phone", phone)
      .maybeSingle();

    if (existingContact?.id) {
      contactId = existingContact.id;
    } else {
      const { data: newContact } = await admin
        .from("contacts")
        .insert({
          account_id: ctx.accountId,
          user_id: ctx.userId,
          phone,
          name: parsed.data.patientName,
        })
        .select("id")
        .single();
      contactId = newContact?.id ?? null;
    }

    const bookingCode = generateBookingCode();
    const { data: appointment, error: insErr } = await ctx.supabase
      .from("appointments")
      .insert({
        account_id: ctx.accountId,
        provider_id: provider.id,
        contact_id: contactId,
        patient_name: parsed.data.patientName,
        // Store canonical digits (no leading `+`) to match public booking, waitlist & inbound bot.
        patient_phone: phone.replace(/\D+/g, ""),
        reason: parsed.data.reason ?? null,
        notes: parsed.data.notes ?? null,
        source: "dashboard",
        slot_start: slotStartDate.toISOString(),
        slot_end: slotEndDate.toISOString(),
        status: "confirmed",
        booking_code: bookingCode,
        created_by_user_id: ctx.userId,
      })
      .select(
        "id, provider_id, contact_id, patient_name, patient_phone, reason, source, slot_start, slot_end, status, booking_code, notes, created_at",
      )
      .single();

    if (insErr) {
      if (insErr.code === "23505") {
        return NextResponse.json(
          { error: "This slot was just booked — please choose another time." },
          { status: 409 },
        );
      }
      console.error("[appointments POST] insert failed:", insErr.message);
      return NextResponse.json({ error: "Failed to book appointment" }, { status: 500 });
    }

    // Optional WhatsApp confirmation (fails open safely if WA isn't configured)
    let notification: { sent: boolean; skippedReason?: string } = { sent: false };
    if (parsed.data.sendConfirmation) {
      const { data: settings } = await ctx.supabase
        .from("appointment_settings")
        .select("clinic_name, timezone, confirmation_template_name, template_language")
        .eq("account_id", ctx.accountId)
        .maybeSingle();

      notification = await sendAppointmentWhatsAppNotice({
        admin,
        accountId: ctx.accountId,
        contactId,
        patientName: parsed.data.patientName,
        patientPhone: phone,
        providerName: provider.name,
        clinicName: settings?.clinic_name || "Our Clinic",
        bookingCode,
        slotStartIso: slotStartDate.toISOString(),
        timezone: settings?.timezone || "Asia/Kolkata",
        templateName: settings?.confirmation_template_name ?? null,
        templateLanguage: settings?.template_language || "en",
        kind: "confirmation",
      });

      if (notification.sent) {
        await admin
          .from("appointments")
          .update({ confirmation_sent_at: new Date().toISOString() })
          .eq("id", appointment.id)
          .eq("account_id", ctx.accountId);
      }
    }

    return NextResponse.json({ appointment, notification }, { status: 201 });
  } catch (err) {
    return toErrorResponse(err);
  }
}
