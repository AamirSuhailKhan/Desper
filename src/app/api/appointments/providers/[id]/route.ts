import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole, toErrorResponse } from "@/lib/auth/account";
import { ProviderSchema } from "@/lib/appointments/slots";

const UuidSchema = z.string().uuid();

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const ctx = await requireRole("admin");
    const { id } = await context.params;
    if (!UuidSchema.safeParse(id).success) {
      return NextResponse.json({ error: "Invalid provider id" }, { status: 400 });
    }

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
      .update({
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
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("account_id", ctx.accountId)
      .select()
      .maybeSingle();

    if (error || !data) {
      if (error) console.error("[providers PATCH] failed:", error.message);
      return NextResponse.json({ error: "Provider not found" }, { status: 404 });
    }

    return NextResponse.json({ provider: data });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const ctx = await requireRole("admin");
    const { id } = await context.params;
    if (!UuidSchema.safeParse(id).success) {
      return NextResponse.json({ error: "Invalid provider id" }, { status: 400 });
    }

    const { error } = await ctx.supabase
      .from("appointment_providers")
      .delete()
      .eq("id", id)
      .eq("account_id", ctx.accountId);

    if (error) {
      if (error.code === "23503") {
        return NextResponse.json(
          { error: "Cannot delete a doctor who has appointments — deactivate them instead." },
          { status: 409 },
        );
      }
      console.error("[providers DELETE] failed:", error.message);
      return NextResponse.json({ error: "Failed to delete provider" }, { status: 500 });
    }

    return NextResponse.json({ deleted: true });
  } catch (err) {
    return toErrorResponse(err);
  }
}
