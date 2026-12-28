import { describe, expect, it } from 'vitest';
import {
  buildAttributionCsv,
  buildAttributionReport,
  formatCurrencyMap,
} from './attribution';

const NOW = Date.parse('2026-12-28T12:00:00Z');
const D = 24 * 60 * 60 * 1000;

describe('buildAttributionReport', () => {
  it('links CTWA leads, appointments, and multi-currency deals without mixing currencies', () => {
    const report = buildAttributionReport({
      nowMs: NOW,
      days: 30,
      contacts: [
        {
          id: 'c1',
          referral_source: {
            source_type: 'ad',
            source_id: 'ad-101',
            headline: '3BHK Whitefield Launch',
            source_url: 'https://fb.me/example',
          },
          referral_received_at: new Date(NOW - 10 * D).toISOString(),
          created_at: new Date(NOW - 20 * D).toISOString(),
        },
        {
          id: 'c2',
          referral_source: {
            source_type: 'ad',
            source_id: 'ad-101',
            headline: '3BHK Whitefield Launch',
          },
          referral_received_at: new Date(NOW - 5 * D).toISOString(),
          created_at: new Date(NOW - 5 * D).toISOString(),
        },
        {
          id: 'c3',
          referral_source: null,
          referral_received_at: null,
          created_at: new Date(NOW - 3 * D).toISOString(),
        },
        {
          id: 'c-old',
          referral_source: { source_id: 'ad-old', headline: 'Old Campaign' },
          referral_received_at: new Date(NOW - 60 * D).toISOString(),
          created_at: new Date(NOW - 60 * D).toISOString(),
        },
      ],
      deals: [
        { id: 'd1', contact_id: 'c1', value: 250000, currency: 'INR', status: 'won', created_at: new Date(NOW - 1 * D).toISOString() },
        { id: 'd2', contact_id: 'c2', value: 1500, currency: 'USD', status: 'won', created_at: new Date(NOW - 1 * D).toISOString() },
        { id: 'd3', contact_id: 'c3', value: 80000, currency: 'INR', status: 'active', created_at: new Date(NOW - 1 * D).toISOString() },
        { id: 'd-old', contact_id: 'c-old', value: 999999, currency: 'INR', status: 'won', created_at: new Date(NOW - 1 * D).toISOString() },
      ],
      appointments: [
        { id: 'a1', contact_id: 'c1', status: 'completed', created_at: new Date(NOW - 8 * D).toISOString() },
        { id: 'a2', contact_id: 'c2', status: 'cancelled', created_at: new Date(NOW - 4 * D).toISOString() },
        { id: 'a3', contact_id: 'c2', status: 'no_show', created_at: new Date(NOW - 2 * D).toISOString() },
      ],
    });

    expect(report.totals.leads).toBe(3);
    expect(report.totals.adLeads).toBe(2);
    expect(report.totals.organicLeads).toBe(1);
    expect(report.totals.bookedAppointments).toBe(2);
    expect(report.totals.completedAppointments).toBe(1);
    expect(report.totals.noShows).toBe(1);
    expect(report.totals.wonDeals).toBe(2);
    expect(report.totals.wonValueByCurrency).toEqual({ INR: 250000, USD: 1500 });
    expect(report.totals.pipelineValueByCurrency).toEqual({ INR: 80000 });

    expect(report.sources).toHaveLength(2);
    expect(report.sources[0]).toMatchObject({
      key: 'ctwa:ad-101',
      label: '3BHK Whitefield Launch',
      sourceType: 'ad',
      leads: 2,
      bookedAppointments: 2,
      wonDeals: 2,
      leadToBookingPct: 100,
      leadToWonPct: 100,
    });
    expect(report.sources[1]).toMatchObject({
      key: 'organic',
      label: 'Direct / Organic',
      sourceType: 'organic',
      leads: 1,
      openDeals: 1,
    });
  });

  it('includes older leads when days=0 (all time)', () => {
    const report = buildAttributionReport({
      nowMs: NOW,
      days: 0,
      contacts: [
        {
          id: 'c-old',
          referral_source: { headline: 'Summer Ad' },
          referral_received_at: new Date(NOW - 200 * D).toISOString(),
          created_at: new Date(NOW - 200 * D).toISOString(),
        },
      ],
      deals: [],
      appointments: [],
    });
    expect(report.totals.leads).toBe(1);
    expect(report.sources[0].label).toBe('Summer Ad');
  });

  it('formats separate currency totals cleanly and neutralizes CSV formulas', () => {
    expect(formatCurrencyMap({ USD: 1500, INR: 250000 })).toBe('₹2,50,000 + $1,500');
    expect(formatCurrencyMap({})).toBe('—');

    const report = buildAttributionReport({
      nowMs: NOW,
      days: 30,
      contacts: [
        {
          id: 'c1',
          referral_source: { headline: '=SUM(1+1) Promo' },
          referral_received_at: new Date(NOW - 1 * D).toISOString(),
          created_at: new Date(NOW - 1 * D).toISOString(),
        },
      ],
      deals: [],
      appointments: [],
    });
    const csv = buildAttributionCsv(report);
    expect(csv).toContain('"\'=SUM(1+1) Promo"');
  });
});
