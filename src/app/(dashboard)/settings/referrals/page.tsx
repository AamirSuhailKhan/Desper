"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Copy, Download, Loader2, UsersRound } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatInrFromPaise } from "@/lib/commercial/plans";

interface ReferralDashboardData {
  code: string | null;
  commissionPct: number;
  referredCount: number;
  pendingPaise: number;
  paidPaise: number;
  commissions: Array<{
    id: string;
    invoice_amount_paise: number;
    commission_paise: number;
    status: string;
    created_at: string;
  }>;
}

export default function ReferralsPage() {
  const [data, setData] = useState<ReferralDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/referrals", { cache: "no-store" });
      if (res.ok) {
        setData(await res.json());
      }
    } catch {
      // Fail softly when migration 075 isn't pushed yet.
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const fallbackSiteUrl = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://desper.in").replace(/\/+$/, "");
  const refUrl =
    typeof window !== "undefined" && data?.code
      ? `${window.location.origin}/?ref=${encodeURIComponent(data.code)}`
      : data?.code
        ? `${fallbackSiteUrl}/?ref=${encodeURIComponent(data.code)}`
        : "";

  function handleCopy() {
    if (!refUrl) return;
    void navigator.clipboard.writeText(refUrl).then(() => {
      setCopied(true);
      toast.success("Partner referral link copied!");
      window.setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <Badge variant="default">Agency Partner Program · 20% Recurring</Badge>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
            Referrals &amp; Recurring Commissions
          </h1>
          <p className="text-sm text-text-secondary">
            Earn 20% recurring commission on every paid invoice from workspaces referred via your
            unique link. Self-referrals are automatically blocked.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href="/api/analytics/attribution?days=30&format=csv"
            download
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-surface px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-surface-muted"
          >
            <Download className="size-3.5" aria-hidden="true" />
            <span>CTWA Attribution (CSV)</span>
          </a>
          <a
            href="/api/account/agency-report"
            download
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-surface px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-surface-muted"
          >
            <Download className="size-3.5" aria-hidden="true" />
            <span>Download 30-day report (CSV)</span>
          </a>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-text-secondary">
          <Loader2 className="size-4 animate-spin" />
          <span>Loading referral ledger…</span>
        </div>
      ) : (
        <>
          <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
            <p className="text-xs font-semibold tracking-wider text-text-tertiary uppercase">
              Your Unique Referral Link
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <code className="flex-1 truncate rounded-lg bg-surface-muted px-3 py-2 text-xs text-foreground">
                {refUrl || "Available once referral tables are migrated"}
              </code>
              <Button size="sm" onClick={handleCopy} disabled={!refUrl} className="gap-1.5">
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                <span>Copy Link</span>
              </Button>
              {data?.code && (
                <a
                  href={`/calculator?ref=${encodeURIComponent(data.code)}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:bg-surface-muted"
                >
                  Open Bill Leak Audit
                </a>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-surface p-4">
              <p className="text-xs text-text-secondary">Referred Workspaces</p>
              <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-foreground">
                {data?.referredCount ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4">
              <p className="text-xs text-text-secondary">Pending Commission</p>
              <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-primary">
                {formatInrFromPaise(data?.pendingPaise ?? 0)}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4">
              <p className="text-xs text-text-secondary">Paid Out</p>
              <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-status-good">
                {formatInrFromPaise(data?.paidPaise ?? 0)}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
            <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <UsersRound className="size-4 text-primary" aria-hidden="true" />
              <span>Commission Ledger</span>
            </p>
            {!data?.commissions.length ? (
              <p className="text-xs text-text-secondary">
                No commissions credited yet. Share your link or send clients a print quote from{" "}
                <code>/calculator</code>.
              </p>
            ) : (
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border text-text-tertiary">
                    <th className="py-2 text-left">Date</th>
                    <th className="py-2 text-right">Invoice</th>
                    <th className="py-2 text-right">Your 20%</th>
                    <th className="py-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border tabular-nums">
                  {data.commissions.map((c) => (
                    <tr key={c.id}>
                      <td className="py-2">{c.created_at.slice(0, 10)}</td>
                      <td className="py-2 text-right">{formatInrFromPaise(c.invoice_amount_paise)}</td>
                      <td className="py-2 text-right font-semibold text-foreground">
                        {formatInrFromPaise(c.commission_paise)}
                      </td>
                      <td className="py-2 text-right capitalize">{c.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}
