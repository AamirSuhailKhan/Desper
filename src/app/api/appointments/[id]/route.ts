import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAccount, requireRole, toErrorResponse } from "@/lib/auth/account";
import { UpdateAppointmentSchema } from "@/lib/appointments/slots";
import { notifyWaitlistForFreedSlot } from "@/lib/appointments/waitlist-service";
import { supabaseAdmin } from "@/lib/commercial/admin-client";
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from "@/lib/rate-limit";

const UuidSchema = z.string().uuid();

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const ctx = await getCurrentAccount();
    const { id } = await context.params;
    if (!UuidSchema.safeParse(id).success) {
      return NextResponse.json({ error: "Invalid appointment id" }, { status: 400 });
    }

    const { data, error } = await ctx.supabase
      .from("appointments")
      .select(
        "id, provider_id, contact_id, conversation_id, patient_name, patient_phone, reason, source, slot_start, slot_end, status, booking_code, confirmation_sent_at, reminder_sent_at, notes, created_at, appointment_providers(id, name, department, slot_duration_minutes)",
      )
      .eq("id", id)
      .eq("account_id", ctx.accountId)
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    }

    return NextResponse.json({ appointment: data });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const ctx = await requireRole("agent");
    const limit = checkRateLimit(
      `appointments-patch:${ctx.accountId}:${ctx.userId}`,
      RATE_LIMITS.appointments,
    );
    if (!limit.success) return rateLimitResponse(limit);

    const { id } = await context.params;
    if (!UuidSchema.safeParse(id).success) {
      return NextResponse.json({ error: "Invalid appointment id" }, { status: 400 });
    }

    const raw = await request.json().catch(() => null);
    const parsed = UpdateAppointmentSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid update payload" },
        { status: 400 },
      );
    }

    const { data: existing, error: exErr } = await ctx.supabase
      .from("appointments")
      .select("id, provider_id, slot_start, slot_end, status")
      .eq("id", id)
      .eq("account_id", ctx.accountId)
      .maybeSingle();

    if (exErr || !existing) {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    }

    const patch: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (parsed.data.status !== undefined) patch.status = parsed.data.status;
    if (parsed.data.reason !== undefined) patch.reason = parsed.data.reason;
    if (parsed.data.notes !== undefined) patch.notes = parsed.data.notes;

    const targetProviderId = parsed.data.providerId ?? existing.provider_id;
    if (parsed.data.slotStart !== undefined || parsed.data.providerId !== undefined) {
      const { data: provider } = await ctx.supabase
        .from("appointment_providers")
        .select("id, slot_duration_minutes")
        .eq("id", targetProviderId)
        .eq("account_id", ctx.accountId)
        .maybeSingle();

      if (!provider) {
        return NextResponse.json({ error: "Provider not found" }, { status: 404 });
      }
      const start = new Date(parsed.data.slotStart ?? existing.slot_start);
      const end = new Date(start.getTime() + Number(provider.slot_duration_minutes) * 60_000);
      patch.provider_id = provider.id;
      patch.slot_start = start.toISOString();
      patch.slot_end = end.toISOString();
      patch.reminder_sent_at = null;
      patch.reminder_1h_sent_at = null;
      if (parsed.data.status === undefined) {
        patch.status = "rescheduled";
      }
    }

    const { data: updated, error: updErr } = await ctx.supabase
      .from("appointments")
      .update(patch)
      .eq("id", id)
      .eq("account_id", ctx.accountId)
      .select()
      .single();

    if (updErr) {
      if (updErr.code === "23505") {
        return NextResponse.json(
          { error: "That time slot is already booked for this doctor." },
          { status: 409 },
        );
      }
      console.error("[appointments PATCH] update failed:", updErr.message);
      return NextResponse.json({ error: "Failed to update appointment" }, { status: 500 });
    }

    let waitlistResult: { matched: number; notified: number; skippedOptedOut: number } | null =
      null;
    if (
      parsed.data.status === "cancelled" &&
      existing.status !== "cancelled" &&
      existing.slot_end
    ) {
      waitlistResult = await notifyWaitlistForFreedSlot(supabaseAdmin(), {
        accountId: ctx.accountId,
        providerId: existing.provider_id,
        slotStartIso: existing.slot_start,
        slotEndIso: existing.slot_end,
      }).catch(() => null);
    }

    return NextResponse.json({ appointment: updated, waitlist: waitlistResult });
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
      return NextResponse.json({ error: "Invalid appointment id" }, { status: 400 });
    }

    const { error } = await ctx.supabase
      .from("appointments")
      .delete()
      .eq("id", id)
      .eq("account_id", ctx.accountId);

    if (error) {
      console.error("[appointments DELETE] failed:", error.message);
      return NextResponse.json({ error: "Failed to delete appointment" }, { status: 500 });
    }

    return NextResponse.json({ deleted: true });
  } catch (err) {
    return toErrorResponse(err);
  }
}
