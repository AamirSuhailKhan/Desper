import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole, toErrorResponse } from "@/lib/auth/account";
import { supabaseAdmin } from "@/lib/commercial/admin-client";
import {
  EntitlementError,
  assertEntitlement,
  entitlementErrorResponse,
  isPlanEnforcementEnabled,
} from "@/lib/commercial/entitlements";
import { buildFailedRowsCsv, normalizeSwitchPhone } from "@/lib/switch/presets";
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from "@/lib/rate-limit";

const RowSchema = z.object({
  phone: z.string(),
  name: z.string().optional(),
  email: z.string().optional(),
  company: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

const SwitchImportSchema = z.object({
  sourcePlatform: z.enum([
    "wati",
    "interakt",
    "aisensy",
    "wa_business_app",
    "99acres",
    "magicbricks",
    "housing_com",
    "generic_csv",
  ]),
  duplicateRule: z.enum(["skip", "merge_tags", "update_empty"]),
  consentAttested: z.boolean(),
  rows: z.array(RowSchema).min(1).max(5000),
});

/**
 * POST /api/switch/import — Admin+, 500-row chunked migration engine.
 * Enforces DPDP Rules 2025 opt-in consent attestation & plan contact quota.
 */
export async function POST(request: Request) {
  try {
    const ctx = await requireRole("admin");
    const limit = checkRateLimit(
      `switch:${ctx.accountId}:${ctx.userId}`,
      RATE_LIMITS.switchImport,
    );
    if (!limit.success) return rateLimitResponse(limit);

    const raw = await request.json().catch(() => null);
    const parsed = SwitchImportSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid import payload", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    if (!parsed.data.consentAttested) {
      return NextResponse.json(
        {
          error:
            "DPDP Rules 2025 opt-in consent attestation is required before importing contacts.",
          code: "CONSENT_ATTESTATION_REQUIRED",
        },
        { status: 400 },
      );
    }

    const admin = supabaseAdmin();
    const validRows: Array<{
      phone: string;
      name?: string;
      email?: string;
      company?: string;
      tags: string[];
    }> = [];
    const failedDetails: Array<{ phone: string; name?: string; reason: string }> = [];

    for (const row of parsed.data.rows) {
      const normalized = normalizeSwitchPhone(row.phone);
      if (!normalized) {
        failedDetails.push({
          phone: row.phone,
          name: row.name,
          reason: "Invalid phone number / missing country code",
        });
        continue;
      }
      validRows.push({
        phone: normalized,
        name: row.name?.trim() || undefined,
        email: row.email?.trim() || undefined,
        company: row.company?.trim() || undefined,
        tags: Array.from(
          new Set((row.tags ?? []).map((t) => t.trim()).filter((t) => t.length > 0 && t.length <= 48)),
        ),
      });
    }

    if (isPlanEnforcementEnabled() && validRows.length > 0) {
      try {
        await assertEntitlement(admin, ctx.accountId, "contacts", validRows.length);
      } catch (err) {
        if (err instanceof EntitlementError) return entitlementErrorResponse(err);
        throw err;
      }
    }

    // Resolve or create all referenced tags once (avoids per-row N+1 queries).
    const allTagNames = new Set<string>();
    for (const row of validRows) {
      for (const tg of row.tags) allTagNames.add(tg);
    }
    const tagIdByLower = new Map<string, string>();
    if (allTagNames.size > 0) {
      const { data: existingTags } = await admin
        .from("tags")
        .select("id, name")
        .eq("account_id", ctx.accountId);
      for (const tg of existingTags ?? []) {
        if (tg?.name && tg?.id) tagIdByLower.set(String(tg.name).toLowerCase(), String(tg.id));
      }
      const missingTagNames = [...allTagNames].filter(
        (name) => !tagIdByLower.has(name.toLowerCase()),
      );
      if (missingTagNames.length > 0) {
        const { data: createdTags } = await admin
          .from("tags")
          .insert(
            missingTagNames.map((name) => ({
              account_id: ctx.accountId,
              user_id: ctx.userId,
              name,
              color: "#FFD426",
            })),
          )
          .select("id, name");
        for (const tg of createdTags ?? []) {
          if (tg?.name && tg?.id) tagIdByLower.set(String(tg.name).toLowerCase(), String(tg.id));
        }
      }
    }

    let imported = 0;
    let skippedDupes = 0;
    const consentedAt = new Date().toISOString();
    const CHUNK = 500;
    const contactTagPairs: Array<{ contact_id: string; tag_id: string }> = [];

    const queueTags = (contactId: string, tags: string[]) => {
      for (const tg of tags) {
        const tagId = tagIdByLower.get(tg.toLowerCase());
        if (tagId) contactTagPairs.push({ contact_id: contactId, tag_id: tagId });
      }
    };

    for (let i = 0; i < validRows.length; i += CHUNK) {
      const slice = validRows.slice(i, i + CHUNK);
      const phones = Array.from(new Set(slice.map((r) => r.phone)));

      const { data: existingRows, error: existingErr } = await admin
        .from("contacts")
        .select("id, phone, name, email, company")
        .eq("account_id", ctx.accountId)
        .in("phone", phones);
      if (existingErr) {
        console.error("[switch/import] batch lookup failed:", existingErr.message);
        for (const row of slice) {
          failedDetails.push({
            phone: row.phone,
            name: row.name,
            reason: "Could not verify existing contacts for this batch",
          });
        }
        continue;
      }

      const existingByPhone = new Map<
        string,
        { id: string; phone: string; name?: string | null; email?: string | null; company?: string | null }
      >();
      for (const ex of existingRows ?? []) {
        if (ex?.phone && ex?.id) existingByPhone.set(String(ex.phone), ex);
      }

      const toInsert: typeof slice = [];
      const seenInBatch = new Set<string>();

      for (const row of slice) {
        const existing = existingByPhone.get(row.phone);
        if (existing) {
          if (parsed.data.duplicateRule === "update_empty") {
            const patch: Record<string, unknown> = {};
            if (!existing.name && row.name) patch.name = row.name;
            if (!existing.email && row.email) patch.email = row.email;
            if (!existing.company && row.company) patch.company = row.company;
            if (Object.keys(patch).length > 0) {
              await admin
                .from("contacts")
                .update(patch)
                .eq("id", existing.id)
                .eq("account_id", ctx.accountId);
            }
          } else if (parsed.data.duplicateRule === "merge_tags" && row.tags.length > 0) {
            queueTags(existing.id, row.tags);
          }
          skippedDupes++;
          continue;
        }

        if (seenInBatch.has(row.phone)) {
          skippedDupes++;
          continue;
        }
        seenInBatch.add(row.phone);
        toInsert.push(row);
      }

      if (toInsert.length > 0) {
        const rowsToInsert = toInsert.map((row) => ({
          account_id: ctx.accountId,
          user_id: ctx.userId,
          phone: row.phone,
          name: row.name ?? row.phone,
          email: row.email ?? null,
          company: row.company ?? null,
          consent_status: "opted_in",
          consent_source: `desper_switch:${parsed.data.sourcePlatform}`,
          consented_at: consentedAt,
        }));

        const { data: insertedRows, error: bulkErr } = await admin
          .from("contacts")
          .insert(rowsToInsert)
          .select("id, phone");

        if (!bulkErr) {
          const insertedIdByPhone = new Map<string, string>();
          for (const rec of insertedRows ?? []) {
            if (rec?.phone && rec?.id) insertedIdByPhone.set(String(rec.phone), String(rec.id));
          }
          for (const row of toInsert) {
            imported++;
            const newId = insertedIdByPhone.get(row.phone);
            if (newId && row.tags.length > 0) queueTags(newId, row.tags);
          }
        } else {
          // Graceful per-row fallback if one row in the batch conflicts/fails.
          console.warn("[switch/import] bulk insert failed, falling back per row:", bulkErr.message);
          for (let idx = 0; idx < toInsert.length; idx++) {
            const row = toInsert[idx];
            const { data: insertedOne, error: insErr } = await admin
              .from("contacts")
              .insert(rowsToInsert[idx])
              .select("id")
              .single();
            if (insErr) {
              console.error("[switch/import] row insert failed:", insErr.message);
              failedDetails.push({
                phone: row.phone,
                name: row.name,
                reason: insErr.code === "23505" ? "Duplicate contact" : "Could not save contact row",
              });
            } else {
              imported++;
              if (insertedOne?.id && row.tags.length > 0) {
                queueTags(String(insertedOne.id), row.tags);
              }
            }
          }
        }
      }
    }

    // Batch-attach tags for newly imported contacts and merge_tags duplicates.
    for (let i = 0; i < contactTagPairs.length; i += CHUNK) {
      const slice = contactTagPairs.slice(i, i + CHUNK);
      const { error: tagErr } = await admin
        .from("contact_tags")
        .upsert(slice, { onConflict: "contact_id,tag_id", ignoreDuplicates: true });
      if (tagErr) {
        console.error("[switch/import] contact_tags upsert failed:", tagErr.message);
      }
    }

    await admin.from("migration_jobs").insert({
      account_id: ctx.accountId,
      source_platform: parsed.data.sourcePlatform,
      status: failedDetails.length === 0 ? "completed" : "completed_with_errors",
      total_rows: parsed.data.rows.length,
      imported_rows: imported,
      skipped_dupes: skippedDupes,
      failed_rows: failedDetails.length,
      error_sample: failedDetails.slice(0, 20),
      created_by: ctx.userId,
    });

    return NextResponse.json({
      totalRows: parsed.data.rows.length,
      importedRows: imported,
      skippedDupes,
      failedRows: failedDetails.length,
      failedCsv: failedDetails.length > 0 ? buildFailedRowsCsv(failedDetails) : null,
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}
