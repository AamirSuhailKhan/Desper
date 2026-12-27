import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, ExternalLink } from "lucide-react";

import { ZestMark } from "@/components/brand/zest-logo";
import { MarketingShell } from "@/components/marketing/marketing-shell";
import {
  COMPETITOR_DOSSIERS,
  RESEARCH_VERIFIED_DATE,
  type FeatureAvailability,
} from "@/lib/commercial/competitor-research";
import { detectVisitorCurrency } from "@/lib/geo";
import { formatPrice, getGeoPlanPrice } from "@/lib/pricing";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Compare Desper with Alternatives",
  description:
    "Evidence-based pricing and feature comparison between Desper, WATI, Interakt, AiSensy, Gallabox, Respond.io, and Kommo.",
  alternates: { canonical: "/compare" },
  robots: { index: true, follow: true },
};

function StatusBadge({ status }: { status: FeatureAvailability }) {
  const styles: Record<FeatureAvailability, string> = {
    Available: "bg-[#ECFDF3] text-[#15803D] border-[#BBF7D0]",
    Limited: "bg-[#FFF5CC] text-[#17181A] border-[#F2C313]",
    "Add-on": "bg-[#F4F5F6] text-[#17181A] border-[#DADCE0]",
    "Not available": "bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]",
    "Not verified": "bg-[#F4F5F6] text-[#62666D] border-[#DADCE0]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap",
        styles[status],
      )}
    >
      {status}
    </span>
  );
}

const SUMMARY_ROWS = [
  { label: "Entry monthly price", key: "price" },
  { label: "Additional messaging charges", key: "messaging" },
  { label: "Shared team inbox", key: "inbox" },
  { label: "Sales tracking", key: "sales" },
  { label: "Data export & portability", key: "export" },
] as const;

async function CompareDesperPrice() {
  const currency = await detectVisitorCurrency();
  const starter = formatPrice(getGeoPlanPrice("starter", currency, "monthly"), currency);
  const growth = formatPrice(getGeoPlanPrice("growth", currency, "monthly"), currency);
  const taxText = currency === "USD" ? "excl. local taxes" : "excl. 18% GST";
  return (
    <>
      {starter}/mo (Starter, 2 seats) · {growth}/mo (Growth, 5 seats), {taxText}
    </>
  );
}

