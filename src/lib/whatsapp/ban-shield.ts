import type { AudienceConfig } from '@/lib/broadcast-audience';
import type { MessagingLimit, QualityRating } from '@/lib/whatsapp/phone-health';
import { analyzeUtilityTemplateRisk } from '@/lib/whatsapp/template-category-guard';

export type BanShieldLevel = 'safe' | 'caution' | 'high_risk';
export type BanShieldCheckStatus = 'pass' | 'warn' | 'risk';

export interface BanShieldCheck {
  id:
    | 'number_quality'
    | 'daily_limit'
    | 'audience_fatigue'
    | 'cold_csv'
    | 'opt_out_shield'
    | 'utility_reclassification'
    | 'marketing_spike';
  status: BanShieldCheckStatus;
  title: string;
  detail: string;
}

export interface RecentBroadcastSummary {
  name: string;
  status: string;
  total_recipients: number;
  created_at: string;
  audience_filter?: {
    type?: string;
    tagIds?: string[];
    countryCode?: string;
  } | null;
}

export interface BanShieldInput {
  quality: QualityRating;
  limit: MessagingLimit | null;
  estimatedReach: number;
  templateCategory: string;
  templateBody: string;
  templateHeader?: string | null;
  audience: Pick<AudienceConfig, 'type' | 'tagIds' | 'countryCode'>;
  recentBroadcasts: readonly RecentBroadcastSummary[];
  optedOutExcludedCount: number;
  nowMs?: number;
}

export interface BanShieldReport {
  score: number;
  level: BanShieldLevel;
  verdict: string;
  requiresAck: boolean;
  sentLast24h: number;
  overlappingBroadcastName: string | null;
  checks: BanShieldCheck[];
}

const HOURS_24_MS = 24 * 60 * 60 * 1000;
const HOURS_48_MS = 48 * 60 * 60 * 1000;

function hasAudienceOverlap(
  current: BanShieldInput['audience'],
  previous: RecentBroadcastSummary['audience_filter'],
): boolean {
  if (!previous?.type) return false;
  if (current.type === 'all' || previous.type === 'all') return true;
  if (current.type === 'tags' && previous.type === 'tags') {
    const prevTags = new Set(previous.tagIds ?? []);
    return (current.tagIds ?? []).some((id) => prevTags.has(id));
  }
  return false;
}

/**
 * Pre-send WhatsApp Number Ban Shield (pure, zero I/O).
 *
 * Unlike markup-based BSPs whose revenue grows with volume, Desper charges a
 * flat fee — so warning before risky blasts protects the customer's main
 * WhatsApp Business number from Meta quality drops and restrictions.
 */
