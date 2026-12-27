import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/commercial/admin-client";
import {
  ACTIVE_APPOINTMENT_STATUSES,
  generateAvailableSlots,
  isValidDateStr,
  zonedWallTimeToUtc,
} from "@/lib/appointments/slots";
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from "@/lib/rate-limit";

function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (!fwd) return "unknown";
  const parts = fwd.split(",").map((s) => s.trim()).filter(Boolean);
  return parts[parts.length - 1] || "unknown";
}

/**
 * GET /api/public/book/[slug]/slots?providerId=...&date=YYYY-MM-DD
 * Returns ONLY open slot timestamps & formatted labels — zero patient PII.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const limit = checkRateLimit(`pub-slots:${clientIp(request)}`, RATE_LIMITS.publicBooking);
  if (!limit.success) return rateLimitResponse(limit);

  const { slug } = await context.params;
  const url = new URL(request.url);
  const providerId = url.searchParams.get("providerId") ?? "";
  const dateStr = url.searchParams.get("date") ?? "";

  if (!z.string().uuid().safeParse(providerId).success || !isValidDateStr(dateStr)) {
    return NextResponse.json({ error: "Invalid providerId or date" }, { status: 400 });
  }

  const admin = supabaseAdmin();
  const { data: settings } = await admin
    .from("appointment_settings")
    .select("account_id, timezone, booking_enabled")
    .eq("public_slug", slug.toLowerCase())
    .maybeSingle();

  if (!settings || !settings.booking_enabled) {
    return NextResponse.json({ error: "Booking page not found" }, { status: 404 });
  }

  const { data: provider } = await admin
    .from("appointment_providers")
    .select(
      "id, slot_duration_minutes, working_days, day_start_time, day_end_time, break_start_time, break_end_time, is_active",
    )
    .eq("id", providerId)
    .eq("account_id", settings.account_id)
    .eq("is_active", true)
    .maybeSingle();

  if (!provider) {
    return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
  }

  const dayStartUtc = zonedWallTimeToUtc(dateStr, 0, settings.timezone).toISOString();
  const dayEndUtc = zonedWallTimeToUtc(dateStr, 24 * 60, settings.timezone).toISOString();

  const { data: bookedRows } = await admin
    .from("appointments")
    .select("slot_start")
    .eq("account_id", settings.account_id)
    .eq("provider_id", provider.id)
    .in("status", [...ACTIVE_APPOINTMENT_STATUSES])
    .gte("slot_start", dayStartUtc)
    .lt("slot_start", dayEndUtc);

  const slots = generateAvailableSlots({
    dateStr,
    timeZone: settings.timezone,
    provider: {
      slotDurationMinutes: Number(provider.slot_duration_minutes),
      workingDays: provider.working_days,
      dayStartTime: provider.day_start_time,
      dayEndTime: provider.day_end_time,
      breakStartTime: provider.break_start_time,
      breakEndTime: provider.break_end_time,
    },
    bookedStartsIso: (bookedRows ?? []).map((r) => r.slot_start),
  });

  return NextResponse.json(
    { slots, timezone: settings.timezone },
    { headers: { "Cache-Control": "no-store" } },
  );
}
