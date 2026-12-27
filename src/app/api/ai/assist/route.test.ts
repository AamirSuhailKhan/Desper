import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  requireRole: vi.fn(),
  loadEffectiveAiConfig: vi.fn(),
  buildConversationContext: vi.fn(),
  generateReply: vi.fn(),
}))

vi.mock('@/lib/auth/account', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/auth/account')>()
  return { ...actual, requireRole: h.requireRole }
})

vi.mock('@/lib/ai/managed-config', () => ({
  loadEffectiveAiConfig: h.loadEffectiveAiConfig,
}))

vi.mock('@/lib/ai/context', () => ({
  buildConversationContext: h.buildConversationContext,
}))

vi.mock('@/lib/ai/generate', () => ({
  generateReply: h.generateReply,
}))

vi.mock('@/lib/ai/admin-client', () => ({
  supabaseAdmin: () => ({}),
}))

vi.mock('@/lib/ai/usage', () => ({
  logAiUsage: vi.fn(),
}))

vi.mock('next/server', async (importOriginal) => {
  const actual = await importOriginal<typeof import('next/server')>()
  return { ...actual, after: (fn: () => void) => void fn() }
})

import { POST } from './route'

const dummySupabase = {
  from: () => ({
    select: () => ({
      eq: () => ({
        maybeSingle: async () => ({ data: { id: '00000000-0000-4000-8000-000000000001' } }),
      }),
    }),
  }),
}

describe('POST /api/ai/assist', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    h.requireRole.mockResolvedValue({
      supabase: dummySupabase,
      accountId: 'acc-1',
      userId: 'user-1',
    })
  })

  it('summarizes a conversation using managed AI and returns remaining quota', async () => {
    h.loadEffectiveAiConfig.mockResolvedValue({
      config: { provider: 'openai', model: 'gpt-5.4-mini', apiKey: 'sk-m' },
      quota: { managed: true, used: 10, limit: 500, remaining: 490 },
    })
    h.buildConversationContext.mockResolvedValue([
      { role: 'user', content: 'Need 3BHK visit Saturday' },
    ])
    h.generateReply.mockResolvedValue({ text: '• Customer wants 3BHK visit', usage: null })

    const res = await POST(
      new Request('http://localhost/api/ai/assist', {
        method: 'POST',
        body: JSON.stringify({
          action: 'summarize',
          conversation_id: '00000000-0000-4000-8000-000000000001',
        }),
      }),
    )
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.result).toContain('3BHK')
    expect(json.managed).toBe(true)
    expect(json.remaining).toBe(489)
  })

  it('blocks requests when managed AI monthly quota is exhausted (402)', async () => {
    h.loadEffectiveAiConfig.mockResolvedValue({
      config: { provider: 'openai', model: 'gpt-5.4-mini', apiKey: 'sk-m' },
      quota: { managed: true, used: 500, limit: 500, remaining: 0 },
    })

    const res = await POST(
      new Request('http://localhost/api/ai/assist', {
        method: 'POST',
        body: JSON.stringify({ action: 'polish', text: 'hello sir we open 10am tomorrow' }),
      }),
    )
    expect(res.status).toBe(402)
    expect((await res.json()).code).toBe('managed_ai_quota_exceeded')
  })

  it('validates target_language on translate requests (400)', async () => {
    const res = await POST(
      new Request('http://localhost/api/ai/assist', {
        method: 'POST',
        body: JSON.stringify({ action: 'translate', text: 'Hello', target_language: 'Klingon' }),
      }),
    )
    expect(res.status).toBe(400)
  })
})
