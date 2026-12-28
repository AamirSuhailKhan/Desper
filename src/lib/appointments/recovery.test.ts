import { describe, expect, it } from 'vitest';
import {
  buildRescheduleWhatsAppUrl,
  computeShowUpStats,
} from './recovery';

describe('appointments/recovery', () => {
  it('computes honest show-up rate and fee exposure without fabricating values', () => {
    const empty = computeShowUpStats(
      [{ status: 'confirmed', provider_id: 'p1' }],
      [{ id: 'p1', fee_inr: 500 }],
    );
    expect(empty.showUpRatePct).toBeNull();
    expect(empty.activeCount).toBe(1);
    expect(empty.atRiskFeeInr).toBe(0);

    const mixed = computeShowUpStats(
      [
        { status: 'completed', provider_id: 'p1' },
        { status: 'completed', provider_id: 'p1' },
        { status: 'completed', provider_id: 'p2' },
        { status: 'no_show', provider_id: 'p1' },
        { status: 'cancelled', provider_id: 'p1' },
        { status: 'confirmed', provider_id: 'p2' },
      ],
      [
        { id: 'p1', fee_inr: 800 },
        { id: 'p2', fee_inr: null },
      ],
    );

    expect(mixed.showUpRatePct).toBe(75);
    expect(mixed.completedCount).toBe(3);
    expect(mixed.noShowCount).toBe(1);
    expect(mixed.cancelledCount).toBe(1);
    expect(mixed.activeCount).toBe(1);
    expect(mixed.atRiskFeeInr).toBe(800);
    expect(mixed.completedFeeInr).toBe(1600);
  });

  it('builds a clean digits-only wa.me reschedule link', () => {
    const url = buildRescheduleWhatsAppUrl({
      patientName: 'Priya',
      patientPhone: '+91 98765-43210',
      clinicName: 'SmileCare Dental',
      providerName: 'Dr. Verma',
      slotLabel: 'Mon, 29 Dec, 11:00 AM',
      bookingUrl: 'https://desper.in/book/smilecare',
    });
    expect(url.startsWith('https://wa.me/919876543210?text=')).toBe(true);
    expect(decodeURIComponent(url)).toContain('https://desper.in/book/smilecare');
  });
});
