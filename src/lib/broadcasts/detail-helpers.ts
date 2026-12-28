import type { BroadcastRecipient } from '@/types';

/**
 * Actionable, mutually exclusive broadcast recipient cohorts for follow-up
 * retargeting. Because webhook status transitions advance `read` -> `replied`
 * on reply, `status === 'read'` specifically represents contacts who read
 * the broadcast and have not replied yet.
 */
export const SMART_COHORTS = [
  'read',
  'delivered_unread',
  'replied',
  'failed',
  'pending',
] as const;

export type SmartCohort = (typeof SMART_COHORTS)[number];

export interface CohortMeta {
  key: SmartCohort;
  label: string;
  hint: string;
  tagSuffix: string;
  color: string;
  recommended: boolean;
}

export const COHORT_META: Record<SmartCohort, CohortMeta> = {
  read: {
    key: 'read',
    label: 'Read — no reply',
    hint: 'Saw your message but did not respond yet. Best cohort for a polite follow-up.',
    tagSuffix: 'read',
    color: '#D97706',
    recommended: true,
  },
  delivered_unread: {
    key: 'delivered_unread',
    label: 'Delivered — unread',
    hint: 'Reached their phone, still unopened. Try a shorter nudge or different send time.',
    tagSuffix: 'unread',
    color: '#64748B',
    recommended: true,
  },
  replied: {
    key: 'replied',
    label: 'Replied',
    hint: 'Engaged contacts — great for saving as warm leads or excluding from promos.',
    tagSuffix: 'replied',
    color: '#16A34A',
    recommended: false,
  },
  failed: {
    key: 'failed',
    label: 'Failed',
    hint: 'Not delivered. Review the plain-English failure summary before retrying.',
    tagSuffix: 'failed',
    color: '#DC2626',
    recommended: false,
  },
  pending: {
    key: 'pending',
    label: 'Pending',
    hint: 'Still queued to send. Use Resume above to finish sending.',
    tagSuffix: 'pending',
    color: '#475569',
    recommended: false,
  },
};

export function matchesCohort(
  recipient: Pick<BroadcastRecipient, 'status'>,
  cohort: SmartCohort,
): boolean {
  if (cohort === 'delivered_unread') return recipient.status === 'delivered';
  return recipient.status === cohort;
}

export interface CohortStats {
  total: number;
  eligible: number;
  optedOut: number;
}

export function computeCohortCounts(
  recipients: readonly Pick<BroadcastRecipient, 'status' | 'contact'>[],
): Record<SmartCohort, CohortStats> {
  const counts: Record<SmartCohort, CohortStats> = {
    read: { total: 0, eligible: 0, optedOut: 0 },
    delivered_unread: { total: 0, eligible: 0, optedOut: 0 },
    replied: { total: 0, eligible: 0, optedOut: 0 },
    failed: { total: 0, eligible: 0, optedOut: 0 },
    pending: { total: 0, eligible: 0, optedOut: 0 },
  };

  for (const recipient of recipients) {
    for (const cohort of SMART_COHORTS) {
      if (!matchesCohort(recipient, cohort)) continue;
      counts[cohort].total += 1;
      if (recipient.contact?.consent_status === 'opted_out') {
        counts[cohort].optedOut += 1;
      } else {
        counts[cohort].eligible += 1;
      }
    }
  }

  return counts;
}

/**
 * Generates a compact, readable tag name such as `diwali-launch-read`
 * capped at 48 characters to match API validation.
 */
export function suggestCohortTagName(
  broadcastName: string,
  cohort: SmartCohort,
): string {
  const suffix = `-${COHORT_META[cohort].tagSuffix}`;
  const maxBase = Math.max(1, 48 - suffix.length);
  const slug = broadcastName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxBase)
    .replace(/-+$/g, '');
  return `${slug || 'campaign'}${suffix}`;
}

/**
 * RFC 4180 CSV cell escaping with spreadsheet formula-injection neutralization
 * (`=`, `+`, `-`, `@`, `\t`, `\r` prefixed with a single quote).
 */
