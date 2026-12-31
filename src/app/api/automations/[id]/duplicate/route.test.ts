import { describe, expect, it, vi, beforeEach } from 'vitest'

const mockRequireRole = vi.fn()
const mockCopySteps = vi.fn()
const mockMaybeSingle = vi.fn()
const mockInsertSingle = vi.fn()
const mockDeleteEqAccount = vi.fn()

vi.mock('@/lib/auth/account', () => ({
  requireRole: (...args: unknown[]) => mockRequireRole(...args),
  toErrorResponse: (err: unknown) => {
    throw err
  },
}))

vi.mock('@/lib/automations/steps-tree', () => ({
  copySteps: (...args: unknown[]) => mockCopySteps(...args),
}))

vi.mock('@/lib/automations/admin-client', () => ({
  supabaseAdmin: () => ({
    from: () => ({
      select: () => ({
        eq: () => ({
          eq: () => ({
            maybeSingle: mockMaybeSingle,
          }),
        }),
      }),
      insert: () => ({
        select: () => ({
          single: mockInsertSingle,
        }),
      }),
      delete: () => ({
        eq: () => ({
          eq: mockDeleteEqAccount,
        }),
      }),
    }),
  }),
}))

import { POST } from './route'

beforeEach(() => {
  mockRequireRole.mockReset()
  mockCopySteps.mockReset()
  mockMaybeSingle.mockReset()
  mockInsertSingle.mockReset()
  mockDeleteEqAccount.mockReset()

  mockRequireRole.mockResolvedValue({ accountId: 'acct-1', userId: 'user-1' })
  mockMaybeSingle.mockResolvedValue({
    data: {
      id: 'auto-1',
      name: 'Welcome',
      description: 'desc',
      trigger_type: 'keyword',
      trigger_config: {},
    },
    error: null,
  })
  mockInsertSingle.mockResolvedValue({
    data: { id: 'auto-copy', name: 'Welcome (Copy)' },
    error: null,
  })
  mockDeleteEqAccount.mockResolvedValue({ error: null })
})

describe('POST /api/automations/[id]/duplicate', () => {
  it('duplicates an automation and copies its steps', async () => {
    mockCopySteps.mockResolvedValue(null)
    const res = await POST(new Request('http://localhost/api/automations/auto-1/duplicate', { method: 'POST' }), {
      params: Promise.resolve({ id: 'auto-1' }),
    })
    expect(res.status).toBe(201)
    expect(mockCopySteps).toHaveBeenCalledWith('auto-1', 'auto-copy')
    expect(mockDeleteEqAccount).not.toHaveBeenCalled()
  })

  it('removes the empty copy when copySteps fails', async () => {
    mockCopySteps.mockResolvedValue('cycle detected')
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = await POST(new Request('http://localhost/api/automations/auto-1/duplicate', { method: 'POST' }), {
      params: Promise.resolve({ id: 'auto-1' }),
    })
    expect(res.status).toBe(500)
    expect(mockDeleteEqAccount).toHaveBeenCalledWith('account_id', 'acct-1')
    errSpy.mockRestore()
  })
})
