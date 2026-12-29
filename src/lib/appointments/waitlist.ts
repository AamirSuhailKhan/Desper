import { z } from 'zod';
import { formatAppointmentDateTime } from './slots';

export const WAITLIST_STATUSES = [
  'waiting',
  'offered',
  'booked',
  'slot_taken',
  'expired',
  'cancelled',
] as const;

export type WaitlistStatus = (typeof WAITLIST_STATUSES)[number];

export const CreateWaitlistSchema = z.object({
  providerId: z.string().uuid().nullable().optional(),
  patientName: z.string().trim().min(2).max(120),
  patientPhone: z.string().trim().min(8).max(24),
  preferredDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD')
    .nullable()
    .optional(),
  reason: z.string().trim().max(300).nullable().optional(),
});

export interface WaitlistCandidate {
  id: string;
  provider_id: string | null;
  preferred_date: string | null;
  status: string;
}

/**
 * Returns local YYYY-MM-DD date string for `iso` inside `timeZone`.
 */
export function localDateInZone(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(iso));
}

export function waitlistMatchesFreedSlot(
  entry: WaitlistCandidate,
  slotProviderId: string,
  slotStartIso: string,
  timeZone: string,
): boolean {
  if (entry.status !== 'waiting') return false;
  if (entry.provider_id && entry.provider_id !== slotProviderId) return false;
  if (entry.preferred_date) {
    const slotDate = localDateInZone(slotStartIso, timeZone);
    if (entry.preferred_date !== slotDate) return false;
  }
  return true;
}

export function buildWaitlistOfferMessage(input: {
  clinicName: string;
  providerName: string;
  slotStartIso: string;
  timezone: string;
}): string {
  const when = formatAppointmentDateTime(new Date(input.slotStartIso), input.timezone);
  return (
    `Good news from ${input.clinicName}! A slot just opened with ${input.providerName} on ${when}. ` +
    `Reply YES to book it right away (first come, first served). Reply STOP to opt out.`
  );
}