export function csvCell(value: unknown): string {
  const str = value === null || value === undefined ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function buildRecipientsCsv(
  headers: readonly string[],
  recipients: readonly BroadcastRecipient[],
): string {
  const lines = [headers.map(csvCell).join(',')];
  for (const r of recipients) {
    lines.push(
      [
        r.contact?.name ?? '',
        r.contact?.phone ?? '',
        r.status,
        r.sent_at ?? '',
        r.delivered_at ?? '',
        r.read_at ?? '',
        r.error_message ?? '',
      ]
        .map(csvCell)
        .join(','),
    );
  }
  return lines.join('\n');
}

export function parseBroadcastErrorCode(
  errorMessage: string | null | undefined,
): number | null {
  if (!errorMessage) return null;
  const bracketed = errorMessage.match(/^\s*\[(\d+)\]/);
  if (bracketed) return Number(bracketed[1]);
  const labeled = errorMessage.match(/\bcode\s+(\d+)\b/i);
  if (labeled) return Number(labeled[1]);
  return null;
}

export interface FailureGroup {
  key: string;
  title: string;
  action: string;
  count: number;
  retryable: boolean;
  code: number | null;
  sampleRaw: string;
}

interface FailureClassification {
  key: string;
  title: string;
  action: string;
  retryable: boolean;
}

function classifyFailure(
  errorMessage: string | null | undefined,
  code: number | null,
): FailureClassification {
  const lower = (errorMessage ?? '').toLowerCase();

  if (code === 131026 || code === 131009 || code === 131008 || /undeliverable/.test(lower)) {
    return {
      key: 'undeliverable',
      title: 'Number not reachable on WhatsApp',
      action:
        'Check country codes and remove inactive or non-WhatsApp numbers before sending again.',
      retryable: false,
    };
  }
  if (code === 131049 || /ecosystem|healthy ecosystem|frequency/i.test(lower)) {
    return {
      key: 'frequency_cap',
      title: 'Meta daily marketing limit per person',
      action:
        'Meta paused this marketing message to protect user experience. Wait 24 hours before following up.',
      retryable: true,
    };
  }
  if (code === 131050 || code === 131051 || /opted out|stopped receiving|blocked/i.test(lower)) {
    return {
      key: 'opted_out',
      title: 'Recipient opted out or cannot receive marketing',
      action: 'Do not retry these contacts. Desper automatically skips opted-out contacts.',
      retryable: false,
    };
  }
  if (
    code === 130429 ||
    code === 131048 ||
    code === 131056 ||
    code === 131000 ||
    code === 1 ||
    code === 2 ||
    /rate limit|spam rate|temporar/i.test(lower)
  ) {
    return {
      key: 'rate_limit',
      title: 'Temporary Meta rate limit or glitch',
      action: 'Wait a few minutes, then click Retry failed above.',
      retryable: true,
    };
  }
  if (code === 131042 || /payment|billing/i.test(lower)) {
    return {
      key: 'billing',
      title: 'Meta billing method needs attention',
      action: 'Add or verify your card directly in Meta WhatsApp Manager → Billing.',
      retryable: true,
    };
  }
  if (code === 131031 || code === 190 || code === 10 || /account.*lock|restricted|token/i.test(lower)) {
    return {
      key: 'account_auth',
      title: 'WhatsApp account or token needs attention',
      action: 'Open Settings → WhatsApp to verify your connection and Meta account quality.',
      retryable: false,
    };
  }
  if (
    (code !== null && code >= 132000 && code <= 132099) ||
    /template.*(paused|disabled|not found|param)/i.test(lower)
  ) {
    return {
      key: 'template',
      title: 'Template rejected, paused, or missing variable',
      action: 'Check the template status and sample values in Settings → Templates.',
      retryable: false,
    };
  }
  if (/no phone|missing phone|invalid phone|e\.164/i.test(lower)) {
    return {
      key: 'missing_phone',
      title: 'Missing or invalid phone number',
      action: 'Fix the contact phone number with country code (e.g. +919876543210).',
      retryable: false,
    };
  }

  return {
    key: code !== null ? `meta_${code}` : 'other',
    title: code !== null ? `Meta delivery error (${code})` : 'Other delivery error',
    action: 'Expand the row below to inspect Meta’s exact message.',
    retryable: true,
  };
}

export function diagnoseBroadcastFailures(
  recipients: readonly Pick<BroadcastRecipient, 'status' | 'error_message'>[],
): FailureGroup[] {
  const buckets = new Map<string, FailureGroup>();

  for (const r of recipients) {
    if (r.status !== 'failed') continue;
    const raw = r.error_message?.trim() || 'Unknown delivery error';
    const code = parseBroadcastErrorCode(raw);
    const info = classifyFailure(raw, code);
    const existing = buckets.get(info.key);
    if (existing) {
      existing.count += 1;
    } else {
      buckets.set(info.key, {
        key: info.key,
        title: info.title,
        action: info.action,
        count: 1,
        retryable: info.retryable,
        code,
        sampleRaw: raw,
      });
    }
  }

  return [...buckets.values()].sort(
    (a, b) => b.count - a.count || a.title.localeCompare(b.title),
  );
}
