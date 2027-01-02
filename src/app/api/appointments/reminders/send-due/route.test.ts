import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  requireRole: vi.fn(),
  sendNotice: vi.fn(),
  capturedAccountFilter: '' as string,
  updatedAccountFilter: '' as string,
}))

vi.mock('@/lib/auth/account', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/auth/account')>()
  return { ...actual, requireRole: h.requireRole }
})

vi.mock('@/lib/appointments/messaging', () => ({
  sendAppointmentWhatsAppNotice: h.sendNotice,
}))

vi.mock('@/lib/commercial/admin-client', () => ({
  supabaseAdmin: () => ({
    from: (table: string) => {
      if (table === 'appointment_settings') {
        return {
          select: () => ({
            eq: () => ({
              maybeSingle: async () => ({
                data: {
                  clinic_name: 'City Clinic',
                  timezone: 'Asia/Kolkata',
                  reminder_hours_before: 24,
                  reminder_template_name: null,
                  template_language: 'en',
                },
              }),
            }),
          }),
        }
      }
      if (table === 'appointments') {
        return {
          select: () => ({
            eq: (_col: string, val: string) => {
              h.capturedAccountFilter = val
              return {
                in: () => ({
                  is: () => ({
                    gt: () => ({
                      lte: () => ({
                        order: () => ({
                          limit: async () => ({
                            data: [
                              {
                                id: 'apt-1',
                                contact_id: 'c-1',
                                patient_name: 'Suresh',
                                patient_phone: '919820000111',
                                slot_start: new Date(Date.now() + 3600_000).toISOString(),
                                booking_code: 'APT-1',
                                appointment_providers: { name: 'Dr. Asha' },
                              },
                            ],
                            error: null,
                          }),
                        }),
                      }),
                    }),
                  }),
                }),
              }
            },
          }),
          update: (patch?: { reminder_sent_at?: string | null }) => ({
            eq: () => ({
              eq: (_col: string, val: string) => {
                h.updatedAccountFilter = val
                return {
                  is: () => ({
                    select: () => ({
                      maybeSingle: async () => ({
                        data: patch?.reminder_sent_at ? { id: 'apt-1' } : null,
                      }),
                    }),
                  }),
                  eq: async () => ({ error: null }),
                }
              },
            }),
          }),
        }
      }
      return {}
    },
  }),
}))

import { POST } from './route'

describe('POST /api/appointments/reminders/send-due', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    h.capturedAccountFilter = ''
    h.updatedAccountFilter = ''
  })

  it('scopes reminder lookup and updates strictly to caller accountId', async () => {
    h.requireRole.mockResolvedValue({ accountId: 'clinic-A', userId: 'u-1' })
    h.sendNotice.mockResolvedValue({ sent: true })

    const res = await POST()
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.sent).toBe(1)
    expect(h.capturedAccountFilter).toBe('clinic-A')
    expect(h.updatedAccountFilter).toBe('clinic-A')
    expect(h.sendNotice).toHaveBeenCalledWith(expect.objectContaining({ accountId: 'clinic-A' }))
  })
})
