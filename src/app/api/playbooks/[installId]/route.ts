import { NextResponse } from "next/server";
import { isUuid } from "@/lib/api/v1/pagination";
import { requireRole, toErrorResponse } from "@/lib/auth/account";
import { supabaseAdmin } from "@/lib/commercial/admin-client";
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from "@/lib/rate-limit";

/**
 * DELETE /api/playbooks/[installId] — Safe rollback.
 * Refuses deletion when active deals are already attached to the pipeline.
 */
export async function DELETE(
  _request: Request,
  context: { params: Promise<{ installId: string }> },
) {
  try {
    const ctx = await requireRole("admin");
    const limit = checkRateLimit(
      `playbook-delete:${ctx.accountId}:${ctx.userId}`,
      RATE_LIMITS.playbooks,
    );
    if (!limit.success) return rateLimitResponse(limit);

    const { installId } = await context.params;
    if (!isUuid(installId)) {
      return NextResponse.json({ error: "Invalid playbook install ID" }, { status: 400 });
    }
    const admin = supabaseAdmin();

    const { data: install, error: readErr } = await admin
      .from("playbook_installs")
      .select("*")
      .eq("id", installId)
      .eq("account_id", ctx.accountId)
      .maybeSingle();

    if (readErr) {
      console.error("[playbooks/delete] read error:", readErr.message);
      return NextResponse.json({ error: "Failed to load playbook install" }, { status: 500 });
    }
    if (!install) {
      return NextResponse.json({ error: "Playbook install not found" }, { status: 404 });
    }

    if (install.created_pipeline_id) {
      const { count, error: dealCountErr } = await admin
        .from("deals")
        .select("id", { count: "exact", head: true })
        .eq("account_id", ctx.accountId)
        .eq("pipeline_id", install.created_pipeline_id);

      if (dealCountErr) {
        console.error("[playbooks/delete] deal count error:", dealCountErr.message);
        return NextResponse.json({ error: "Failed to verify pipeline deals" }, { status: 500 });
      }

      if ((count ?? 0) > 0) {
        return NextResponse.json(
          {
            error:
              "Cannot rollback this playbook because deals already exist inside its pipeline. Move or remove those deals first.",
            code: "PIPELINE_HAS_DEALS",
          },
          { status: 409 },
        );
      }
      const { error: pipeDelErr } = await admin
        .from("pipelines")
        .delete()
        .eq("id", install.created_pipeline_id)
        .eq("account_id", ctx.accountId);
      if (pipeDelErr) {
        console.error("[playbooks/delete] pipeline delete error:", pipeDelErr.message);
        return NextResponse.json({ error: "Failed to remove playbook pipeline" }, { status: 500 });
      }
    }

    if (install.created_flow_id) {
      const { error: flowDelErr } = await admin
        .from("flows")
        .delete()
        .eq("id", install.created_flow_id)
        .eq("account_id", ctx.accountId);
      if (flowDelErr) {
        console.warn("[playbooks/delete] flow delete warning:", flowDelErr.message);
      }
    }

    const tagIds = Array.isArray(install.created_tag_ids)
      ? (install.created_tag_ids as string[])
      : [];
    if (tagIds.length > 0) {
      const { error: tagDelErr } = await admin
        .from("tags")
        .delete()
        .in("id", tagIds)
        .eq("account_id", ctx.accountId);
      if (tagDelErr) {
        console.warn("[playbooks/delete] tags delete warning:", tagDelErr.message);
      }
    }

    const qrIds = Array.isArray(install.created_quick_reply_ids)
      ? (install.created_quick_reply_ids as string[])
      : [];
    if (qrIds.length > 0) {
      const { error: qrDelErr } = await admin
        .from("quick_replies")
        .delete()
        .in("id", qrIds)
        .eq("account_id", ctx.accountId);
      if (qrDelErr) {
        console.warn("[playbooks/delete] quick_replies delete warning:", qrDelErr.message);
      }
    }

    const { error: instDelErr } = await admin
      .from("playbook_installs")
      .delete()
      .eq("id", installId)
      .eq("account_id", ctx.accountId);
    if (instDelErr) {
      console.error("[playbooks/delete] install delete error:", instDelErr.message);
      return NextResponse.json({ error: "Failed to finalize playbook rollback" }, { status: 500 });
    }

    return NextResponse.json({ success: true, rolledBack: installId });
  } catch (err) {
    return toErrorResponse(err);
  }
}
