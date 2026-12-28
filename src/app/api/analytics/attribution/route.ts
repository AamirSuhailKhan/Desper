import { NextResponse } from 'next/server';

import {
  buildAttributionCsv,
  buildAttributionReport,
  type AttributionAppointment,
  type AttributionContact,
  type AttributionDeal,
} from '@/lib/analytics/attribution';
import { requireRole, toErrorResponse } from '@/lib/auth/account';
import {
  checkRateLimit,
  RATE_LIMITS,
  rateLimitResponse,
} from '@/lib/rate-limit';
import { fetchAllPages } from '@/lib/supabase/paged-query';

const VALID_DAYS = new Set([7, 30, 90, 0]);

/**
 * GET /api/analytics/attribution?days=30&format=json|csv
 *
 * Strictly RLS-scoped CTWA Ad → Appointments → Closed Revenue attribution.
 * Uses `ctx.supabase` (zero service-role bypass) and never mixes currencies.
 */
export async function GET(request: Request) {
  try {
    const ctx = await requireRole('viewer');
    const url = new URL(request.url);
    const format = url.searchParams.get('format') === 'csv' ? 'csv' : 'json';
    const rawDays = Number(url.searchParams.get('days') ?? '30');
    const days = VALID_DAYS.has(rawDays) ? rawDays : 30;

    const limit = checkRateLimit(
      `attribution:${format}:${ctx.accountId}:${ctx.userId}`,
      format === 'csv' ? RATE_LIMITS.export : RATE_LIMITS.billingStatus,
    );
    if (!limit.success) return rateLimitResponse(limit);

    const [contacts, deals] = await Promise.all([
      fetchAllPages<AttributionContact>((from, to) =>
        ctx.supabase
          .from('contacts')
          .select('id, referral_source, referral_received_at, created_at')
          .eq('account_id', ctx.accountId)
          .order('id', { ascending: true })
          .range(from, to),
      ),
      fetchAllPages<AttributionDeal>((from, to) =>
        ctx.supabase
          .from('deals')
          .select('id, contact_id, value, currency, status, created_at')
          .eq('account_id', ctx.accountId)
          .order('id', { ascending: true })
          .range(from, to),
      ),
    ]);

    let appointments: AttributionAppointment[] = [];
    let appointmentsAvailable = true;
    try {
      appointments = await fetchAllPages<AttributionAppointment>((from, to) =>
        ctx.supabase
          .from('appointments')
          .select('id, contact_id, status, created_at')
          .eq('account_id', ctx.accountId)
          .order('id', { ascending: true })
          .range(from, to),
      );
    } catch {
      appointmentsAvailable = false;
    }

    const report = buildAttributionReport({
      contacts,
      deals,
      appointments,
      appointmentsAvailable,
      days,
    });

    if (format === 'csv') {
      const dateLabel = new Date().toISOString().slice(0, 10);
      const periodLabel = days === 0 ? 'all' : `${days}d`;
      return new NextResponse(buildAttributionCsv(report), {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="desper-ctwa-attribution-${periodLabel}-${dateLabel}.csv"`,
          'Cache-Control': 'no-store',
        },
      });
    }

    return NextResponse.json(report, {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}
