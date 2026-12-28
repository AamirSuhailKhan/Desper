import { describe, expect, it } from 'vitest';
import type { BroadcastRecipient, Contact } from '@/types';
import {
  buildRecipientsCsv,
  computeCohortCounts,
  csvCell,
  diagnoseBroadcastFailures,
  matchesCohort,
  parseBroadcastErrorCode,
  suggestCohortTagName,
} from './detail-helpers';

function makeRecipient(
  overrides: Partial<BroadcastRecipient> & { consent_status?: Contact['consent_status'] },
): BroadcastRecipient {
  const { consent_status, ...rest } = overrides;
  return {
    id: rest.id ?? 'rec-1',
    broadcast_id: 'bc-1',
    contact_id: rest.contact_id ?? 'c-1',
    status: rest.status ?? 'sent',
    created_at: '2026-10-01T10:00:00Z',
    contact: rest.contact ?? {
      id: rest.contact_id ?? 'c-1',
      user_id: 'u-1',
      account_id: 'acc-1',
      phone: '+919876543210',
      name: 'Priya Sharma',
      consent_status: consent_status ?? 'opted_in',
      created_at: '2026-09-01T00:00:00Z',
      updated_at: '2026-09-01T00:00:00Z',
    },
    ...rest,
  } as BroadcastRecipient;
}

describe('detail-helpers', () => {
  describe('matchesCohort & computeCohortCounts', () => {
    it('keeps actionable cohorts mutually exclusive', () => {
      const rows = [
        makeRecipient({ id: '1', status: 'read' }),
        makeRecipient({ id: '2', status: 'read', consent_status: 'opted_out' }),
        makeRecipient({ id: '3', status: 'delivered' }),
        makeRecipient({ id: '4', status: 'replied' }),
        makeRecipient({ id: '5', status: 'failed' }),
        makeRecipient({ id: '6', status: 'pending' }),
        makeRecipient({ id: '7', status: 'sent' }),
      ];

      expect(matchesCohort(rows[0], 'read')).toBe(true);
      expect(matchesCohort(rows[2], 'delivered_unread')).toBe(true);
      expect(matchesCohort(rows[3], 'read')).toBe(false);

      const counts = computeCohortCounts(rows);
      expect(counts.read).toEqual({ total: 2, eligible: 1, optedOut: 1 });
      expect(counts.delivered_unread).toEqual({ total: 1, eligible: 1, optedOut: 0 });
      expect(counts.replied).toEqual({ total: 1, eligible: 1, optedOut: 0 });
      expect(counts.failed).toEqual({ total: 1, eligible: 1, optedOut: 0 });
      expect(counts.pending).toEqual({ total: 1, eligible: 1, optedOut: 0 });
    });
  });

  describe('suggestCohortTagName', () => {
    it('slugifies broadcast name and appends cohort suffix within 48 chars', () => {
      expect(suggestCohortTagName('Diwali OPD Recall 2026!', 'read')).toBe(
        'diwali-opd-recall-2026-read',
      );
      const long = suggestCohortTagName('A'.repeat(80), 'delivered_unread');
      expect(long.length).toBeLessThanOrEqual(48);
      expect(long.endsWith('-unread')).toBe(true);
    });

    it('falls back to campaign prefix when name has no alphanumerics', () => {
      expect(suggestCohortTagName('!!!', 'failed')).toBe('campaign-failed');
    });
  });

  describe('csvCell & buildRecipientsCsv', () => {
    it('neutralizes formula injection characters and escapes quotes', () => {
      expect(csvCell('=CMD("calc")')).toBe('"\'=CMD(""calc"")"');
      expect(csvCell('+919876543210')).toBe('"\'+919876543210"');
      expect(csvCell('-100')).toBe('"\'-100"');
      expect(csvCell('@evil')).toBe('"\'@evil"');
      expect(csvCell('\tlead')).toBe('"\'\tlead"');
      expect(csvCell('Priya, "VIP"')).toBe('"Priya, ""VIP"""');
    });

    it('formats header and rows cleanly', () => {
      const csv = buildRecipientsCsv(
        ['Contact', 'Phone', 'Status', 'Sent', 'Delivered', 'Read', 'Error'],
        [
          makeRecipient({
            status: 'failed',
            error_message: '[131026] Undeliverable',
          }),
        ],
      );
      const lines = csv.split('\n');
      expect(lines).toHaveLength(2);
      expect(lines[1]).toContain('"\'+919876543210"');
      expect(lines[1]).toContain('"[131026] Undeliverable"');
    });
  });

  describe('parseBroadcastErrorCode & diagnoseBroadcastFailures', () => {
    it('extracts bracketed and labeled Meta error codes', () => {
      expect(parseBroadcastErrorCode('[131026] Message undeliverable')).toBe(131026);
      expect(parseBroadcastErrorCode('Meta error code 131049 happened')).toBe(131049);
      expect(parseBroadcastErrorCode('No phone number')).toBeNull();
    });

    it('groups failed recipients into plain-English buckets sorted by count', () => {
      const rows = [
        makeRecipient({ status: 'failed', error_message: '[131026] Message undeliverable' }),
        makeRecipient({ status: 'failed', error_message: '[131026] Not on WhatsApp' }),
        makeRecipient({ status: 'failed', error_message: '[131049] Healthy ecosystem engagement' }),
        makeRecipient({ status: 'failed', error_message: '[131050] User opted out' }),
        makeRecipient({ status: 'read', error_message: '[131026] ignored because read' }),
      ];

      const groups = diagnoseBroadcastFailures(rows);
      expect(groups).toHaveLength(3);
      expect(groups[0]).toMatchObject({
        key: 'undeliverable',
        count: 2,
        retryable: false,
      });
      expect(groups.find((g) => g.key === 'frequency_cap')).toMatchObject({
        count: 1,
        retryable: true,
      });
      expect(groups.find((g) => g.key === 'opted_out')).toMatchObject({
        count: 1,
        retryable: false,
      });
    });
  });
});
