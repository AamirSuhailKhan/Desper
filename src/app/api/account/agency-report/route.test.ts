import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  requireRole: vi.fn(),
}))

vi.mock('@/lib/auth/account', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/auth/account')>()
  return { ...actual, requireRole: h.requireRole }
})

vi.mock('@/lib/commercial/admin-client', () => ({
  supabaseAdmin: () => ({
    from: (table: string) => {
      if (table === 'deals') {
        return {
          select: () => ({
            eq: () => ({
              gte: async () => ({
                data: [
                  { id: 'd1', value: 50000, status: 'won' },
                  { id: 'd2', value: 25000, status: 'active' },
                ],
              }),
            }),
          }),
        }
      }
      return {
        select: () => ({
          eq: () => ({
            eq: async () => ({ count: 2 }),
            gte: async () => ({ count: 14, error: null }),
          }),
        }),
      }
    },
  }),
}))

import { GET } from './route'

describe('GET /api/account/agency-report', () => {
  beforeEach(() => vi.clearAllMocks())

  it('returns tenant-scoped CSV summary with real won deal math', async () => {
    h.requireRole.mockResolvedValue({ accountId: 'agency-1', userId: 'u-1', role: 'admin' })
    const res = await GET()
    expect(res.status).toBe(200)
    expect(res.headers.get('Content-Type')).toContain('text/csv')
    const csv = await res.text()
    expect(csv).toContain('"Deals Won (30d)","1"')
    expect(csv).toContain('"Won Deal Value (INR)","50000"')
    expect(csv).toContain('"Contacts Opted Out (STOP)","2"')
  })
})
