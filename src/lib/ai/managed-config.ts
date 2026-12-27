import type { SupabaseClient } from '@supabase/supabase-js'
import { loadAiConfig } from './config'
import { AI_PROVIDER_DEFAULT_MODEL } from './defaults'
import type { AiConfig, AiProvider } from './types'
import { loadAccountSubscription } from '@/lib/commercial/entitlements'
import type { PlanId } from '@/lib/commercial/plans'

export const MANAGED_AI_MONTHLY_QUOTAS: Record<PlanId, number> = {
  starter: 0,
  growth: 500,
  business: 2_000,
  agency: 5_000,
}

export interface ManagedQuotaStatus {
  managed: boolean
  used: number
  limit: number
  remaining: number
}

export interface EffectiveAiConfigResult {
  config: AiConfig
  quota: ManagedQuotaStatus
}

function readManagedProvider(): AiProvider {
  const raw = process.env.MANAGED_AI_PROVIDER?.trim().toLowerCase()
  if (raw === 'anthropic' || raw === 'openai_compatible' || raw === 'openai') {
    return raw
  }
  return 'openai'
}

function monthStartIso(now: Date = new Date()): string {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString()
}

export function isManagedAiConfigured(): boolean {
  return Boolean(process.env.MANAGED_AI_API_KEY?.trim())
}

export function getManagedMonthlyLimit(planId: PlanId): number {
  if (planId === 'starter') {
    const raw = Number(process.env.MANAGED_AI_STARTER_CAP)
    return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0
  }
  return MANAGED_AI_MONTHLY_QUOTAS[planId] ?? 0
}

/**
 * Resolves the AI configuration for an account:
 *  1. Prefers the workspace's own encrypted BYO provider key (unlimited, ₹0 Desper markup).
 *  2. If no BYO key is configured and `MANAGED_AI_API_KEY` is set on the server,
 *     returns a hard-capped managed config gated by the workspace's plan quota.
 *     Fails closed (`quota_exceeded`) if the monthly cap is reached or usage cannot be verified.
 */
export async function loadEffectiveAiConfig(
  userDb: SupabaseClient,
  adminDb: SupabaseClient,
  accountId: string,
  opts: { requireActive?: boolean } = {},
): Promise<EffectiveAiConfigResult | null> {
  const byo = await loadAiConfig(userDb, accountId, opts)
  if (byo) {
    return {
      config: byo,
      quota: { managed: false, used: 0, limit: 0, remaining: -1 },
    }
  }

  const managedKey = process.env.MANAGED_AI_API_KEY?.trim()
  if (!managedKey) return null

  const sub = await loadAccountSubscription(adminDb, accountId)
  const isStanding = sub.status === 'active' || sub.status === 'trialing'
  const limit = isStanding ? getManagedMonthlyLimit(sub.plan_code) : 0
  if (limit <= 0) {
    return {
      config: buildManagedConfig(managedKey),
      quota: { managed: true, used: 0, limit: 0, remaining: 0 },
    }
  }

  const { count, error } = await adminDb
    .from('ai_usage_log')
    .select('id', { count: 'exact', head: true })
    .eq('account_id', accountId)
    .gte('created_at', monthStartIso())

  if (error) {
    console.error('[ai managed] quota check failed; failing closed:', error.message)
    return {
      config: buildManagedConfig(managedKey),
      quota: { managed: true, used: limit, limit, remaining: 0 },
    }
  }

  const used = count ?? 0
  return {
    config: buildManagedConfig(managedKey),
    quota: {
      managed: true,
      used,
      limit,
      remaining: Math.max(0, limit - used),
    },
  }
}

function buildManagedConfig(apiKey: string): AiConfig {
  const provider = readManagedProvider()
  const model = process.env.MANAGED_AI_MODEL?.trim() || AI_PROVIDER_DEFAULT_MODEL[provider]
  const baseUrl =
    provider === 'openai_compatible' ? process.env.MANAGED_AI_BASE_URL?.trim() || null : null

  return {
    provider,
    model,
    baseUrl,
    apiKey,
    systemPrompt: null,
    isActive: true,
    autoReplyEnabled: false,
    autoReplyMaxPerConversation: 0,
    handoffAgentId: null,
    embeddingsApiKey: null,
  }
}