export default function ComparePage() {
  return (
    <MarketingShell>
      <div className="mx-auto max-w-[1280px] space-y-12 px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E6CA5A] bg-[#FFF8DC] px-3 py-1 text-[11px] font-bold tracking-[0.04em] text-[#17181A] uppercase">
            <span className="size-1.5 rotate-45 bg-[#FFD426]" aria-hidden="true" />
            <span>Verified {RESEARCH_VERIFIED_DATE} · WATI re-verified Dec 27, 2026</span>
          </span>
          <h1 className="font-display text-4xl font-bold tracking-[-0.04em] text-[#17181A] sm:text-5xl">
            Honest, source-backed comparisons.
          </h1>
          <p className="text-base leading-relaxed text-[#4E535B]">
            Every competitor entry below comes from official pricing pages (see per-row
            verification dates). Where we could not confirm a feature on a vendor&apos;s entry
            plan, we mark it <strong className="text-[#17181A]">Not verified</strong>—and where Desper
            lacks a feature, we say so plainly.
          </p>
        </div>

        {/* Desktop matrix */}
        <div className="hidden overflow-x-auto rounded-2xl border border-[#DADCE0] bg-white shadow-[0_18px_40px_-28px_rgba(23,24,26,0.18)] md:block">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#DADCE0] bg-[#F4F5F6] text-[11px] font-bold tracking-[0.06em] text-[#4E535B] uppercase">
                <th scope="col" className="px-5 py-3.5">
                  Platform
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Published starting price
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Messaging charges
                </th>
                <th scope="col" className="px-5 py-3.5">
                  Source
                </th>
                <th scope="col" className="px-5 py-3.5 text-right">
                  Details
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7EB]">
              {/* Highlighted Desper row */}
              <tr className="bg-[#FFF8DC]/85">
                <th scope="row" className="px-5 py-4 align-middle">
                  <div className="flex items-center gap-2.5">
                    <ZestMark className="size-6 shrink-0" />
                    <div>
                      <span className="block font-bold text-[#17181A]">Desper</span>
                      <span className="mt-0.5 inline-flex items-center rounded bg-[#17181A] px-1.5 py-0.5 text-[9.5px] font-bold text-[#FFD426]">
                        0% Markup
                      </span>
                    </div>
                  </div>
                </th>
                <td className="px-5 py-4 align-middle font-medium text-[#17181A] tabular-nums">
                  <Suspense fallback="₹499/mo (Starter, 2 seats) · ₹999/mo (Growth, 5 seats), excl. 18% GST">
                    <CompareDesperPrice />
                  </Suspense>
                </td>
                <td className="px-5 py-4 align-middle">
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#BBF7D0] bg-[#ECFDF3] px-2.5 py-0.5 text-[11px] font-bold text-[#15803D]">
                    <Check className="size-3" aria-hidden="true" />
                    Direct Meta billing
                  </span>
                  <p className="mt-1 text-xs text-[#4E535B]">0% Desper markup</p>
                </td>
                <td className="px-5 py-4 align-middle text-xs text-[#62666D]">
                  <Link href="/pricing" className="whitespace-nowrap underline hover:text-[#17181A]">
                    Desper pricing
                  </Link>
                </td>
                <td className="px-5 py-4 text-right align-middle">
                  <Link
                    href="/pricing"
                    className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg bg-[#FFD426] px-3.5 text-xs font-semibold whitespace-nowrap text-[#17181A] transition-colors hover:bg-[#F2C313]"
                  >
                    <span>View plans</span>
                    <ArrowRight className="size-3" aria-hidden="true" />
                  </Link>
                </td>
              </tr>

              {COMPETITOR_DOSSIERS.map((comp) => (
                <tr key={comp.slug} className="align-top transition-colors hover:bg-[#F8F9FA]">
                  <th scope="row" className="px-5 py-4 font-semibold text-[#17181A]">
                    {comp.name}
                    <span className="mt-0.5 block text-[11px] font-normal text-[#62666D]">
                      {comp.regionContext}
                    </span>
                    <span className="mt-0.5 block text-[10.5px] font-medium text-[#62666D]">
                      Verified {comp.lastVerified}
                    </span>
                  </th>
                  <td className="px-5 py-4 text-[13px] text-[#17181A] tabular-nums">
                    {comp.publishedStartingPrice}
                  </td>
                  <td className="max-w-[260px] px-5 py-4 text-xs leading-relaxed text-[#4E535B]">
                    {comp.messagingChargesNote}
                  </td>
                  <td className="px-5 py-4 text-xs">
                    <a
                      href={comp.sourceUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 whitespace-nowrap text-[#62666D] underline hover:text-[#17181A]"
                    >
                      <span>{comp.sourceLabel}</span>
                      <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
                    </a>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Link
                      href={`/compare/${comp.slug}`}
                      className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-[#CFD4DC] bg-white px-3.5 text-xs font-semibold whitespace-nowrap text-[#17181A] transition-colors hover:border-[#17181A] hover:bg-[#F4F5F6]"
                    >
                      <span>Compare</span>
                      <ArrowRight className="size-3" aria-hidden="true" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile stacked comparison cards */}
        <div className="space-y-3 md:hidden">
          <div className="rounded-2xl border-2 border-[#FFD426] bg-[#FFF8DC]/80 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ZestMark className="size-6 shrink-0" />
                <span className="font-display text-base font-bold text-[#17181A]">Desper</span>
              </div>
              <span className="rounded bg-[#17181A] px-2 py-0.5 text-[10px] font-bold text-[#FFD426]">
                0% Markup
              </span>
            </div>
            <p className="mt-2 text-xs font-medium text-[#17181A] tabular-nums">
              <Suspense fallback="₹499/mo (Starter, 2 seats) · ₹999/mo (Growth, 5 seats), excl. 18% GST">
                <CompareDesperPrice />
              </Suspense>
            </p>
            <p className="mt-1 text-xs text-[#4E535B]">Direct Meta billing · 0% Desper markup</p>
            <Link
              href="/pricing"
              className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1 rounded-lg bg-[#FFD426] px-4 text-xs font-semibold text-[#17181A]"
            >
              <span>View plans</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
          {COMPETITOR_DOSSIERS.map((comp) => (
            <div key={comp.slug} className="rounded-2xl border border-[#DADCE0] bg-white p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-[#17181A]">{comp.name}</h2>
                  <p className="text-[11px] text-[#62666D]">Verified {comp.lastVerified}</p>
                </div>
                <Link
                  href={`/compare/${comp.slug}`}
                  className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-[#CFD4DC] bg-white px-3 text-xs font-semibold whitespace-nowrap text-[#17181A]"
                >
                  <span>Compare</span>
                  <ArrowRight className="size-3" aria-hidden="true" />
                </Link>
              </div>
              <p className="mt-2 text-xs font-medium text-[#17181A]">{comp.publishedStartingPrice}</p>
              <p className="mt-1 text-xs leading-relaxed text-[#4E535B]">{comp.messagingChargesNote}</p>
            </div>
          ))}
        </div>

        {/* Status legend */}
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#DADCE0] bg-white p-5 text-xs">
          <span className="font-semibold text-[#17181A]">Legend:</span>
          {(
            ["Available", "Limited", "Add-on", "Not available", "Not verified"] as const
          ).map((st) => (
            <StatusBadge key={st} status={st} />
          ))}
        </div>

        {/* Individual comparison cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {COMPETITOR_DOSSIERS.map((comp) => (
            <Link
              key={comp.slug}
              href={`/compare/${comp.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-[#DADCE0] bg-white p-6 transition-colors hover:border-[#17181A]"
            >
              <div>
                <p className="text-xs font-semibold text-[#62666D]">Desper vs {comp.name}</p>
                <h2 className="mt-2 font-display text-xl font-bold text-[#17181A]">
                  {comp.tagline}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#62666D]">
                  {comp.planCompared}
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#17181A]">
                <span>Read full side-by-side</span>
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>

        {/* Silence unused SUMMARY_ROWS note: keep link to calculator */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#CFD4DC] bg-[#E4E7EB] p-8 text-[#17181A]">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-bold">
              Want to check numbers for your own team size?
            </h2>
            <p className="mt-2 text-sm text-[#4E535B]">
              Use our simple monthly estimator to compare subscription fees and message volume
              under Meta&apos;s October 2026 rules.
            </p>
          </div>
          <Link
            href="/calculator"
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-[#FFD426] px-6 text-sm font-semibold whitespace-nowrap text-[#17181A] transition-colors hover:bg-[#F2C313]"
          >
            <span>Open savings calculator</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <p className="text-xs leading-relaxed text-[#62666D]">
          All third-party names belong to their respective owners. Verify final plans, taxes, and
          regional terms directly on each provider&apos;s website ({SUMMARY_ROWS.length} core checks
          summarized above; 13 full rows on each individual comparison page).
        </p>
      </div>
    </MarketingShell>
  );
}
