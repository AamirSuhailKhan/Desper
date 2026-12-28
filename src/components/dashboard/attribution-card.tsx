'use client';

import { useEffect, useState } from 'react';
import { Download, Loader2, Megaphone } from 'lucide-react';
import {
  formatCurrencyMap,
  type AttributionReport,
} from '@/lib/analytics/attribution';
import { cn } from '@/lib/utils';

const PERIODS = [
  { days: 7, label: '7d' },
  { days: 30, label: '30d' },
  { days: 90, label: '90d' },
  { days: 0, label: 'All' },
] as const;

export function AttributionCard() {
  const [days, setDays] = useState<number>(30);
  const [report, setReport] = useState<AttributionReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/analytics/attribution?days=${days}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((data: AttributionReport) => {
        if (cancelled) return;
        setReport(data);
        setError(false);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [days]);

  function selectPeriod(nextDays: number) {
    if (nextDays === days) return;
    setLoading(true);
    setDays(nextDays);
  }

  return (
    <section
      aria-label="Ad-to-Revenue Attribution"
      className="rounded-xl border border-border bg-card p-4 shadow-soft-1 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Megaphone className="size-4 text-primary" aria-hidden="true" />
            <span>Ad-to-Revenue Attribution</span>
          </h2>
          <p className="text-xs text-muted-foreground">
            Trace Click-to-WhatsApp ads through booked slots and won deals — ready to prove ROI to clients or leadership.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-border bg-muted/60 p-0.5 text-[11px]">
            {PERIODS.map((p) => (
              <button
                key={p.days}
                type="button"
                onClick={() => selectPeriod(p.days)}
                aria-pressed={days === p.days}
                className={cn(
                  'rounded-md px-2.5 py-1 font-medium transition-colors',
                  days === p.days
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {p.label}
              </button>
            ))}
          </div>

          <a
            href={`/api/analytics/attribution?days=${days}&format=csv`}
            download
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Download className="size-3.5" aria-hidden="true" />
            <span>Client Proof CSV</span>
          </a>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-4 text-xs text-muted-foreground">
          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          <span>Calculating campaign attribution…</span>
        </div>
      ) : error || !report ? (
        <p className="py-2 text-xs text-muted-foreground">
          Could not load attribution data right now. Try refreshing in a moment.
        </p>
      ) : report.totals.leads === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-muted/30 px-3 py-4 text-xs text-muted-foreground">
          No new leads in this window yet. As soon as customers message from a Click-to-WhatsApp ad or directly, Desper links their bookings and closed deals back to the exact source here.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <p className="text-[11px] text-muted-foreground">CTWA Ad Leads</p>
              <p className="mt-0.5 text-lg font-bold tabular-nums text-foreground">
                {report.totals.adLeads.toLocaleString()}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <p className="text-[11px] text-muted-foreground">Bookings</p>
              <p className="mt-0.5 text-lg font-bold tabular-nums text-foreground">
                {report.appointmentsAvailable
                  ? report.totals.bookedAppointments.toLocaleString()
                  : '—'}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <p className="text-[11px] text-muted-foreground">Won Deals</p>
              <p className="mt-0.5 text-lg font-bold tabular-nums text-foreground">
                {report.totals.wonDeals.toLocaleString()}
              </p>
            </div>
            <div className="rounded-lg border border-primary/30 bg-primary/5 p-3">
              <p className="text-[11px] text-muted-foreground">Won Revenue</p>
              <p className="mt-0.5 text-base font-bold tabular-nums text-foreground">
                {formatCurrencyMap(report.totals.wonValueByCurrency)}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="py-2 pr-3 font-medium">Source</th>
                  <th className="py-2 px-2 text-right font-medium">Leads</th>
                  <th className="py-2 px-2 text-right font-medium">Booked</th>
                  <th className="py-2 px-2 text-right font-medium">Won</th>
                  <th className="py-2 px-2 text-right font-medium">Won %</th>
                  <th className="py-2 pl-2 text-right font-medium">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border tabular-nums">
                {report.sources.slice(0, 6).map((source) => (
                  <tr key={source.key}>
                    <td className="py-2 pr-3">
                      <span className="font-medium text-foreground">
                        {source.label}
                      </span>
                      <span className="ml-2 rounded-full border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                        {source.sourceType === 'ad' ? 'CTWA Ad' : 'Organic'}
                      </span>
                    </td>
                    <td className="py-2 px-2 text-right text-foreground">{source.leads}</td>
                    <td className="py-2 px-2 text-right text-muted-foreground">
                      {report.appointmentsAvailable ? source.bookedAppointments : '—'}
                    </td>
                    <td className="py-2 px-2 text-right text-foreground">{source.wonDeals}</td>
                    <td className="py-2 px-2 text-right text-muted-foreground">
                      {source.leadToWonPct}%
                    </td>
                    <td className="py-2 pl-2 text-right font-semibold text-foreground">
                      {formatCurrencyMap(source.wonValueByCurrency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {report.sources.length > 6 && (
            <p className="text-[11px] text-muted-foreground">
              Showing top 6 of {report.sources.length} sources. Download Client Proof CSV for the full breakdown.
            </p>
          )}
        </>
      )}
    </section>
  );
}
