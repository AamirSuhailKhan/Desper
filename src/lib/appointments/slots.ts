import crypto from "node:crypto";
import { z } from "zod";
import { parseInternationalPhone } from "@/lib/whatsapp/phone-utils";

export const APPOINTMENT_STATUSES = [
  "pending",
  "confirmed",
  "rescheduled",
  "completed",
  "cancelled",
  "no_show",
] as const;

export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export const ACTIVE_APPOINTMENT_STATUSES: readonly AppointmentStatus[] = [
  "pending",
  "confirmed",
  "rescheduled",
];

export const ALLOWED_SLOT_DURATIONS = [10, 15, 20, 30, 45, 60] as const;

export const DEFAULT_EMERGENCY_DISCLAIMER =
  "For medical emergencies, call emergency services immediately — do not wait for WhatsApp confirmation.";

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SLUG_RE = /^[a-z0-9][a-z0-9-]{2,48}[a-z0-9]$/;

export const AppointmentSettingsSchema = z.object({
  publicSlug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(SLUG_RE, "Use 4-50 lowercase letters, numbers, or hyphens"),
  clinicName: z.string().trim().min(2).max(120),
  timezone: z
    .string()
    .trim()
    .min(3)
    .max(64)
    .refine(isValidTimeZone, "Invalid IANA timezone"),
  bookingEnabled: z.boolean().default(true),
  reminderHoursBefore: z.number().int().min(1).max(72).default(24),
  confirmationTemplateName: z.string().trim().max(128).nullable().optional(),
  reminderTemplateName: z.string().trim().max(128).nullable().optional(),
  templateLanguage: z.string().trim().min(2).max(12).default("en"),
  disclaimer: z.string().trim().max(320).default(DEFAULT_EMERGENCY_DISCLAIMER),
  whatsappBookingEnabled: z.boolean().default(true),
  dailyReportEnabled: z.boolean().default(true),
  dailyReportHour: z.number().int().min(0).max(23).default(8),
  dailyReportEmail: z.string().trim().email().max(200).nullable().optional().or(z.literal("")),
  dailyReportWhatsappPhone: z.string().trim().max(24).nullable().optional().or(z.literal("")),
});

export const ProviderSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    department: z.string().trim().min(2).max(80).default("General OPD"),
    slotDurationMinutes: z
      .number()
      .int()
      .refine(
        (v) => (ALLOWED_SLOT_DURATIONS as readonly number[]).includes(v),
        "Slot duration must be 10, 15, 20, 30, 45, or 60 minutes",
      )
      .default(30),
    feeInr: z.number().finite().min(0).max(100000).nullable().optional(),
    workingDays: z
      .array(z.number().int().min(0).max(6))
      .min(1, "Select at least one working day")
      .max(7),
    dayStartTime: z.string().regex(TIME_RE, "Use HH:MM format"),
    dayEndTime: z.string().regex(TIME_RE, "Use HH:MM format"),
    breakStartTime: z.string().regex(TIME_RE, "Use HH:MM format").nullable().optional(),
    breakEndTime: z.string().regex(TIME_RE, "Use HH:MM format").nullable().optional(),
    isActive: z.boolean().default(true),
  })
  .superRefine((val, ctx) => {
    if (toMinutes(val.dayEndTime) <= toMinutes(val.dayStartTime)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["dayEndTime"],
        message: "End time must be after start time",
      });
    }
    const hasStart = Boolean(val.breakStartTime);
    const hasEnd = Boolean(val.breakEndTime);
    if (hasStart !== hasEnd) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["breakEndTime"],
        message: "Provide both break start and end times",
      });
    } else if (
      val.breakStartTime &&
      val.breakEndTime &&
      toMinutes(val.breakEndTime) <= toMinutes(val.breakStartTime)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["breakEndTime"],
        message: "Break end must be after break start",
      });
    }
  });

export const CreateAppointmentSchema = z.object({
  providerId: z.string().uuid(),
  patientName: z.string().trim().min(2).max(120),
  patientPhone: z.string().trim().min(8).max(24),
  slotStart: z.string().datetime({ offset: true }),
  reason: z.string().trim().max(300).nullable().optional(),
  notes: z.string().trim().max(500).nullable().optional(),
  sendConfirmation: z.boolean().default(true),
});

export const UpdateAppointmentSchema = z.object({
  status: z.enum(APPOINTMENT_STATUSES).optional(),
  slotStart: z.string().datetime({ offset: true }).optional(),
  providerId: z.string().uuid().optional(),
  reason: z.string().trim().max(300).nullable().optional(),
  notes: z.string().trim().max(500).nullable().optional(),
});

export const PublicBookSchema = z.object({
  providerId: z.string().uuid(),
  patientName: z.string().trim().min(2).max(120),
  patientPhone: z.string().trim().min(8).max(24),
  slotStart: z.string().datetime({ offset: true }),
  reason: z.string().trim().max(300).nullable().optional(),
  consentAccepted: z.literal(true, {
    message: "Please confirm consent to receive appointment updates on WhatsApp.",
  }),
});

