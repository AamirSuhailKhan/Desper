import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAccount, toErrorResponse } from "@/lib/auth/account";
import {
  ACTIVE_APPOINTMENT_STATUSES,
  generateAvailableSlots,
  isValidDateStr,
  zonedWallTimeToUtc,
} from "@/lib/appointments/slots";

/**
 * GET /api/appointments/slots?providerId=...&date=YYYY-MM-DD
 * Authenticated slot picker helper for the dashboard booking modal.
 */
export async function GET(request: Request) {
  try {
    const ctx = await getCurrentAccount();
    const url = new URL(request.url);
    const providerId = url.searchParams.get("providerId") ?? "";
    const dateStr = url.searchParams.get("date") ?? "";

    if (!z.string().uuid().safeParse(providerId).success || !isValidDateStr(dateStr)) {
      return NextResponse.json({ error: "Invalid providerId or date" }, { status: 400 });
    }

    const { data: settings } = await ctx.supabase
      .from("appointment_settings")
      .select("timezone")
      .eq("account_id", ctx.accountId)
      .maybeSingle();
    const tz = settings?.timezone || "Asia/Kolkata";

    const { data: provider } = await ctx.supabase
      .from("appointment_providers")
      .select(
        "id, slot_duration_minutes, working_days, day_start_time, day_end_time, break_start_time, break_end_time, is_active",
      )
      .eq("id", providerId)
      .eq("account_id", ctx.accountId)
      .maybeSingle();

    if (!provider || !provider.is_active) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    }

    const dayStartUtc = zonedWallTimeToUtc(dateStr, 0, tz).toISOString();
    const dayEndUtc = zonedWallTimeToUtc(dateStr, 24 * 60, tz).toISOString();

    const { data: bookedRows } = await ctx.supabase
      .from("appointments")
      .select("slot_start")
      .eq("account_id", ctx.accountId)
      .eq("provider_id", provider.id)
      .in("status", [...ACTIVE_APPOINTMENT_STATUSES])
      .gte("slot_start", dayStartUtc)
      .lt("slot_start", dayEndUtc);

    const slots = generateAvailableSlots({
      dateStr,
      timeZone: tz,
      provider: {
        slotDurationMinutes: Number(provider.slot_duration_minutes),
        workingDays: provider.working_days,
        dayStartTime: provider.day_start_time,
        dayEndTime: provider.day_end_time,
        breakStartTime: provider.break_start_time,
        breakEndTime: provider.break_end_time,
      },
      bookedStartsIso: (bookedRows ?? []).map((r) => r.slot_start),
      minLeadMinutes: 0,
    });

    return NextResponse.json({ slots, timezone: tz });
  } catch (err) {
    return toErrorResponse(err);
  }
}
