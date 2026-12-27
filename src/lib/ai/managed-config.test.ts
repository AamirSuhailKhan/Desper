import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getManagedMonthlyLimit, loadEffectiveAiConfig } from './managed-config'

const loadAiConfigMock = vi.fn()
const loadAccountSubscriptionMock = vi.fn()

vi.mock('./config', () => ({
  loadAiConfig: (...args: unknown[]) => loadAiConfigMock(...args),
}))

vi.mock('@/lib/commercial/entitlements', () => ({
  loadAccountSubscription: (...args: unknown[]) => loadAccountSubscriptionMock(...args),
}))

function mockAdminDb(count: number | null, error: { message: string } | null = null) {
  return {
    from: () => ({
      select: () => ({
        eq: () => ({
          gte: async () => ({ count, error }),
        }),
      }),
    }),
  } as unknown as Parameters<typeof loadEffectiveAiConfig>[1]
}

const dummyUserDb = {} as Parameters<typeof loadEffectiveAiConfig>[0]

describe('managed-config', () => {
  const origKey = process.env.MANAGED_AI_API_KEY
  const origStarter = process.env.MANAGED_AI_STARTER_CAP

  beforeEach(() => {
    vi.clearAllMocks()
    delete process.env.MANAGED_AI_API_KEY
    delete process.env.MANAGED_AI_STARTER_CAP
  })

  afterEach(() => {
    if (origKey === undefined) delete process.env.MANAGED_AI_API_KEY
    else process.env.MANAGED_AI_API_KEY = origKey
    if (origStarter === undefined) delete process.env.MANAGED_AI_STARTER_CAP
    else process.env.MANAGED_AI_STARTER_CAP = origStarter
  })

  it('prefers the workspace BYO key when configured', async () => {
    loadAiConfigMock.mockResolvedValue({
      provider: 'anthropic',
      model: 'claude-haiku-4-5-20251001',
      apiKey: 'sk-byo',
    })
    process.env.MANAGED_AI_API_KEY = 'sk-managed'

    const res = await loadEffectiveAiConfig(dummyUserDb, mockAdminDb(10), 'acct-1')
    expect(res?.quota.managed).toBe(false)
    expect(res?.config.apiKey).toBe('sk-byo')
  })

  it('returns null when neither BYO nor managed key is set', async () => {
    loadAiConfigMock.mockResolvedValue(null)
    const res = await loadEffectiveAiConfig(dummyUserDb, mockAdminDb(0), 'acct-1')
    expect(res).toBeNull()
  })

  it('enforces Growth monthly quota (500) and fails closed on DB error', async () => {
    loadAiConfigMock.mockResolvedValue(null)
    process.env.MANAGED_AI_API_KEY = 'sk-managed'
    loadAccountSubscriptionMock.mockResolvedValue({ plan_code: 'growth', status: 'active' })

    const ok = await loadEffectiveAiConfig(dummyUserDb, mockAdminDb(120), 'acct-1')
    expect(ok?.quota).toEqual({ managed: true, used: 120, limit: 500, remaining: 380 })

    const capped = await loadEffectiveAiConfig(dummyUserDb, mockAdminDb(500), 'acct-1')
    expect(capped?.quota.remaining).toBe(0)

    const failed = await loadEffectiveAiConfig(
      dummyUserDb,
      mockAdminDb(null, { message: 'db down' }),
      'acct-1',
    )
    expect(failed?.quota.remaining).toBe(0)
  })

  it('keeps starter at 0 unless MANAGED_AI_STARTER_CAP is explicitly set', () => {
    expect(getManagedMonthlyLimit('starter')).toBe(0)
    process.env.MANAGED_AI_STARTER_CAP = '25'
    expect(getManagedMonthlyLimit('starter')).toBe(25)
  })
})