export interface ProviderScheduleInput {
  slotDurationMinutes: number;
  workingDays: readonly number[];
  dayStartTime: string;
  dayEndTime: string;
  breakStartTime?: string | null;
  breakEndTime?: string | null;
}

export interface GeneratedSlot {
  startIso: string;
  endIso: string;
  label: string;
}

export function isValidTimeZone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function isValidDateStr(dateStr: string): boolean {
  if (!DATE_RE.test(dateStr)) return false;
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function normalizeBookingPhone(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  // Convenience for Indian local 10-digit mobile numbers typed without +91
  const digits = trimmed.replace(/\D/g, "");
  const candidate =
    !trimmed.startsWith("+") && digits.length === 10 && /^[6-9]/.test(digits)
      ? `+91${digits}`
      : trimmed;
  return parseInternationalPhone(candidate);
}

export function sanitizeClinicSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
}

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateBookingCode(): string {
  const bytes = crypto.randomBytes(6);
  let out = "";
  for (let i = 0; i < 6; i++) {
    out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return `APT-${out}`;
}

export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/**
 * Returns the UTC timestamp corresponding to a wall-clock YYYY-MM-DD HH:MM
 * inside the given IANA timezone (DST-safe via Intl.DateTimeFormat offset probing).
 */
export function zonedWallTimeToUtc(
  dateStr: string,
  minutesFromMidnight: number,
  timeZone: string,
): Date {
  const [year, month, day] = dateStr.split("-").map(Number);
  const hour = Math.floor(minutesFromMidnight / 60);
  const minute = minutesFromMidnight % 60;
  const guessUtcMs = Date.UTC(year, month - 1, day, hour, minute, 0, 0);

  const offsetMs = getTimeZoneOffsetMs(new Date(guessUtcMs), timeZone);
  const firstPass = new Date(guessUtcMs - offsetMs);
  // Second pass handles DST transitions cleanly
  const refinedOffsetMs = getTimeZoneOffsetMs(firstPass, timeZone);
  return new Date(guessUtcMs - refinedOffsetMs);
}

function getTimeZoneOffsetMs(date: Date, timeZone: string): number {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const parts = Object.fromEntries(dtf.formatToParts(date).map((p) => [p.type, p.value]));
  const hr = parts.hour === "24" ? 0 : Number(parts.hour);
  const asUtcMs = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    hr,
    Number(parts.minute),
    Number(parts.second),
    0,
  );
  return asUtcMs - date.getTime();
}

export function getWeekdayInZone(dateStr: string, timeZone: string): number {
  const noonUtc = zonedWallTimeToUtc(dateStr, 12 * 60, timeZone);
  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
  }).format(noonUtc);
  const map: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  return map[weekday] ?? 0;
}

export function formatSlotLabel(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export function formatAppointmentDateTime(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

/**
 * Generates available consultation slots for one doctor on `dateStr` inside `timeZone`.
 * Excludes non-working days, break overlaps, past slots (+ lead time), and active booked slots.
 */
export function generateAvailableSlots(params: {
  dateStr: string;
  timeZone: string;
  provider: ProviderScheduleInput;
  bookedStartsIso: readonly string[];
  now?: Date;
  minLeadMinutes?: number;
}): GeneratedSlot[] {
  const {
    dateStr,
    timeZone,
    provider,
    bookedStartsIso,
    now = new Date(),
    minLeadMinutes = 15,
  } = params;

  if (!isValidDateStr(dateStr) || !isValidTimeZone(timeZone)) return [];

  const weekday = getWeekdayInZone(dateStr, timeZone);
  if (!provider.workingDays.includes(weekday)) return [];

  const startMin = toMinutes(provider.dayStartTime);
  const endMin = toMinutes(provider.dayEndTime);
  const dur = provider.slotDurationMinutes;
  const breakStart = provider.breakStartTime ? toMinutes(provider.breakStartTime) : null;
  const breakEnd = provider.breakEndTime ? toMinutes(provider.breakEndTime) : null;

  const bookedEpochSet = new Set(
    bookedStartsIso.map((iso) => Math.floor(new Date(iso).getTime() / 60_000)),
  );
  const minEpochMs = now.getTime() + minLeadMinutes * 60_000;

  const slots: GeneratedSlot[] = [];
  for (let m = startMin; m + dur <= endMin; m += dur) {
    const slotEndMin = m + dur;
    // Skip any slot overlapping the lunch/break window
    if (breakStart !== null && breakEnd !== null && m < breakEnd && slotEndMin > breakStart) {
      continue;
    }

    const startDate = zonedWallTimeToUtc(dateStr, m, timeZone);
    if (startDate.getTime() < minEpochMs) continue;
    if (bookedEpochSet.has(Math.floor(startDate.getTime() / 60_000))) continue;

    const endDate = new Date(startDate.getTime() + dur * 60_000);
    slots.push({
      startIso: startDate.toISOString(),
      endIso: endDate.toISOString(),
      label: formatSlotLabel(startDate, timeZone),
    });
  }
  return slots;
}
