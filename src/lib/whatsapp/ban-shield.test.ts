import { describe, expect, it } from 'vitest';
import { evaluateBanShield } from './ban-shield';

const NOW = Date.parse('2026-12-28T12:00:00Z');
const H = 60 * 60 * 1000;

describe('evaluateBanShield', () => {
  it('scores a healthy GREEN, low-volume, non-overlapping send as safe', () => {
    const report = evaluateBanShield({
      quality: 'GREEN',
      limit: { kind: 'tier', perDay: 1000 },
      estimatedReach: 120,
      templateCategory: 'Utility',
      templateBody: 'Hi {{1}}, your appointment is confirmed for {{2}}.',
      audience: { type: 'tags', tagIds: ['tag-a'] },
      recentBroadcasts: [],
      optedOutExcludedCount: 4,
      nowMs: NOW,
    });

    expect(report.level).toBe('safe');
    expect(report.score).toBe(100);
    expect(report.requiresAck).toBe(false);
    expect(report.checks.find((c) => c.id === 'opt_out_shield')?.detail).toContain(
      '4 opted-out contacts',
    );
  });

  it('flags RED quality as high_risk and requires explicit acknowledgement', () => {
    const report = evaluateBanShield({
      quality: 'RED',
      limit: { kind: 'tier', perDay: 1000 },
      estimatedReach: 100,
      templateCategory: 'Marketing',
      templateBody: 'Hello',
      audience: { type: 'tags', tagIds: ['tag-a'] },
      recentBroadcasts: [],
      optedOutExcludedCount: 0,
      nowMs: NOW,
    });

    expect(report.level).toBe('high_risk');
    expect(report.requiresAck).toBe(true);
    expect(report.score).toBeLessThanOrEqual(45);
    expect(report.checks.find((c) => c.id === 'number_quality')?.status).toBe('risk');
  });

  it('detects 24h daily tier overrun including previous broadcasts', () => {
    const report = evaluateBanShield({
      quality: 'GREEN',
      limit: { kind: 'tier', perDay: 1000 },
      estimatedReach: 300,
      templateCategory: 'Marketing',
      templateBody: 'Hello',
      audience: { type: 'tags', tagIds: ['tag-b'] },
      recentBroadcasts: [
        {
          name: 'Morning Send',
          status: 'completed',
          total_recipients: 800,
          created_at: new Date(NOW - 4 * H).toISOString(),
          audience_filter: { type: 'tags', tagIds: ['tag-a'] },
        },
        {
          name: 'Draft Ignored',
          status: 'draft',
          total_recipients: 900,
          created_at: new Date(NOW - 1 * H).toISOString(),
          audience_filter: { type: 'all' },
        },
      ],
      optedOutExcludedCount: 0,
      nowMs: NOW,
    });

    expect(report.sentLast24h).toBe(800);
    expect(report.level).toBe('high_risk');
    expect(report.requiresAck).toBe(true);
    expect(report.checks.find((c) => c.id === 'daily_limit')?.status).toBe('risk');
  });

  it('detects 48h audience fatigue on overlapping tags or all broadcasts', () => {
    const report = evaluateBanShield({
      quality: 'GREEN',
      limit: { kind: 'tier', perDay: 10000 },
      estimatedReach: 150,
      templateCategory: 'Marketing',
      templateBody: 'Check back in',
      audience: { type: 'tags', tagIds: ['tag-vip', 'tag-cold'] },
      recentBroadcasts: [
        {
          name: 'Yesterday VIP',
          status: 'completed',
          total_recipients: 100,
          created_at: new Date(NOW - 30 * H).toISOString(),
          audience_filter: { type: 'tags', tagIds: ['tag-vip'] },
        },
      ],
      optedOutExcludedCount: 1,
      nowMs: NOW,
    });

    expect(report.overlappingBroadcastName).toBe('Yesterday VIP');
    expect(report.checks.find((c) => c.id === 'audience_fatigue')?.status).toBe('warn');
    expect(report.score).toBe(80);
  });

  it('ignores broadcasts older than 48h for fatigue checks', () => {
    const report = evaluateBanShield({
      quality: 'GREEN',
      limit: { kind: 'tier', perDay: 10000 },
      estimatedReach: 100,
      templateCategory: 'Marketing',
      templateBody: 'Update',
      audience: { type: 'all' },
      recentBroadcasts: [
        {
          name: 'Last Week Blast',
          status: 'completed',
          total_recipients: 500,
          created_at: new Date(NOW - 72 * H).toISOString(),
          audience_filter: { type: 'all' },
        },
      ],
      optedOutExcludedCount: 0,
      nowMs: NOW,
    });

    expect(report.overlappingBroadcastName).toBeNull();
    expect(report.sentLast24h).toBe(0);
    expect(report.score).toBe(100);
  });

  it('warns strongly on large CSV uploads and flags promo wording in Utility templates', () => {
    const report = evaluateBanShield({
      quality: 'GREEN',
      limit: { kind: 'unlimited' },
      estimatedReach: 400,
      templateCategory: 'Utility',
      templateBody: 'Huge discount offer — buy now before it ends!',
      audience: { type: 'csv' },
      recentBroadcasts: [],
      optedOutExcludedCount: 0,
      nowMs: NOW,
    });

    expect(report.level).toBe('high_risk');
    expect(report.checks.find((c) => c.id === 'cold_csv')?.status).toBe('risk');
    expect(report.checks.find((c) => c.id === 'utility_reclassification')?.status).toBe('warn');
  });
});
