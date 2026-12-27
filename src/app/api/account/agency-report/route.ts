import { NextResponse } from 'next/server'
import { requireRole, toErrorResponse } from '@/lib/auth/account'
import { supabaseAdmin } from '@/lib/commercial/admin-client'

function csvEscape(v: unknown): string {
  const s = v === null || v === undefined ? '' : String(v)
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s
  return `"${safe.replaceAll('"', '""')}"`
}

/**
 * GET /api/account/agency-report (admin+)
 *
 * Tenant-scoped 30-day summary CSV for agencies and sales managers sharing
 * performance snapshots (zero fabricated figures, formula-injection safe).
 */
export async function GET() {
  try {
    const ctx = await requireRole('admin')
    const admin = supabaseAdmin()
    const since = new Date(Date.now() - 30 * 24 * 60 * 60_000).toISOString()
    const nowLabel = new Date().toISOString().slice(0, 10)

    const [contactsRes, optedOutRes, convOpenRes, convTotalRes, dealsRes, appointmentsRes] =
      await Promise.all([
        admin
          .from('contacts')
          .select('id', { count: 'exact', head: true })
          .eq('account_id', ctx.accountId)
          .gte('created_at', since),
        admin
          .from('contacts')
          .select('id', { count: 'exact', head: true })
          .eq('account_id', ctx.accountId)
          .eq('consent_status', 'opted_out'),
        admin
          .from('conversations')
          .select('id', { count: 'exact', head: true })
          .eq('account_id', ctx.accountId)
          .eq('status', 'open'),
        admin
          .from('conversations')
          .select('id', { count: 'exact', head: true })
          .eq('account_id', ctx.accountId)
          .gte('created_at', since),
        admin
          .from('deals')
          .select('id, value, status')
          .eq('account_id', ctx.accountId)
          .gte('created_at', since),
        admin
          .from('appointments')
          .select('id', { count: 'exact', head: true })
          .eq('account_id', ctx.accountId)
          .gte('created_at', since),
      ])

    const deals = dealsRes.data ?? []
    const wonDeals = deals.filter((d) => String(d.status).toLowerCase() === 'won')
    const wonValue = wonDeals.reduce((sum, d) => sum + (Number(d.value) || 0), 0)

    const rows: [string, string | number][] = [
      ['Report Date', nowLabel],
      ['Period', 'Last 30 days'],
      ['New Contacts Added', contactsRes.count ?? 0],
      ['Contacts Opted Out (STOP)', optedOutRes.count ?? 0],
      ['Conversations Created (30d)', convTotalRes.count ?? 0],
      ['Currently Open Conversations', convOpenRes.count ?? 0],
      ['Deals Created (30d)', deals.length],
      ['Deals Won (30d)', wonDeals.length],
      ['Won Deal Value (INR)', Math.round(wonValue)],
      ['Appointments Booked (30d)', appointmentsRes.error ? 'N/A (migration 084 pending)' : (appointmentsRes.count ?? 0)],
    ]

    const csv = [
      ['Metric', 'Value'].map(csvEscape).join(','),
      ...rows.map((r) => r.map(csvEscape).join(',')),
    ].join('\n')

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="desper-30d-report-${nowLabel}.csv"`,
        'Cache-Control': 'no-store',
      },
    })
  } catch (err) {
    return toErrorResponse(err)
  }
}
