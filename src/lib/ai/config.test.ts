import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { SupabaseClient } from '@supabase/supabase-js'

const mockMaybeSingle = vi.fn()

vi.mock('@/lib/flows/admin-client', () => ({
  supabaseAdmin: () => ({
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: mockMaybeSingle,
        }),
      }),
    }),
  }),
}))

// decrypt is identity in tests so we don't depend on real ciphertext.
vi.mock('@/lib/whatsapp/encryption', () => ({
  decrypt: (v: string) => `plain:${v}`,
}))

import { loadAiConfig } from './config'

const DUMMY_DB = {} as unknown as SupabaseClient

const ROW = {
  provider: 'openai',
  model: 'gpt-x',
  base_url: null,
  api_key: 'enc-key',
  system_prompt: null,
  is_active: false,
  auto_reply_enabled: false,
  auto_reply_max_per_conversation: 3,
  embeddings_api_key: null,
}

beforeEach(() => {
  mockMaybeSingle.mockReset()
})

describe('loadAiConfig requireActive', () => {
  it('returns null for an inactive config by default', async () => {
    mockMaybeSingle.mockResolvedValue({ data: ROW, error: null })
    expect(await loadAiConfig(DUMMY_DB, 'acct')).toBeNull()
  })

  it('returns the config when requireActive is false (Playground path)', async () => {
    mockMaybeSingle.mockResolvedValue({ data: ROW, error: null })
    const config = await loadAiConfig(DUMMY_DB, 'acct', {
      requireActive: false,
    })
    expect(config).not.toBeNull()
    expect(config!.provider).toBe('openai')
    expect(config!.baseUrl).toBeNull()
    expect(config!.apiKey).toBe('plain:enc-key')
  })

  it('returns null when there is no row', async () => {
    mockMaybeSingle.mockResolvedValue({ data: null, error: null })
    expect(
      await loadAiConfig(DUMMY_DB, 'acct', { requireActive: false }),
    ).toBeNull()
  })
})