export function evaluateBanShield(input: BanShieldInput): BanShieldReport {
  const nowMs = input.nowMs ?? Date.now();
  const checks: BanShieldCheck[] = [];
  let penalty = 0;

  // 1. Live Meta number quality rating
  if (input.quality === 'RED') {
    penalty += 55;
    checks.push({
      id: 'number_quality',
      status: 'risk',
      title: 'Number quality is RED (restricted risk)',
      detail:
        'Meta is already flagging blocks or spam reports. Pause marketing broadcasts until quality recovers to GREEN.',
    });
  } else if (input.quality === 'YELLOW') {
    penalty += 25;
    checks.push({
      id: 'number_quality',
      status: 'warn',
      title: 'Number quality is YELLOW',
      detail:
        'Recent recipients reported or blocked messages. Send only to warm, replied contacts in small batches today.',
    });
  } else if (input.quality === 'GREEN') {
    checks.push({
      id: 'number_quality',
      status: 'pass',
      title: 'Number quality is GREEN',
      detail: 'Meta reports healthy engagement on this WhatsApp number.',
    });
  } else {
    penalty += 5;
    checks.push({
      id: 'number_quality',
      status: 'warn',
      title: 'Live quality rating unavailable',
      detail:
        'Desper could not read your latest Meta quality rating right now. Verify it in Settings → WhatsApp before large sends.',
    });
  }

  // 2. Daily messaging tier capacity (last 24h + this broadcast)
  const sentLast24h = input.recentBroadcasts.reduce((sum, bc) => {
    if (bc.status === 'draft') return sum;
    const ts = Date.parse(bc.created_at);
    if (!Number.isFinite(ts) || nowMs - ts > HOURS_24_MS) return sum;
    return sum + Math.max(0, Number(bc.total_recipients) || 0);
  }, 0);

  if (input.limit?.kind === 'tier') {
    const projected = sentLast24h + Math.max(0, input.estimatedReach);
    const ratio = input.limit.perDay > 0 ? projected / input.limit.perDay : 0;
    if (projected > input.limit.perDay) {
      penalty += 30;
      checks.push({
        id: 'daily_limit',
        status: 'risk',
        title: `Exceeds daily Meta cap (${projected.toLocaleString()} / ${input.limit.perDay.toLocaleString()})`,
        detail: `You already queued ~${sentLast24h.toLocaleString()} recipients in the last 24h. Split this send into smaller batches so messages don’t fail.`,
      });
    } else if (ratio >= 0.8) {
      penalty += 12;
      checks.push({
        id: 'daily_limit',
        status: 'warn',
        title: `Near daily Meta cap (${projected.toLocaleString()} / ${input.limit.perDay.toLocaleString()})`,
        detail:
          'You will use 80%+ of your daily business-initiated quota. Leave headroom for appointment reminders and urgent replies.',
      });
    } else {
      checks.push({
        id: 'daily_limit',
        status: 'pass',
        title: `Within daily Meta cap (${projected.toLocaleString()} / ${input.limit.perDay.toLocaleString()})`,
        detail: 'Comfortable room left inside your 24-hour Meta messaging tier.',
      });
    }
  } else if (input.limit?.kind === 'unlimited') {
    checks.push({
      id: 'daily_limit',
      status: 'pass',
      title: 'Unlimited daily Meta tier',
      detail: 'No tier-ceiling collision detected for this broadcast size.',
    });
  }

  // 3. 48-hour audience fatigue / duplicate blast detection
  const recentOverlap = input.recentBroadcasts.find((bc) => {
    if (bc.status === 'draft') return false;
    const ts = Date.parse(bc.created_at);
    if (!Number.isFinite(ts) || nowMs - ts > HOURS_48_MS) return false;
    return hasAudienceOverlap(input.audience, bc.audience_filter);
  });

  if (recentOverlap) {
    penalty += 20;
    checks.push({
      id: 'audience_fatigue',
      status: 'warn',
      title: 'Same audience messaged in the last 48h',
      detail: `Overlaps with “${recentOverlap.name}”. Repeated blasts increase blocks and Meta frequency-cap failures (#131049). Consider excluding that tag first.`,
    });
  } else {
    checks.push({
      id: 'audience_fatigue',
      status: 'pass',
      title: 'No recent audience fatigue',
      detail: 'No overlapping broadcast detected in the last 48 hours.',
    });
  }

  // 4. Cold CSV upload warning
  if (input.audience.type === 'csv') {
    const largeCsv = input.estimatedReach >= 250;
    penalty += largeCsv ? 25 : 15;
    checks.push({
      id: 'cold_csv',
      status: largeCsv ? 'risk' : 'warn',
      title: largeCsv
        ? `Large CSV upload (${input.estimatedReach.toLocaleString()} contacts)`
        : 'CSV upload — confirm opt-in consent',
      detail:
        'Sending to cold or purchased lists is the #1 cause of WhatsApp bans. Only message contacts who explicitly opted in.',
    });
  }

  // 5. Marketing volume spike check
  if (
    input.templateCategory.toLowerCase() === 'marketing' &&
    input.estimatedReach >= 500 &&
    input.quality !== 'GREEN'
  ) {
    penalty += 15;
    checks.push({
      id: 'marketing_spike',
      status: 'warn',
      title: 'Large marketing blast without GREEN rating',
      detail:
        'Start with 100–200 warm contacts first and check delivery/reply quality before scaling up.',
    });
  }

  // 6. Utility-to-Marketing reclassification warning (reuses existing guard)
  const utilityRisk = analyzeUtilityTemplateRisk(
    input.templateCategory,
    input.templateBody,
    input.templateHeader,
  );
  if (utilityRisk.risky) {
    penalty += 10;
    checks.push({
      id: 'utility_reclassification',
      status: 'warn',
      title: 'Promo wording in a Utility template',
      detail: `Flagged terms: ${utilityRisk.matchedTerms.slice(0, 4).join(', ')}. Meta may reclassify this to Marketing (7.5× cost).`,
    });
  }

  // 7. Opt-out protection confirmation (always enforced by Desper)
  const optOutCount = Math.max(0, input.optedOutExcludedCount);
  checks.push({
    id: 'opt_out_shield',
    status: 'pass',
    title: 'Opt-out shield active',
    detail:
      optOutCount > 0
        ? `${optOutCount.toLocaleString()} opted-out contact${optOutCount === 1 ? '' : 's'} are automatically excluded from broadcasts.`
        : 'STOP/unsubscribe keywords are active and opted-out contacts are always skipped.',
  });

  const score = Math.max(0, Math.min(100, 100 - penalty));
  const hasRiskCheck = checks.some((c) => c.status === 'risk');
  const level: BanShieldLevel =
    hasRiskCheck || score < 50 ? 'high_risk' : score < 80 ? 'caution' : 'safe';

  const verdict =
    level === 'safe'
      ? 'Safe to send'
      : level === 'caution'
        ? 'Review warnings before sending'
        : 'Pause recommended — high ban or failure risk';

  return {
    score,
    level,
    verdict,
    requiresAck: level === 'high_risk',
    sentLast24h,
    overlappingBroadcastName: recentOverlap?.name ?? null,
    checks,
  };
}
