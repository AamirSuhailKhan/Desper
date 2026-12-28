import { NextResponse } from 'next/server';
import { z } from 'zod';

import { requireRole, toErrorResponse } from '@/lib/auth/account';
import { hasMinRole } from '@/lib/auth/roles';
import { isUuid } from '@/lib/api/v1/pagination';
import {
  COHORT_META,
  matchesCohort,
  SMART_COHORTS,
} from '@/lib/broadcasts/detail-helpers';
import {
  checkRateLimit,
  RATE_LIMITS,
  rateLimitResponse,
} from '@/lib/rate-limit';
import { chunk, fetchAllPages } from '@/lib/supabase/paged-query';

const BodySchema = z
  .object({
    cohort: z.enum(SMART_COHORTS),
    tagId: z.string().uuid().optional(),
    tagName: z.string().trim().min(1).max(48).optional(),
    skipOptedOut: z.boolean().optional().default(true),
  })
  .refine((v) => Boolean(v.tagId) !== Boolean(v.tagName), {
    message: 'Provide either an existing tagId or a tagName.',
  });

interface RecipientJoinRow {
  id: string;
  status: string;
  contact:
    | { id?: string | null; consent_status?: string | null }
    | { id?: string | null; consent_status?: string | null }[]
    | null;
}

function getContact(row: RecipientJoinRow): { id?: string | null; consent_status?: string | null } | null {
  return (Array.isArray(row.contact) ? row.contact[0] : row.contact) ?? null;
}

