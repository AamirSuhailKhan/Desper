"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Check, Copy, Printer } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { BENCHMARK_VERIFIED_DATE, OCT2026_INDIA_META_RATES } from "@/lib/commercial/competitor-benchmarks";
import { calculateTco } from "@/lib/commercial/tco-calculator";
import { formatInr } from "@/lib/commercial/plans";
import { cn } from "@/lib/utils";

function readNum(params: URLSearchParams | null, key: string, fallback: number, min: number, max: number) {
  const rawStr = params?.get(key);
  if (rawStr === null || rawStr === undefined || rawStr.trim() === "") return fallback;
  const raw = Number(rawStr);
  if (!Number.isFinite(raw)) return fallback;
  return Math.min(max, Math.max(min, Math.round(raw)));
}

export function TcoCalculator({ compact = false }: { compact?: boolean }) {
  const params = useSearchParams();
  const [seats, setSeats] = useState(() => readNum(params, "seats", 5, 1, 25));
  const [wabas, setWabas] = useState(() => readNum(params, "wabas", 1, 1, 10));
  const [mkt, setMkt] = useState(() => readNum(params, "mkt", 5000, 0, 100000));
  const [util, setUtil] = useState(() => readNum(params, "util", 10000, 0, 100000));
  const [svc, setSvc] = useState(() => readNum(params, "svc", 3000, 0, 50000));
  const [chatbot, setChatbot] = useState(() => params?.get("bot") !== "0");
  const [cycle, setCycle] = useState<"monthly" | "annual">("monthly");
  const [copied, setCopied] = useState(false);

  const result = useMemo(
    () =>
      calculateTco({
        seats,
        wabas,
        marketingMsgs: mkt,
        utilityMsgs: util,
        serviceReplies: svc,
        chatbot,
        billingCycle: cycle,
      }),
    [seats, wabas, mkt, util, svc, chatbot, cycle],
  );

  const bestSavings = Math.max(
    ...result.competitors.map((c) => c.annualSavingsVsVendorInr),
    0,
  );

  function handleCopyShareUrl() {
    if (typeof window === "undefined") return;
    const qs = new URLSearchParams({
      seats: String(seats),
      wabas: String(wabas),
      mkt: String(mkt),
      util: String(util),
      svc: String(svc),
      bot: chatbot ? "1" : "0",
    });
    const url = `${window.location.origin}/calculator?${qs.toString()}`;
    void navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      toast.success("Shareable quote URL copied!");
      window.setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="space-y-8">
      <div className={cn("grid gap-6", compact ? "lg:grid-cols-[0.86fr_1.34fr]" : "lg:grid-cols-[0.95fr_1.25fr]")}>
        {/* Inputs */}
        <div className="min-w-0 space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-6 print:border-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-foreground">
              Your monthly WhatsApp volume
            </h2>
            <div className="inline-flex rounded-lg border border-border p-0.5 text-xs">
              {(["monthly", "annual"] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setCycle(opt)}
                  className={cn(
                    "rounded-md px-2.5 py-1 font-medium",
                    cycle === opt ? "bg-primary text-primary-foreground" : "text-text-secondary",
                  )}
                >
                  {opt === "annual" ? "Annual (-20%)" : "Monthly"}
                </button>
              ))}
            </div>
          </div>

          <SliderRow
            label="Team seats"
            value={seats}
            min={1}
            max={25}
            step={1}
            unit={seats === 1 ? "seat" : "seats"}
            onChange={setSeats}
          />
          <SliderRow
            label="WhatsApp numbers (WABAs)"
            value={wabas}
            min={1}
            max={10}
            step={1}
            unit={wabas === 1 ? "number" : "numbers"}
            onChange={setWabas}
          />
          <SliderRow label="Monthly Marketing templates" value={mkt} min={0} max={100000} step={500} unit="msgs" onChange={setMkt} />
          <SliderRow label="Monthly Utility templates" value={util} min={0} max={100000} step={500} unit="msgs" onChange={setUtil} />
          <SliderRow
            label={`Monthly Service replies (${(wabas * OCT2026_INDIA_META_RATES.freeServicePerNumber).toLocaleString("en-IN")} free/mo)`}
            value={svc}
            min={0}
            max={50000}
            step={500}
            unit="replies"
            onChange={setSvc}
          />

          <label className="flex items-center gap-2.5 text-xs font-medium text-foreground cursor-pointer">
            <input
              type="checkbox"
              checked={chatbot}
              onChange={(e) => setChatbot(e.target.checked)}
              className="size-4 accent-[var(--primary)]"
            />
            <span>Include Flow / Chatbot Automation (adds ₹2,500/mo on AiSensy)</span>
          </label>
        </div>

        {/* Summary Highlight + Breakdown */}
        <div className="min-w-0 space-y-4">
          <div className="rounded-2xl border border-primary/35 bg-primary-soft/35 p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="default">Recommended: {result.zest.name}</Badge>
              <span className="font-mono text-xs text-text-secondary tabular-nums">
                Billable svc replies: {result.billableServiceReplies.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <p className="text-xs text-text-secondary">Estimated Desper all-in (incl. 18% GST)</p>
                <p className="font-display text-3xl font-semibold text-foreground tabular-nums">
                  {formatInr(result.zest.monthlyTotalInr)}
                  <span className="text-sm font-normal text-text-secondary">/mo</span>
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs font-semibold text-status-good">Max annual savings vs BSPs</p>
                <p className="font-display text-2xl font-semibold text-status-good tabular-nums">
                  Save {formatInr(bestSavings)}/yr
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2 print:hidden">
              <Link
                href={`/signup?plan=${result.recommendedPlan.id}`}
                className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}
              >
                <span>Start 14-day free trial ({result.recommendedPlan.name})</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
              <Button variant="outline" size="sm" onClick={handleCopyShareUrl} className="gap-1.5">
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                <span>Copy shareable URL</span>
              </Button>
              <Button variant="outline" size="sm" onClick={() => window.print()} className="gap-1.5">
                <Printer className="size-3.5" />
                <span>Print Quote</span>
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
            <table className="w-full min-w-[460px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-surface-muted/60 text-text-tertiary">
                  <th className="px-3 py-3 font-semibold">Platform</th>
                  <th className="px-2.5 py-3 text-right font-semibold">Software</th>
                  <th className="px-2.5 py-3 text-right font-semibold">Msgs+Fee</th>
                  <th className="px-2.5 py-3 text-right font-semibold">Total/mo*</th>
                  <th className="px-3 py-3 text-right font-semibold">Saved/yr</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border tabular-nums">
                <tr className="bg-[#FFF5CC]/65 font-semibold text-[#17181A]">
                  <td className="px-3 py-3">{result.zest.name} (0%)</td>
                  <td className="px-2.5 py-3 text-right">{formatInr(result.zest.platformFeeInr)}</td>
                  <td className="px-2.5 py-3 text-right">{formatInr(result.zest.messagingCostInr)}</td>
                  <td className="px-2.5 py-3 text-right">{formatInr(result.zest.monthlyTotalInr)}</td>
                  <td className="px-3 py-3 text-right font-bold text-[#17181A]">Baseline</td>
                </tr>
                {result.competitors.map((comp) => (
                  <tr key={comp.slug} className="text-text-secondary">
                    <td className="px-3 py-3 font-medium text-foreground">
                      <Link href={`/compare/${comp.slug}`} className="underline decoration-border hover:text-foreground">
                        {comp.name}
                      </Link>
                    </td>
                    <td className="px-2.5 py-3 text-right">{formatInr(comp.platformFeeInr)}</td>
                    <td className="px-2.5 py-3 text-right">
                      {formatInr(comp.messagingCostInr + comp.flatFeeInr)}
                    </td>
                    <td className="px-2.5 py-3 text-right font-medium text-foreground">
                      {formatInr(comp.monthlyTotalInr)}
                    </td>
                    <td
                      className={cn(
                        "px-3 py-3 text-right font-semibold whitespace-nowrap",
                        comp.annualSavingsVsVendorInr >= 0 ? "text-[#15803D]" : "text-danger",
                      )}
                    >
                      {comp.annualSavingsVsVendorInr >= 0 ? "+" : ""}
                      {formatInr(comp.annualSavingsVsVendorInr)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] leading-relaxed text-text-tertiary">
            *Includes estimated 18% GST. Uses verified Oct 1, 2026 India Meta rates (₹0.8631 Mkt /
            ₹0.115 Util &amp; Svc &gt;1K free per number). WATI India quarterly plans verified Dec
            27, 2026; other vendor rates verified {BENCHMARK_VERIFIED_DATE}. Confirm current vendor
            pricing before purchasing.
          </p>
        </div>
      </div>
    </div>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs font-medium">
        <span className="min-w-0 text-foreground">{label}</span>
        <span className="shrink-0 font-mono font-bold whitespace-nowrap text-[#17181A] tabular-nums">
          {value.toLocaleString("en-IN")} {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[var(--primary)]"
      />
    </div>
  );
}
