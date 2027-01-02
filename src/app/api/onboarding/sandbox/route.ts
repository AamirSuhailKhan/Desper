import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole, toErrorResponse } from "@/lib/auth/account";
import { supabaseAdmin } from "@/lib/commercial/admin-client";
import { getPlaybookBySlug } from "@/lib/playbooks/definitions";
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from "@/lib/rate-limit";

const SeedSchema = z.object({
  playbookSlug: z.enum([
    "real-estate-closer",
    "coaching-admissions",
    "interior-b2b-closer",
    "clinic-appointments",
    "agency-client-leads",
    "travel-tourism",
    "restaurants-food",
    "spas-salons",
    "health-wellness",
    "beauty-cosmetics",
    "automotive-dealers",
    "home-decor",
  ]),
});

/**
 * POST /api/onboarding/sandbox — Seed 5 sample leads & 3 sample deals (<15-min TTFV).
 * DELETE /api/onboarding/sandbox — Wipe ALL sandbox data cleanly before going live.
 */
export async function POST(request: Request) {
  try {
    const ctx = await requireRole("admin");
    const limit = checkRateLimit(
      `sandbox-seed:${ctx.accountId}:${ctx.userId}`,
      RATE_LIMITS.onboardingSandbox,
    );
    if (!limit.success) return rateLimitResponse(limit);

    const raw = await request.json().catch(() => null);
    const parsed = SeedSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid playbook slug" }, { status: 400 });
    }
    const playbook = getPlaybookBySlug(parsed.data.playbookSlug);
    if (!playbook) {
      return NextResponse.json({ error: "Playbook not found" }, { status: 404 });
    }

    const admin = supabaseAdmin();

    // Ensure at least one pipeline + stage exists for sample deals
    let pipelineId: string | null = null;
    let stageId: string | null = null;
    const { data: existingPipe } = await admin
      .from("pipelines")
      .select("id")
      .eq("account_id", ctx.accountId)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (existingPipe?.id) {
      pipelineId = existingPipe.id;
    } else {
      const { data: pipe } = await admin
        .from("pipelines")
        .insert({ account_id: ctx.accountId, user_id: ctx.userId, name: playbook.pipelineName })
        .select("id")
        .single();
      pipelineId = pipe?.id ?? null;
      if (pipelineId) {
        await admin.from("pipeline_stages").insert(
          playbook.stages.map((s, idx) => ({
            pipeline_id: pipelineId,
            name: s.name,
            position: idx,
            color: s.color,
          })),
        );
      }
    }

    if (pipelineId) {
      const { data: st } = await admin
        .from("pipeline_stages")
        .select("id")
        .eq("pipeline_id", pipelineId)
        .order("position", { ascending: true })
        .limit(1)
        .maybeSingle();
      stageId = st?.id ?? null;
    }

    let contactsSeeded = 0;
    let dealsSeeded = 0;

    for (let i = 0; i < playbook.sampleLeads.length; i++) {
      const lead = playbook.sampleLeads[i];
      const { data: contact, error: contactErr } = await admin
        .from("contacts")
        .upsert(
          {
            account_id: ctx.accountId,
            user_id: ctx.userId,
            name: lead.name,
            phone: lead.phone,
            company: lead.company,
            is_sandbox: true,
          },
          { onConflict: "account_id,phone_normalized", ignoreDuplicates: false },
        )
        .select("id")
        .maybeSingle();

      if (contactErr) {
        console.warn("[onboarding/sandbox] contact upsert skipped:", contactErr.message);
        continue;
      }

      if (contact?.id) {
        contactsSeeded++;
        if (i < 3 && pipelineId && stageId) {
          const { error: dealErr } = await admin.from("deals").insert({
            account_id: ctx.accountId,
            user_id: ctx.userId,
            pipeline_id: pipelineId,
            stage_id: stageId,
            contact_id: contact.id,
            title: lead.dealTitle,
            value: lead.dealValueInr,
            currency: "INR",
            status: "open",
            is_sandbox: true,
          });
          if (dealErr) {
            console.warn("[onboarding/sandbox] deal insert skipped:", dealErr.message);
          } else {
            dealsSeeded++;
          }
        }
      }
    }

    return NextResponse.json({
      success: true,
      contactsSeeded,
      dealsSeeded,
      playbookSlug: playbook.slug,
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function DELETE() {
  try {
    const ctx = await requireRole("admin");
    const limit = checkRateLimit(
      `sandbox-clear:${ctx.accountId}:${ctx.userId}`,
      RATE_LIMITS.onboardingSandbox,
    );
    if (!limit.success) return rateLimitResponse(limit);

    const admin = supabaseAdmin();

    const { error: dealsDelErr } = await admin
      .from("deals")
      .delete()
      .eq("account_id", ctx.accountId)
      .eq("is_sandbox", true);
    const { error: convsDelErr } = await admin
      .from("conversations")
      .delete()
      .eq("account_id", ctx.accountId)
      .eq("is_sandbox", true);
    const { error: contactsDelErr } = await admin
      .from("contacts")
      .delete()
      .eq("account_id", ctx.accountId)
      .eq("is_sandbox", true);

    if (dealsDelErr || convsDelErr || contactsDelErr) {
      console.error("[onboarding/sandbox] clear failed:", {
        deals: dealsDelErr?.message,
        conversations: convsDelErr?.message,
        contacts: contactsDelErr?.message,
      });
      return NextResponse.json({ error: "Failed to clear sandbox data" }, { status: 500 });
    }

    return NextResponse.json({ success: true, cleared: true });
  } catch (err) {
    return toErrorResponse(err);
  }
}
