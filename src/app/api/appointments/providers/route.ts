import { NextResponse } from "next/server";
import { getCurrentAccount, requireRole, toErrorResponse } from "@/lib/auth/account";
import { ProviderSchema } from "@/lib/appointments/slots";
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from "@/lib/rate-limit";

export async function GET() {
  try {
    const ctx = await getCurrentAccount();
    const { data, error } = await ctx.supabase
      .from("appointment_providers")
      .select(
        "id, name, department, slot_duration_minutes, fee_inr, working_days, day_start_time, day_end_time, break_start_time, break_end_time, is_active, created_at",
      )
      .eq("account_id", ctx.accountId)
      .order("name", { ascending: true });

    if (error) {
      console.error("[providers GET] failed:", error.message);
      return NextResponse.json({ error: "Failed to load providers" }, { status: 500 });
    }

    return NextResponse.json({ providers: data ?? [] });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(request: Request) {
  try {
    const ctx = await requireRole("admin");
    const limit = checkRateLimit(
      `providers-post:${ctx.accountId}:${ctx.userId}`,
      RATE_LIMITS.appointments,
    );
    if (!limit.success) return rateLimitResponse(limit);

    const raw = await request.json().catch(() => null);
    const parsed = ProviderSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid provider details" },
        { status: 400 },
      );
    }

    const { data, error } = await ctx.supabase
      .from("appointment_providers")
      .insert({
        account_id: ctx.accountId,
        name: parsed.data.name,
        department: parsed.data.department,
        slot_duration_minutes: parsed.data.slotDurationMinutes,
        fee_inr: parsed.data.feeInr ?? null,
        working_days: parsed.data.workingDays,
        day_start_time: parsed.data.dayStartTime,
        day_end_time: parsed.data.dayEndTime,
        break_start_time: parsed.data.breakStartTime ?? null,
        break_end_time: parsed.data.breakEndTime ?? null,
        is_active: parsed.data.isActive,
      })
      .select()
      .single();

    if (error) {
      console.error("[providers POST] failed:", error.message);
      return NextResponse.json({ error: "Failed to create doctor/provider" }, { status: 500 });
    }

    return NextResponse.json({ provider: data }, { status: 201 });
  } catch (err) {
    return toErrorResponse(err);
  }
}
