import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/commercial/admin-client";
import {
  ACTIVE_APPOINTMENT_STATUSES,
  generateAvailableSlots,
  generateBookingCode,
  normalizeBookingPhone,
  PublicBookSchema,
} from "@/lib/appointments/slots";
import { sendAppointmentWhatsAppNotice } from "@/lib/appointments/messaging";
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from "@/lib/rate-limit";

function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (!fwd) return "unknown";
  const parts = fwd.split(",").map((s) => s.trim()).filter(Boolean);
  return parts[parts.length - 1] || "unknown";
}

/**
 * GET /api/public/book/[slug]
 * Returns ONLY public clinic metadata and active doctors — zero PII.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const limit = checkRateLimit(`pub-book-get:${clientIp(request)}`, RATE_LIMITS.publicBooking);
  if (!limit.success) return rateLimitResponse(limit);

  const { slug } = await context.params;
  const admin = supabaseAdmin();

  const { data: settings } = await admin
    .from("appointment_settings")
    .select("account_id, public_slug, clinic_name, timezone, booking_enabled, disclaimer")
    .eq("public_slug", slug.toLowerCase())
    .maybeSingle();

  if (!settings || !settings.booking_enabled) {
    return NextResponse.json({ error: "Booking page not found" }, { status: 404 });
  }

  const { data: providers } = await admin
    .from("appointment_providers")
    .select("id, name, department, slot_duration_minutes, fee_inr, working_days")
    .eq("account_id", settings.account_id)
    .eq("is_active", true)
    .order("name", { ascending: true });

  return NextResponse.json(
    {
      clinic: {
        slug: settings.public_slug,
        name: settings.clinic_name,
        timezone: settings.timezone,
        disclaimer: settings.disclaimer,
      },
      providers: providers ?? [],
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

/**
 * POST /api/public/book/[slug]
 * Self-service patient booking endpoint. Validates DPDP consent, prevents
 * double-booking atomically via unique partial index, respects STOP opt-out.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const limit = checkRateLimit(`pub-book-post:${clientIp(request)}`, RATE_LIMITS.publicBooking);
  if (!limit.success) return rateLimitResponse(limit);

  const { slug } = await context.params;
  const raw = await request.json().catch(() => null);
  const parsed = PublicBookSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid booking details" },
      { status: 400 },
    );
  }

  const phone = normalizeBookingPhone(parsed.data.patientPhone);
  if (!phone) {
    return NextResponse.json(
      { error: "Please enter a valid WhatsApp phone number (e.g. 9876543210 or +919876543210)." },
      { status: 400 },
    );
  }

  const admin = supabaseAdmin();
  const { data: settings } = await admin
    .from("appointment_settings")
    .select(
      "account_id, clinic_name, timezone, booking_enabled, confirmation_template_name, template_language",
    )
    .eq("public_slug", slug.toLowerCase())
    .maybeSingle();

  if (!settings || !settings.booking_enabled) {
    return NextResponse.json({ error: "Booking page is unavailable" }, { status: 404 });
  }

  const { data: provider } = await admin
    .from("appointment_providers")
    .select(
      "id, name, department, slot_duration_minutes, working_days, day_start_time, day_end_time, break_start_time, break_end_time, is_active",
    )
    .eq("id", parsed.data.providerId)
    .eq("account_id", settings.account_id)
    .eq("is_active", true)
    .maybeSingle();

  if (!provider) {
    return NextResponse.json({ error: "Selected doctor is unavailable" }, { status: 404 });
  }

  // Re-verify the requested slot is actually open inside the clinic's timezone
  const requestedStart = new Date(parsed.data.slotStart);
  const dateInTz = new Intl.DateTimeFormat("en-CA", {
    timeZone: settings.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(requestedStart);

  const dayRangeStart = new Date(requestedStart.getTime() - 24 * 60 * 60_000).toISOString();
  const dayRangeEnd = new Date(requestedStart.getTime() + 24 * 60 * 60_000).toISOString();

  const { data: existingRows } = await admin
    .from("appointments")
    .select("slot_start")
    .eq("account_id", settings.account_id)
    .eq("provider_id", provider.id)
    .in("status", [...ACTIVE_APPOINTMENT_STATUSES])
    .gte("slot_start", dayRangeStart)
    .lte("slot_start", dayRangeEnd);

  const openSlots = generateAvailableSlots({
    dateStr: dateInTz,
    timeZone: settings.timezone,
    provider: {
      slotDurationMinutes: Number(provider.slot_duration_minutes),
      workingDays: provider.working_days,
      dayStartTime: provider.day_start_time,
      dayEndTime: provider.day_end_time,
      breakStartTime: provider.break_start_time,
      breakEndTime: provider.break_end_time,
    },
    bookedStartsIso: (existingRows ?? []).map((r) => r.slot_start),
  });

  const matched = openSlots.find(
    (s) => Math.abs(new Date(s.startIso).getTime() - requestedStart.getTime()) < 60_000,
  );
  if (!matched) {
    return NextResponse.json(
      { error: "That time slot is no longer available. Please pick another slot." },
      { status: 409 },
    );
  }

  // Link/create CRM contact without overriding an existing STOP opt-out
  let contactId: string | null = null;
  const { data: account } = await admin
    .from("accounts")
    .select("owner_user_id")
    .eq("id", settings.account_id)
    .single();

  const phoneDigits = phone.replace(/\D+/g, "");
  const { data: existingByNormalized } = await admin
    .from("contacts")
    .select("id")
    .eq("account_id", settings.account_id)
    .eq("phone_normalized", phoneDigits)
    .maybeSingle();

  const existingContact =
    existingByNormalized ??
    (
      await admin
        .from("contacts")
        .select("id")
        .eq("account_id", settings.account_id)
        .eq("phone", phone)
        .maybeSingle()
    ).data;

  if (existingContact?.id) {
    contactId = existingContact.id;
  } else if (account?.owner_user_id) {
    const { data: newContact } = await admin
      .from("contacts")
      .insert({
        account_id: settings.account_id,
        user_id: account.owner_user_id,
        phone,
        name: parsed.data.patientName,
        consent_status: "opted_in",
        consent_source: `booking:${slug.toLowerCase()}`,
        consented_at: new Date().toISOString(),
      })
      .select("id")
      .single();
    contactId = newContact?.id ?? null;
  }

  const bookingCode = generateBookingCode();
  const { data: created, error: insErr } = await admin
    .from("appointments")
    .insert({
      account_id: settings.account_id,
      provider_id: provider.id,
      contact_id: contactId,
      patient_name: parsed.data.patientName,
      // Store canonical digits (no leading `+`) to match WhatsApp bot & waitlist queries.
      patient_phone: phoneDigits,
      reason: parsed.data.reason ?? null,
      source: "public_link",
      slot_start: matched.startIso,
      slot_end: matched.endIso,
      status: "confirmed",
      booking_code: bookingCode,
      dpdp_consent_at: new Date().toISOString(),
    })
    .select("booking_code, slot_start, slot_end, status")
    .single();

  if (insErr) {
    if (insErr.code === "23505") {
      return NextResponse.json(
        { error: "Someone just booked that slot — please pick another time." },
        { status: 409 },
      );
    }
    console.error("[public/book POST] insert failed:", insErr.message);
    return NextResponse.json({ error: "Could not complete booking" }, { status: 500 });
  }

  const notice = await sendAppointmentWhatsAppNotice({
    admin,
    accountId: settings.account_id,
    contactId,
    patientName: parsed.data.patientName,
    patientPhone: phone,
    providerName: provider.name,
    clinicName: settings.clinic_name,
    bookingCode,
    slotStartIso: matched.startIso,
    timezone: settings.timezone,
    templateName: settings.confirmation_template_name ?? null,
    templateLanguage: settings.template_language || "en",
    kind: "confirmation",
  });

  if (notice.sent) {
    await admin
      .from("appointments")
      .update({ confirmation_sent_at: new Date().toISOString() })
      .eq("account_id", settings.account_id)
      .eq("booking_code", bookingCode);
  }

  return NextResponse.json(
    {
      booking: {
        bookingCode: created.booking_code,
        providerName: provider.name,
        department: provider.department,
        clinicName: settings.clinic_name,
        slotStart: created.slot_start,
        slotEnd: created.slot_end,
        timezone: settings.timezone,
        status: created.status,
        whatsappConfirmed: notice.sent,
      },
    },
    { status: 201 },
  );
}
