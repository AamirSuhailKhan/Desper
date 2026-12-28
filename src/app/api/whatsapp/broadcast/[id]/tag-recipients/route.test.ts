import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ForbiddenError, UnauthorizedError } from '@/lib/auth/account';
import { __resetRateLimitForTests } from '@/lib/rate-limit';

const mockRequireRole = vi.fn();
vi.mock('@/lib/auth/account', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/auth/account')>();
  return {
    ...actual,
    requireRole: (...args: unknown[]) => mockRequireRole(...args),
  };
});

import { POST } from './route';

const BC_ID = '11111111-1111-4111-8111-111111111111';
const TAG_ID = '22222222-2222-4222-8222-222222222222';
const ACC_ID = '33333333-3333-4333-8333-333333333333';
const USER_ID = '44444444-4444-4444-8444-444444444444';

function makeRequest(body: unknown) {
  return new Request(`http://localhost/api/whatsapp/broadcast/${BC_ID}/tag-recipients`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

function makeSupabaseMock(options: {
  broadcast?: { id: string; name: string } | null;
  recipients?: Array<{
    id: string;
    status: string;
    contact: { id: string; consent_status: string | null } | null;
  }>;
  tags?: Array<{ id: string; name: string; color: string }>;
  existingLinks?: Array<{ contact_id: string }>;
  createdTag?: { id: string; name: string; color: string };
}) {
  const insertTag = vi.fn(() => ({
    select: () => ({
      single: async () => ({
        data: options.createdTag ?? { id: TAG_ID, name: 'diwali-read', color: '#D97706' },
        error: null,
      }),
    }),
  }));
  const upsertLinks = vi.fn(async () => ({ error: null }));

  const supabase = {
    from: (table: string) => {
      if (table === 'broadcasts') {
        return {
          select: () => ({
            eq: () => ({
              eq: () => ({
                maybeSingle: async () => ({
                  data: options.broadcast === undefined ? { id: BC_ID, name: 'Diwali' } : options.broadcast,
                  error: null,
                }),
              }),
            }),
          }),
        };
      }
      if (table === 'broadcast_recipients') {
        return {
          select: () => ({
            eq: () => ({
              order: () => ({
                range: async (from: number, to: number) => ({
                  data: (options.recipients ?? []).slice(from, to + 1),
                  error: null,
                }),
              }),
            }),
          }),
        };
      }
      if (table === 'tags') {
        return {
          select: () => ({
            eq: () => ({
              eq: () => ({
                maybeSingle: async () => ({
                  data: (options.tags ?? [])[0] ?? null,
                  error: null,
                }),
              }),
              then: (resolve: (v: { data: typeof options.tags; error: null }) => unknown) =>
                resolve({ data: options.tags ?? [], error: null }),
            }),
          }),
          insert: insertTag,
        };
      }
      if (table === 'contact_tags') {
        return {
          select: () => ({
            eq: () => ({
              in: async () => ({
                data: options.existingLinks ?? [],
                error: null,
              }),
            }),
          }),
          upsert: upsertLinks,
        };
      }
      throw new Error(`Unexpected table ${table}`);
    },
  };

  return { supabase, insertTag, upsertLinks };
}

describe('POST /api/whatsapp/broadcast/[id]/tag-recipients', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    __resetRateLimitForTests();
  });

  it('returns 401 when unauthenticated', async () => {
    mockRequireRole.mockRejectedValueOnce(new UnauthorizedError());
    const res = await POST(makeRequest({ cohort: 'read', tagName: 'test' }), {
      params: Promise.resolve({ id: BC_ID }),
    });
    expect(res.status).toBe(401);
  });

  it('returns 403 for viewers', async () => {
    mockRequireRole.mockRejectedValueOnce(new ForbiddenError());
    const res = await POST(makeRequest({ cohort: 'read', tagName: 'test' }), {
      params: Promise.resolve({ id: BC_ID }),
    });
    expect(res.status).toBe(403);
  });

  it('returns 400 on malformed broadcast id', async () => {
    mockRequireRole.mockResolvedValueOnce({
      supabase: makeSupabaseMock({}).supabase,
      accountId: ACC_ID,
      userId: USER_ID,
      role: 'admin',
    });
    const res = await POST(makeRequest({ cohort: 'read', tagName: 'test' }), {
      params: Promise.resolve({ id: 'not-a-uuid' }),
    });
    expect(res.status).toBe(400);
  });

  it('returns 404 when broadcast belongs to another account or is missing', async () => {
    const mock = makeSupabaseMock({ broadcast: null });
    mockRequireRole.mockResolvedValueOnce({
      supabase: mock.supabase,
      accountId: ACC_ID,
      userId: USER_ID,
      role: 'admin',
    });
    const res = await POST(makeRequest({ cohort: 'read', tagName: 'test' }), {
      params: Promise.resolve({ id: BC_ID }),
    });
    expect(res.status).toBe(404);
  });

  it('returns 200 without creating a tag when all matching contacts are opted out', async () => {
    const mock = makeSupabaseMock({
      recipients: [
        { id: 'r1', status: 'read', contact: { id: 'c1', consent_status: 'opted_out' } },
      ],
    });
    mockRequireRole.mockResolvedValueOnce({
      supabase: mock.supabase,
      accountId: ACC_ID,
      userId: USER_ID,
      role: 'admin',
    });
    const res = await POST(makeRequest({ cohort: 'read', tagName: 'diwali-read' }), {
      params: Promise.resolve({ id: BC_ID }),
    });
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data).toEqual({
      ok: true,
      tag: null,
      eligibleCount: 0,
      taggedCount: 0,
      alreadyTaggedCount: 0,
      skippedOptedOut: 1,
    });
    expect(mock.insertTag).not.toHaveBeenCalled();
  });

  it('blocks agents from creating brand-new tags (403 matching RLS)', async () => {
    const mock = makeSupabaseMock({
      recipients: [
        { id: 'r1', status: 'read', contact: { id: 'c1', consent_status: 'opted_in' } },
      ],
      tags: [],
    });
    mockRequireRole.mockResolvedValueOnce({
      supabase: mock.supabase,
      accountId: ACC_ID,
      userId: USER_ID,
      role: 'agent',
    });
    const res = await POST(makeRequest({ cohort: 'read', tagName: 'new-tag' }), {
      params: Promise.resolve({ id: BC_ID }),
    });
    expect(res.status).toBe(403);
    expect(mock.insertTag).not.toHaveBeenCalled();
  });

  it('lets agents attach an existing tag idempotently and skips opted-out contacts', async () => {
    const mock = makeSupabaseMock({
      recipients: [
        { id: 'r1', status: 'read', contact: { id: 'c1', consent_status: 'opted_in' } },
        { id: 'r2', status: 'read', contact: { id: 'c2', consent_status: 'opted_in' } },
        { id: 'r3', status: 'read', contact: { id: 'c3', consent_status: 'opted_out' } },
        { id: 'r4', status: 'delivered', contact: { id: 'c4', consent_status: 'opted_in' } },
      ],
      tags: [{ id: TAG_ID, name: 'Diwali-Read', color: '#D97706' }],
      existingLinks: [{ contact_id: 'c1' }],
    });
    mockRequireRole.mockResolvedValueOnce({
      supabase: mock.supabase,
      accountId: ACC_ID,
      userId: USER_ID,
      role: 'agent',
    });
    const res = await POST(makeRequest({ cohort: 'read', tagName: 'diwali-read' }), {
      params: Promise.resolve({ id: BC_ID }),
    });
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data).toEqual({
      ok: true,
      tag: { id: TAG_ID, name: 'Diwali-Read', color: '#D97706' },
      eligibleCount: 2,
      taggedCount: 1,
      alreadyTaggedCount: 1,
      skippedOptedOut: 1,
    });
    expect(mock.insertTag).not.toHaveBeenCalled();
    expect(mock.upsertLinks).toHaveBeenCalledWith(
      [{ contact_id: 'c2', tag_id: TAG_ID }],
      { onConflict: 'contact_id,tag_id', ignoreDuplicates: true },
    );
  });

  it('lets admins create a new tag and attach matching recipients', async () => {
    const mock = makeSupabaseMock({
      recipients: [
        { id: 'r1', status: 'delivered', contact: { id: 'c1', consent_status: 'unknown' } },
      ],
      tags: [],
    });
    mockRequireRole.mockResolvedValueOnce({
      supabase: mock.supabase,
      accountId: ACC_ID,
      userId: USER_ID,
      role: 'admin',
    });
    const res = await POST(
      makeRequest({ cohort: 'delivered_unread', tagName: 'diwali-unread' }),
      { params: Promise.resolve({ id: BC_ID }) },
    );
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(mock.insertTag).toHaveBeenCalledTimes(1);
    expect(data.taggedCount).toBe(1);
    expect(data.eligibleCount).toBe(1);
  });

  it('returns 404 when provided tagId does not exist on caller account', async () => {
    const mock = makeSupabaseMock({
      recipients: [
        { id: 'r1', status: 'read', contact: { id: 'c1', consent_status: 'opted_in' } },
      ],
      tags: [],
    });
    mockRequireRole.mockResolvedValueOnce({
      supabase: mock.supabase,
      accountId: ACC_ID,
      userId: USER_ID,
      role: 'agent',
    });
    const res = await POST(makeRequest({ cohort: 'read', tagId: TAG_ID }), {
      params: Promise.resolve({ id: BC_ID }),
    });
    expect(res.status).toBe(404);
  });
});
