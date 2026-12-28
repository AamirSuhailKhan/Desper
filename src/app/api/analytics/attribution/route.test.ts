import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UnauthorizedError } from '@/lib/auth/account';
import { __resetRateLimitForTests } from '@/lib/rate-limit';

const mockRequireRole = vi.fn();
vi.mock('@/lib/auth/account', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/auth/account')>();
  return {
    ...actual,
    requireRole: (...args: unknown[]) => mockRequireRole(...args),
  };
});

import { GET } from './route';

function makeSupabase(options: {
  contacts?: Array<Record<string, unknown>>;
  deals?: Array<Record<string, unknown>>;
  appointments?: Array<Record<string, unknown>>;
  appointmentsError?: boolean;
}) {
  return {
    from: (table: string) => ({
      select: () => ({
        eq: () => ({
          order: () => ({
            range: async (from: number, to: number) => {
              if (table === 'contacts') {
                return { data: (options.contacts ?? []).slice(from, to + 1), error: null };
              }
              if (table === 'deals') {
                return { data: (options.deals ?? []).slice(from, to + 1), error: null };
              }
              if (table === 'appointments') {
                if (options.appointmentsError) {
                  return { data: null, error: { message: 'relation missing' } };
                }
                return { data: (options.appointments ?? []).slice(from, to + 1), error: null };
              }
              throw new Error(`Unexpected table ${table}`);
            },
          }),
        }),
      }),
    }),
  };
}

describe('GET /api/analytics/attribution', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    __resetRateLimitForTests();
  });

  it('returns 401 when unauthenticated', async () => {
    mockRequireRole.mockRejectedValueOnce(new UnauthorizedError());
    const res = await GET(new Request('http://localhost/api/analytics/attribution'));
    expect(res.status).toBe(401);
  });

  it('returns JSON attribution report scoped to caller account', async () => {
    const nowIso = new Date().toISOString();
    mockRequireRole.mockResolvedValueOnce({
      supabase: makeSupabase({
        contacts: [
          {
            id: 'c1',
            referral_source: { source_id: 'ad-9', headline: 'Clinic Dental Ad' },
            referral_received_at: nowIso,
            created_at: nowIso,
          },
        ],
        deals: [
          { id: 'd1', contact_id: 'c1', value: 12000, currency: 'INR', status: 'won', created_at: nowIso },
        ],
        appointments: [
          { id: 'a1', contact_id: 'c1', status: 'completed', created_at: nowIso },
        ],
      }),
      accountId: 'acc-1',
      userId: 'user-1',
      role: 'viewer',
    });

    const res = await GET(new Request('http://localhost/api/analytics/attribution?days=30'));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.totals.adLeads).toBe(1);
    expect(data.totals.wonDeals).toBe(1);
    expect(data.totals.wonValueByCurrency).toEqual({ INR: 12000 });
    expect(data.appointmentsAvailable).toBe(true);
  });

  it('exports formula-safe CSV and tolerates unavailable appointments table', async () => {
    const nowIso = new Date().toISOString();
    mockRequireRole.mockResolvedValueOnce({
      supabase: makeSupabase({
        contacts: [
          {
            id: 'c1',
            referral_source: { headline: '+Fake Formula Ad' },
            referral_received_at: nowIso,
            created_at: nowIso,
          },
        ],
        deals: [],
        appointmentsError: true,
      }),
      accountId: 'acc-1',
      userId: 'user-1',
      role: 'admin',
    });

    const res = await GET(
      new Request('http://localhost/api/analytics/attribution?days=0&format=csv'),
    );
    const csv = await res.text();
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/csv');
    expect(res.headers.get('content-disposition')).toContain('desper-ctwa-attribution-all-');
    expect(csv).toContain('"\'+Fake Formula Ad"');
  });
});
