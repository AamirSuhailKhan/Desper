import { NextResponse } from 'next/server';
import {
  computeClinicDailyReport,
  getLocalDateStr,
  type DailyReportAppointmentRow,
  type DailyReportProviderRow,
} from '@/lib/appointments/daily-report';
import { getCurrentAccount, toErrorResponse } from '@/lib/auth/account';

/**
 * GET /api/appointments/daily-report?date=YYYY-MM-DD
 * Live preview of the Clinic Owner Daily Report inside `/appointments`.
 */
export async function GET(request: Request) {
  try {
    const ctx = await getCurrentAccount();
    const dateParam = new URL(request.url).searchParams.get('date');

    const { data: settings } = await ctx.supabase
      .from('appointment_settings')
      .select('clinic_name, timezone')
      .eq('account_id', ctx.accountId)
      .maybeSingle();

    const tz = settings?.timezone || 'Asia/Kolkata';
    const now = new Date();
    const dateStr =
      dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)
        ? dateParam
        : getLocalDateStr(now, tz);

    const windowStart = new Date(Date.parse(`${dateStr}T00:00:00Z`) - 24 * 60 * 60_000).toISOString();
    const windowEnd = new Date(Date.parse(`${dateStr}T00:00:00Z`) + 48 * 60 * 60_000).toISOString();

    const [providersRes, apptsRes, waitlistRes] = await Promise.all([
      ctx.supabase
        .from('appointment_providers')
        .select(
          'id, name, slot_duration_minutes, working_days, day_start_time, day_end_time, break_start_time, break_end_time, is_active',
        )
        .eq('account_id', ctx.accountId),
      ctx.supabase
        .from('appointments')
        .select('provider_id, slot_start, status')
        .eq('account_id', ctx.accountId)
        .gte('slot_start', windowStart)
        .lte('slot_start', windowEnd),
      ctx.supabase
        .from('appointment_waitlist')
        .select('id', { count: 'exact', head: true })
        .eq('account_id', ctx.accountId)
        .eq('status', 'waiting'),
    ]);

    const report = computeClinicDailyReport({
      clinicName: settings?.clinic_name || ctx.account?.name || 'My Clinic',
      timezone: tz,
      dateStr,
      now,
      providers: (providersRes.data ?? []) as DailyReportProviderRow[],
      appointments: (apptsRes.data ?? []) as DailyReportAppointmentRow[],
      waitlistWaitingCount: waitlistRes.error ? 0 : (waitlistRes.count ?? 0),
    });

    return NextResponse.json({ report });
  } catch (err) {
    return toErrorResponse(err);
  }
}
