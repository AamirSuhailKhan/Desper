import {
  generateAvailableSlots,
  toMinutes,
  type ProviderScheduleInput,
} from './slots';

export interface DailyReportAppointmentRow {
  provider_id: string;
  slot_start: string;
  status: string;
}

export interface DailyReportProviderRow {
  id: string;
  name: string;
  slot_duration_minutes: number;
  working_days: number[];
  day_start_time: string;
  day_end_time: string;
  break_start_time: string | null;
  break_end_time: string | null;
  is_active: boolean;
}

export interface HourlyBucket {
  hour: number;
  label: string;
  count: number;
}

export interface ClinicDailyReport {
  dateStr: string;
  clinicName: string;
  timezone: string;
  bookedCount: number;
  cancelledCount: number;
  upcomingCount: number;
  availableSlotsCount: number;
  waitlistWaitingCount: number;
  hourlyBreakdown: HourlyBucket[];
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function getLocalHour(iso: string, timeZone: string): number {
  const hrStr = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    hour12: false,
  }).format(new Date(iso));
  const hr = Number(hrStr);
  return hr === 24 ? 0 : hr;
}

export function getLocalDateStr(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function formatHourLabel(hour24: number): string {
  if (hour24 === 0) return '12 AM';
  if (hour24 === 12) return '12 PM';
  return hour24 > 12 ? `${hour24 - 12} PM` : `${hour24} AM`;
}

const ACTIVE_SET = new Set(['pending', 'confirmed', 'rescheduled']);

export function computeClinicDailyReport(input: {
  clinicName: string;
  timezone: string;
  dateStr: string;
  now?: Date;
  appointments: readonly DailyReportAppointmentRow[];
  providers: readonly DailyReportProviderRow[];
  waitlistWaitingCount: number;
}): ClinicDailyReport {
  const now = input.now ?? new Date();
  const activeProviders = input.providers.filter((p) => p.is_active);

  const todaysRows = input.appointments.filter(
    (a) => getLocalDateStr(new Date(a.slot_start), input.timezone) === input.dateStr,
  );

  let bookedCount = 0;
  let cancelledCount = 0;
  let upcomingCount = 0;
  const bookedByProvider = new Map<string, string[]>();
  const hourCounts = new Map<number, number>();

  for (const row of todaysRows) {
    const status = row.status.toLowerCase();
    if (status === 'cancelled') {
      cancelledCount += 1;
      continue;
    }
    if (status === 'no_show') continue;

    bookedCount += 1;
    const hr = getLocalHour(row.slot_start, input.timezone);
    hourCounts.set(hr, (hourCounts.get(hr) ?? 0) + 1);

    if (ACTIVE_SET.has(status)) {
      const list = bookedByProvider.get(row.provider_id) ?? [];
      list.push(row.slot_start);
      bookedByProvider.set(row.provider_id, list);
      if (new Date(row.slot_start).getTime() >= now.getTime()) {
        upcomingCount += 1;
      }
    }
  }

  let minHour = 9;
  let maxHour = 17;
  let availableSlotsCount = 0;

  if (activeProviders.length > 0) {
    minHour = Math.min(...activeProviders.map((p) => Math.floor(toMinutes(p.day_start_time) / 60)));
    maxHour = Math.max(
      ...activeProviders.map((p) => Math.max(minHour + 1, Math.ceil(toMinutes(p.day_end_time) / 60))),
    );
  }

  for (const p of activeProviders) {
    const schedule: ProviderScheduleInput = {
      slotDurationMinutes: p.slot_duration_minutes,
      workingDays: p.working_days,
      dayStartTime: p.day_start_time,
      dayEndTime: p.day_end_time,
      breakStartTime: p.break_start_time,
      breakEndTime: p.break_end_time,
    };
    const open = generateAvailableSlots({
      dateStr: input.dateStr,
      timeZone: input.timezone,
      provider: schedule,
      bookedStartsIso: bookedByProvider.get(p.id) ?? [],
      now,
      minLeadMinutes: 0,
    });
    availableSlotsCount += open.length;
  }

  const hourlyBreakdown: HourlyBucket[] = [];
  for (let hr = minHour; hr < maxHour; hr += 1) {
    hourlyBreakdown.push({
      hour: hr,
      label: formatHourLabel(hr),
      count: hourCounts.get(hr) ?? 0,
    });
  }

  return {
    dateStr: input.dateStr,
    clinicName: input.clinicName,
    timezone: input.timezone,
    bookedCount,
    cancelledCount,
    upcomingCount,
    availableSlotsCount,
    waitlistWaitingCount: Math.max(0, input.waitlistWaitingCount),
    hourlyBreakdown,
  };
}

export function renderDailyReportWhatsAppText(report: ClinicDailyReport): string {
  const hourly = report.hourlyBreakdown
    .filter((b) => b.count > 0)
    .map((b) => `${b.label}: ${b.count}`)
    .join(' · ');

  return [
    `Daily Summary — ${report.clinicName} (${report.dateStr})`,
    `• Booked: ${report.bookedCount}`,
    `• Upcoming: ${report.upcomingCount}`,
    `• Open slots left: ${report.availableSlotsCount}`,
    `• Cancelled: ${report.cancelledCount}`,
    `• Waitlist waiting: ${report.waitlistWaitingCount}`,
    hourly ? `By hour: ${hourly}` : 'By hour: No appointments booked yet today.',
  ].join('\n');
}

export function renderDailyReportEmailHtml(report: ClinicDailyReport): string {
  const safeName = escapeHtml(report.clinicName);
  const maxCount = Math.max(1, ...report.hourlyBreakdown.map((h) => h.count));
  const bars = report.hourlyBreakdown
    .map((h) => {
      const pct = Math.round((h.count / maxCount) * 100);
      return `<tr>
        <td style="padding:4px 8px;font-size:12px;color:#4E535B;white-space:nowrap;">${escapeHtml(h.label)}</td>
        <td style="padding:4px 8px;width:100%;">
          <div style="background:#F4F5F7;border-radius:4px;height:12px;overflow:hidden;">
            <div style="background:#FFD426;height:12px;width:${pct}%;"></div>
          </div>
        </td>
        <td style="padding:4px 8px;font-size:12px;font-weight:600;color:#17181A;text-align:right;">${h.count}</td>
      </tr>`;
    })
    .join('');

  return `<div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;color:#17181A;padding:24px;border:1px solid #DDE0E4;border-radius:12px;">
    <p style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#62666D;margin:0 0 6px;">Desper Daily Clinic Report</p>
    <h1 style="font-size:20px;margin:0 0 16px;">${safeName} — ${escapeHtml(report.dateStr)}</h1>
    <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
      <tr>
        <td style="padding:10px;background:#F4F5F7;border-radius:8px;text-align:center;">
          <div style="font-size:22px;font-weight:700;">${report.bookedCount}</div>
          <div style="font-size:11px;color:#62666D;">Booked</div>
        </td>
        <td style="width:8px;"></td>
        <td style="padding:10px;background:#F4F5F7;border-radius:8px;text-align:center;">
          <div style="font-size:22px;font-weight:700;">${report.upcomingCount}</div>
          <div style="font-size:11px;color:#62666D;">Upcoming</div>
        </td>
        <td style="width:8px;"></td>
        <td style="padding:10px;background:#FFF4C2;border-radius:8px;text-align:center;">
          <div style="font-size:22px;font-weight:700;">${report.availableSlotsCount}</div>
          <div style="font-size:11px;color:#62666D;">Open Slots</div>
        </td>
        <td style="width:8px;"></td>
        <td style="padding:10px;background:#F4F5F7;border-radius:8px;text-align:center;">
          <div style="font-size:22px;font-weight:700;">${report.cancelledCount}</div>
          <div style="font-size:11px;color:#62666D;">Cancelled</div>
        </td>
      </tr>
    </table>
    <p style="font-size:12px;color:#62666D;margin:0 0 8px;"><strong>Waitlist waiting:</strong> ${report.waitlistWaitingCount}</p>
    <h2 style="font-size:13px;margin:16px 0 8px;">Appointments by Hour</h2>
    <table style="width:100%;border-collapse:collapse;">${bars}</table>
  </div>`;
}