/**
 * POST /api/whatsapp/broadcast/[id]/tag-recipients
 *
 * Smart Retargeting cohort tagger — included free on every Desper plan.
 * Strictly RLS-scoped via `ctx.supabase`:
 *   - Agents+ may apply an EXISTING account tag (`contact_tags` policy).
 *   - Admins+ may create a NEW tag (`tags` policy from migration 017).
 * Never creates orphan tags when a cohort has zero eligible contacts.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const ctx = await requireRole('agent');

    const limit = checkRateLimit(
      `broadcast-tag:${ctx.accountId}:${ctx.userId}`,
      RATE_LIMITS.broadcast,
    );
    if (!limit.success) return rateLimitResponse(limit);

    const { id: broadcastId } = await params;
    if (!isUuid(broadcastId)) {
      return NextResponse.json(
        { error: 'Invalid broadcast ID.' },
        { status: 400 },
      );
    }

    const rawBody = await request.json().catch(() => null);
    const parsed = BodySchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid request body.' },
        { status: 400 },
      );
    }
    const { cohort, tagId, tagName, skipOptedOut } = parsed.data;

    // 1. Verify broadcast belongs to caller's account.
    const { data: broadcast, error: bcError } = await ctx.supabase
      .from('broadcasts')
      .select('id, name')
      .eq('id', broadcastId)
      .eq('account_id', ctx.accountId)
      .maybeSingle();

    if (bcError) {
      console.error('[tag-recipients] broadcast lookup failed:', bcError.message);
      return NextResponse.json(
        { error: 'Could not load broadcast.' },
        { status: 500 },
      );
    }
    if (!broadcast) {
      return NextResponse.json(
        { error: 'Broadcast not found.' },
        { status: 404 },
      );
    }

    // 2. Gather matching cohort recipients across all pages.
    const rows = await fetchAllPages<RecipientJoinRow>((from, to) =>
      ctx.supabase
        .from('broadcast_recipients')
        .select('id, status, contact:contacts(id, consent_status)')
        .eq('broadcast_id', broadcastId)
        .order('id', { ascending: true })
        .range(from, to),
    );

    const eligibleSet = new Set<string>();
    const optedOutSet = new Set<string>();
    for (const row of rows) {
      if (!matchesCohort({ status: row.status as 'pending' | 'sent' | 'delivered' | 'read' | 'replied' | 'failed' }, cohort)) {
        continue;
      }
      const contact = getContact(row);
      if (!contact?.id) continue;
      if (skipOptedOut && contact.consent_status === 'opted_out') {
        optedOutSet.add(contact.id);
        continue;
      }
      eligibleSet.add(contact.id);
    }

    const eligibleIds = [...eligibleSet];
    const skippedOptedOut = optedOutSet.size;

    if (eligibleIds.length === 0) {
      return NextResponse.json({
        ok: true,
        tag: null,
        eligibleCount: 0,
        taggedCount: 0,
        alreadyTaggedCount: 0,
        skippedOptedOut,
      });
    }

    // 3. Resolve existing tag or create one (admin-only per migration 017 RLS).
    let targetTag: { id: string; name: string; color: string } | null = null;

    if (tagId) {
      const { data: existing, error: tagErr } = await ctx.supabase
        .from('tags')
        .select('id, name, color')
        .eq('id', tagId)
        .eq('account_id', ctx.accountId)
        .maybeSingle();

      if (tagErr) {
        console.error('[tag-recipients] tag lookup failed:', tagErr.message);
        return NextResponse.json({ error: 'Could not verify tag.' }, { status: 500 });
      }
      if (!existing) {
        return NextResponse.json({ error: 'Tag not found.' }, { status: 404 });
      }
      targetTag = existing;
    } else if (tagName) {
      const { data: accountTags, error: listErr } = await ctx.supabase
        .from('tags')
        .select('id, name, color')
        .eq('account_id', ctx.accountId);

      if (listErr) {
        console.error('[tag-recipients] tag list failed:', listErr.message);
        return NextResponse.json({ error: 'Could not load tags.' }, { status: 500 });
      }

      const normalized = tagName.toLowerCase();
      targetTag =
        (accountTags ?? []).find((t) => t.name.toLowerCase() === normalized) ??
        null;

      if (!targetTag) {
        if (!hasMinRole(ctx.role, 'admin')) {
          return NextResponse.json(
            {
              error:
                'Ask an admin to create this tag first, or choose an existing tag.',
            },
            { status: 403 },
          );
        }

        const { data: created, error: createErr } = await ctx.supabase
          .from('tags')
          .insert({
            user_id: ctx.userId,
            account_id: ctx.accountId,
            name: tagName,
            color: COHORT_META[cohort].color,
          })
          .select('id, name, color')
          .single();

        if (createErr || !created) {
          console.error('[tag-recipients] tag create failed:', createErr?.message);
          return NextResponse.json(
            { error: 'Could not create tag.' },
            { status: 500 },
          );
        }
        targetTag = created;
      }
    }

    if (!targetTag) {
      return NextResponse.json({ error: 'Tag could not be resolved.' }, { status: 400 });
    }

    // 4. Identify already-tagged contacts so counts are honest, then upsert missing.
    const alreadyTagged = new Set<string>();
    for (const slice of chunk(eligibleIds, 200)) {
      const { data: existingLinks, error: linksErr } = await ctx.supabase
        .from('contact_tags')
        .select('contact_id')
        .eq('tag_id', targetTag.id)
        .in('contact_id', slice);

      if (linksErr) {
        console.error('[tag-recipients] link read failed:', linksErr.message);
        return NextResponse.json(
          { error: 'Could not inspect existing tags.' },
          { status: 500 },
        );
      }
      for (const link of existingLinks ?? []) {
        alreadyTagged.add(link.contact_id);
      }
    }

    const toInsert = eligibleIds.filter((id) => !alreadyTagged.has(id));
    for (const slice of chunk(toInsert, 200)) {
      const { error: upsertErr } = await ctx.supabase
        .from('contact_tags')
        .upsert(
          slice.map((contactId) => ({
            contact_id: contactId,
            tag_id: targetTag!.id,
          })),
          { onConflict: 'contact_id,tag_id', ignoreDuplicates: true },
        );
      if (upsertErr) {
        console.error('[tag-recipients] upsert failed:', upsertErr.message);
        return NextResponse.json(
          { error: 'Could not tag all recipients.' },
          { status: 500 },
        );
      }
    }

    return NextResponse.json({
      ok: true,
      tag: targetTag,
      eligibleCount: eligibleIds.length,
      taggedCount: toInsert.length,
      alreadyTaggedCount: alreadyTagged.size,
      skippedOptedOut,
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}
