import { describe, expect, it, vi, beforeEach } from 'vitest'

const mockRpc = vi.fn()
const mockLimit = vi.fn()

vi.mock('./admin-client', () => ({
  supabaseAdmin: () => ({
    rpc: mockRpc,
    from: () => ({
      select: () => ({
        eq: () => ({
          lte: () => ({
            order: () => ({
              limit: mockLimit,
            }),
          }),
        }),
      }),
    }),
  }),
}))

import { loadDueExecutions } from './due-executions'

beforeEach(() => {
  mockRpc.mockReset()
  mockLimit.mockReset()
})

describe('loadDueExecutions', () => {
  it('uses claimable_automation_executions RPC when present', async () => {
    const rows = [{ id: 'exec-1', account_id: 'acct-1' }]
    mockRpc.mockResolvedValue({ data: rows, error: null })

    const res = await loadDueExecutions('2026-12-31T10:00:00.000Z', 50)
    expect(res).toEqual({ data: rows, error: null })
    expect(mockRpc).toHaveBeenCalledWith('claimable_automation_executions', {
      p_now: '2026-12-31T10:00:00.000Z',
      p_total_limit: 50,
      p_per_account_limit: 50,
    })
    expect(mockLimit).not.toHaveBeenCalled()
  })

  it('falls back to chronological table query when RPC is missing (PGRST202)', async () => {
    const fallbackRows = [{ id: 'exec-fallback' }]
    mockRpc.mockResolvedValue({ data: null, error: { code: 'PGRST202', message: 'not found' } })
    mockLimit.mockResolvedValue({ data: fallbackRows, error: null })

    const res = await loadDueExecutions('2026-12-31T10:00:00.000Z', 50)
    expect(res).toEqual({ data: fallbackRows, error: null })
    expect(mockLimit).toHaveBeenCalledWith(50)
  })

  it('surfaces real RPC errors without falling back', async () => {
    const dbErr = { code: '57014', message: 'statement timeout' }
    mockRpc.mockResolvedValue({ data: null, error: dbErr })

    const res = await loadDueExecutions('2026-12-31T10:00:00.000Z')
    expect(res).toEqual({ data: null, error: dbErr })
    expect(mockLimit).not.toHaveBeenCalled()
  })
})
