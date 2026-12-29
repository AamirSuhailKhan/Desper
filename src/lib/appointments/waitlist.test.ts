import { describe, expect, it } from 'vitest';
import {
  buildWaitlistOfferMessage,
  waitlistMatchesFreedSlot,
} from './waitlist';

describe('appointments/waitlist', () => {
  it('matches waiting entries by doctor and local date', () => {
    const slotIso = '2026-12-30T12:00:00Z'; // 5:30 PM IST on 2026-12-30
    expect(
      waitlistMatchesFreedSlot(
        { id: '1', provider_id: 'doc-1', preferred_date: '2026-12-30', status: 'waiting' },
        'doc-1',
        slotIso,
        'Asia/Kolkata',
      ),
    ).toBe(true);
    expect(
      waitlistMatchesFreedSlot(
        { id: '2', provider_id: null, preferred_date: null, status: 'waiting' },
        'doc-1',
        slotIso,
        'Asia/Kolkata',
      ),
    ).toBe(true);
    expect(
      waitlistMatchesFreedSlot(
        { id: '3', provider_id: 'doc-2', preferred_date: '2026-12-30', status: 'waiting' },
        'doc-1',
        slotIso,
        'Asia/Kolkata',
      ),
    ).toBe(false);
    expect(
      waitlistMatchesFreedSlot(
        { id: '4', provider_id: 'doc-1', preferred_date: '2026-12-31', status: 'waiting' },
        'doc-1',
        slotIso,
        'Asia/Kolkata',
      ),
    ).toBe(false);
    expect(
      waitlistMatchesFreedSlot(
        { id: '5', provider_id: 'doc-1', preferred_date: null, status: 'offered' },
        'doc-1',
        slotIso,
        'Asia/Kolkata',
      ),
    ).toBe(false);
  });

  it('builds a clear first-come-first-served YES offer message', () => {
    const msg = buildWaitlistOfferMessage({
      clinicName: 'Sunrise Clinic',
      providerName: 'Dr. Anita Sharma',
      slotStartIso: '2026-12-30T12:00:00Z',
      timezone: 'Asia/Kolkata',
    });
    expect(msg).toContain('Sunrise Clinic');
    expect(msg).toContain('Dr. Anita Sharma');
    expect(msg).toContain('Reply YES');
    expect(msg).toContain('STOP');
  });
});
