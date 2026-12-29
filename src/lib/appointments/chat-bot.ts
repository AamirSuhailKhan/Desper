import { getLocalDateStr } from './daily-report';

export type ClinicChatStep =
  | 'idle'
  | 'ask_name'
  | 'ask_reason_date'
  | 'choose_provider'
  | 'choose_slot'
  | 'reschedule_slot';

export type ClinicChatIntent =
  | { type: 'waitlist_yes' }
  | { type: 'select_provider'; providerId: string }
  | { type: 'select_slot'; slotStartIso: string }
  | { type: 'select_reschedule_slot'; slotStartIso: string }
  | { type: 'action_confirm'; appointmentId: string }
  | { type: 'action_reschedule'; appointmentId: string }
  | { type: 'action_cancel'; appointmentId: string }
  | { type: 'start_booking' }
  | { type: 'start_reschedule' }
  | { type: 'start_cancel' }
  | { type: 'text'; text: string };

const WAITLIST_YES_RE = /^(yes|y|yeah|yup|book|book it|confirm|ok|okay)[.!]?$/i;
const BOOK_INTENT_RE =
  /\b(book|appointment|doctor|slot|opd|consultation|visit|timing|timings|available)\b/i;
const RESCHEDULE_INTENT_RE =
  /\b(reschedule|change time|change slot|change my appointment|move appointment|postpone)\b/i;
const CANCEL_INTENT_RE = /\b(cancel appointment|cancel my appointment|cancel slot|cancel booking)\b/i;

export function classifyClinicMessage(
  text: string,
  interactiveReplyId: string | null | undefined,
  hasActiveWaitlistOffer: boolean,
): ClinicChatIntent {
  const replyId = (interactiveReplyId ?? '').trim();
  if (replyId.startsWith('apt_prov:')) {
    return { type: 'select_provider', providerId: replyId.slice('apt_prov:'.length) };
  }
  if (replyId.startsWith('apt_slot:')) {
    return { type: 'select_slot', slotStartIso: replyId.slice('apt_slot:'.length) };
  }
  if (replyId.startsWith('apt_resched:')) {
    return {
      type: 'select_reschedule_slot',
      slotStartIso: replyId.slice('apt_resched:'.length),
    };
  }
  if (replyId.startsWith('apt_act:confirm:')) {
    return { type: 'action_confirm', appointmentId: replyId.slice('apt_act:confirm:'.length) };
  }
  if (replyId.startsWith('apt_act:reschedule:')) {
    return {
      type: 'action_reschedule',
      appointmentId: replyId.slice('apt_act:reschedule:'.length),
    };
  }
  if (replyId.startsWith('apt_act:cancel:')) {
    return { type: 'action_cancel', appointmentId: replyId.slice('apt_act:cancel:'.length) };
  }

  const clean = text.trim();
  if (hasActiveWaitlistOffer && WAITLIST_YES_RE.test(clean)) {
    return { type: 'waitlist_yes' };
  }
  if (CANCEL_INTENT_RE.test(clean)) {
    return { type: 'start_cancel' };
  }
  if (RESCHEDULE_INTENT_RE.test(clean)) {
    return { type: 'start_reschedule' };
  }
  if (BOOK_INTENT_RE.test(clean)) {
    return { type: 'start_booking' };
  }
  return { type: 'text', text: clean };
}

const MONTHS: Record<string, number> = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11,
};

/**
 * Extracts a YYYY-MM-DD date + cleaned reason string from natural patient text
 * such as "Fever since 2 days, tomorrow" or "Dental checkup 21 Oct".
 */
export function parseReasonAndDate(
  raw: string,
  timeZone: string,
  now: Date = new Date(),
): { reason: string; dateStr: string } {
  const clean = raw.trim();
  const lower = clean.toLowerCase();
  const todayStr = getLocalDateStr(now, timeZone);
  const [ty, tm, td] = todayStr.split('-').map(Number);

  const addDays = (offset: number): string => {
    const dt = new Date(Date.UTC(ty, tm - 1, td + offset));
    return dt.toISOString().slice(0, 10);
  };

  let dateStr: string | null = null;

  if (/\bday after tomorrow\b/.test(lower)) {
    dateStr = addDays(2);
  } else if (/\btomorrow\b|\bkal\b/.test(lower)) {
    dateStr = addDays(1);
  } else if (/\btoday\b|\baaj\b/.test(lower)) {
    dateStr = todayStr;
  } else {
    const iso = clean.match(/\b(\d{4}-\d{2}-\d{2})\b/);
    if (iso) {
      dateStr = iso[1];
    } else {
      const dm = lower.match(/\b(\d{1,2})\s+(jan|january|feb|february|mar|march|apr|april|may|jun|june|jul|july|aug|august|sep|sept|september|oct|october|nov|november|dec|december)\b/);
      if (dm) {
        const day = Number(dm[1]);
        const month = MONTHS[dm[2]];
        if (day >= 1 && day <= 31 && month !== undefined) {
          let year = ty;
          const candidate = new Date(Date.UTC(year, month, day));
          if (candidate.toISOString().slice(0, 10) < todayStr) year += 1;
          const resolved = new Date(Date.UTC(year, month, day));
          if (resolved.getUTCMonth() === month && resolved.getUTCDate() === day) {
            dateStr = resolved.toISOString().slice(0, 10);
          }
        }
      }
    }
  }

  const reason = clean
    .replace(/\b(day after tomorrow|tomorrow|today|kal|aaj)\b/gi, '')
    .replace(/\b\d{4}-\d{2}-\d{2}\b/g, '')
    .replace(/[,;.\s]+$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, 240);

  return {
    reason: reason || 'General consultation',
    dateStr: dateStr ?? todayStr,
  };
}
