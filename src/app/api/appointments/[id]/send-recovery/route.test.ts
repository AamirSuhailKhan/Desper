import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UnauthorizedError } from '@/lib/auth/account';
import { __resetRateLimitForTests } from '@/lib/rate-limit';

const mockRequireRole = vi.fn();
const mockSendNotice = vi.fn();
const mockAdmin = vi.fn();

vi.mock('@/lib/auth/account', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/auth/account')>();
  return { ...actual, requireRole: (...args: unknown[]) => mockRequireRole(...args) };
});
vi.mock('@/lib/appointments/messaging', () => ({
  sendAppointmentWhatsAppNotice: (...args: unknown[]) => mockSendNotice(...args),
}));
vi.mock('@/lib/commercial/admin-client', () => ({
  supabaseAdmin: () => mockAdmin(),
}));

import { POST } from './route';

const APT_ID = '11111111-1111-4111-8111-111111111111';

function buildAdminMock(apt: Record<string, unknown> | null) {
  return {
    from: (table: string) => ({
      select: () => ({
        eq: () => ({
          eq: () => ({ maybeSingle: async () => ({ data: table === 'appointments' ? apt : null, error: null }) }),
          maybeSingle: async () => ({
            data: table === 'appointment_settings' ? { clinic_name: 'SmileCare', public_slug: 'smilecare', timezone: 'Asia/Kolkata' } : null,
            error: null,
          }),
        }),
      }),
    }),
  };
}

describe('POST /api/appointments/[id]/send-recovery', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    __resetRateLimitForTests();
  });

  it('returns 401 when unauthenticated', async () => {
    mockRequireRole.mockRejectedValueOnce(new UnauthorizedError());
    const res = await POST(new Request('http://localhost/api/appointments/x/send-recovery', { method: 'POST' }), {
      params: Promise.resolve({ id: APT_ID }),
    });
    expect(res.status).toBe(401);
  });

  it('rejects non-recoverable active appointments with 400', async () => {
    mockRequireRole.mockResolvedValueOnce({ accountId: 'acc-1', userId: 'u-1', role: 'agent' });
    mockAdmin.mockReturnValueOnce(
      buildAdminMock({
        id: APT_ID,
        status: 'confirmed',
        patient_name: 'Priya',
        patient_phone: '919876543210',
        slot_start: '2026-12-28T10:00:00Z',
        booking_code: 'BK1',
      }),
    );
    const res = await POST(new Request('http://localhost/api/appointments/x/send-recovery', { method: 'POST' }), {
      params: Promise.resolve({ id: APT_ID }),
    });
    expect(res.status).toBe(400);
    expect(mockSendNotice).not.toHaveBeenCalled();
  });

  it('sends a recovery nudge for no_show slots with public booking link', async () => {
    mockRequireRole.mockResolvedValueOnce({ accountId: 'acc-1', userId: 'u-1', role: 'agent' });
    mockAdmin.mockReturnValueOnce(
      buildAdminMock({
        id: APT_ID,
        contact_id: 'c-1',
        status: 'no_show',
        patient_name: 'Priya',
        patient_phone: '919876543210',
        slot_start: '2026-12-28T10:00:00Z',
        booking_code: 'BK1',
        appointment_providers: { name: 'Dr. Verma' },
      }),
    );
    mockSendNotice.mockResolvedValueOnce({ sent: true });

    const res = await POST(
      new Request('https://desper.in/api/appointments/x/send-recovery', {
        method: 'POST',
        headers: { origin: 'https://desper.in' },
      }),
      { params: Promise.resolve({ id: APT_ID }) },
    );
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data).toEqual({ ok: true, sent: true, skippedReason: null });
    expect(mockSendNotice).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: 'recovery',
        bookingUrl: expect.stringContaining('/book/smilecare'),
      }),
    );
  });
});
