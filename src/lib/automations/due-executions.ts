import { supabaseAdmin } from './admin-client'

const DEFAULT_LIMIT = 50
const FUNCTION_NOT_FOUND_CODES = new Set(['PGRST202', '42883'])

/**
 * Fetch due pending automation executions with per-account round-robin fairness
 * via `claimable_automation_executions` (migration 087). Falls back gracefully
 * to the plain chronological query when migration 087 has not been applied yet.
 */
export async function loadDueExecutions(now: string, limit = DEFAULT_LIMIT) {
  const admin = supabaseAdmin()
  const taken = await admin.rpc('claimable_automation_executions', {
    p_now: now,
    p_total_limit: limit,
    p_per_account_limit: limit,
  })
  if (!taken.error || !FUNCTION_NOT_FOUND_CODES.has(taken.error.code)) {
    return taken
  }

  return admin
    .from('automation_pending_executions')
    .select('*')
    .eq('status', 'pending')
    .lte('run_at', now)
    .order('run_at', { ascending: true })
    .limit(limit)
}
