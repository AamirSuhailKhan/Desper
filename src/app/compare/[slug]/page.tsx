import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";

import { MarketingShell } from "@/components/marketing/marketing-shell";
import { TcoCalculator } from "@/components/marketing/tco-calculator";
import {
  COMPETITOR_BENCHMARKS,
  getCompetitorBySlug,
} from "@/lib/commercial/competitor-benchmarks";
import {
  COMPETITOR_DOSSIERS,
  getCompetitorDossierBySlug,
  RESEARCH_VERIFIED_DATE,
  type FeatureAvailability,
} from "@/lib/commercial/competitor-research";
import { cn } from "@/lib/utils";

function StatusPill({ status }: { status: FeatureAvailability }) {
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

export function generateStaticParams() {
  const slugs = new Set<string>([
    ...COMPETITOR_DOSSIERS.map((d) => d.slug),
    ...COMPETITOR_BENCHMARKS.map((c) => c.slug),
  ]);
  return [...slugs].map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dossier = getCompetitorDossierBySlug(slug);
  if (dossier) {
    return {
      title: `Desper vs ${dossier.name} — Verified Pricing & Features`,
      description: `Side-by-side comparison of Desper vs ${dossier.name} (${dossier.regionContext}), last verified ${dossier.lastVerified}.`,
      alternates: { canonical: `/compare/${dossier.slug}` },
      robots: { index: true, follow: true },
    };
  }
  const bench = getCompetitorBySlug(slug);
  if (!bench) return { title: "Compare" };
  return {
    title: `Desper vs ${bench.name}`,
    description: `Compare Desper with ${bench.name}: ${bench.publishedSummary}.`,
    alternates: { canonical: `/compare/${bench.slug}` },
    robots: { index: true, follow: true },
  };
}

export default async function CompetitorComparePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const dossier = getCompetitorDossierBySlug(slug);

  if (dossier) {
    return (
      <MarketingShell>
        <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <Link
            href="/compare"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#62666D] hover:text-[#17181A]"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>All comparisons</span>
          </Link>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full border border-[#DADCE0] bg-white px-3 py-1 font-semibold text-[#62666D]">
                Last verified: {dossier.lastVerified}
              </span>
              <span className="rounded-full border border-[#DADCE0] bg-[#E4E7EB]/60 px-3 py-1 font-medium text-[#17181A]">
                {dossier.regionContext}
              </span>
            </div>
            <h1 className="font-display text-4xl font-bold tracking-[-0.04em] text-[#17181A] sm:text-5xl">
              Desper vs {dossier.name}
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-[#62666D]">
              {dossier.summary}
            </p>
            <div className="flex flex-wrap gap-3 text-xs text-[#62666D]">
              <span>
                <strong className="text-[#17181A]">Plans compared:</strong> {dossier.zestPlanCompared} vs{" "}
                {dossier.planCompared}
              </span>
              <a
                href={dossier.sourceUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1 font-semibold text-[#17181A] underline"
              >
                <span>Source: {dossier.sourceLabel}</span>
                <ExternalLink className="size-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Side-by-side desktop table */}
          <div className="hidden overflow-hidden rounded-2xl border border-[#DADCE0] bg-white shadow-[0_18px_40px_-28px_rgba(23,24,26,0.18)] md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#DADCE0] bg-[#F4F5F6] text-[11px] font-bold tracking-[0.06em] text-[#4E535B] uppercase">
                  <th scope="col" className="w-[24%] px-5 py-3.5">
                    Category
                  </th>
                  <th scope="col" className="w-[38%] bg-[#FFF8DC] px-5 py-3.5 text-[#17181A]">
                    Desper
                  </th>
                  <th scope="col" className="w-[38%] px-5 py-3.5 text-[#17181A]">
                    {dossier.name}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EB]">
                {dossier.dimensions.map((row) => (
                  <tr key={row.label} className="align-top">
                    <th scope="row" className="px-5 py-4 font-semibold text-[#17181A]">
                      {row.label}
                    </th>
                    <td className="bg-[#FFF8DC]/45 px-5 py-4">
                      <StatusPill status={row.zestStatus} />
                      <p className="mt-2 text-xs leading-relaxed text-[#17181A]">
                        {row.zestDetail}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <StatusPill status={row.competitorStatus} />
                      <p className="mt-2 text-xs leading-relaxed text-[#4E535B]">
                        {row.competitorDetail}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile stacked comparison cards */}
          <div className="space-y-3 md:hidden">
            {dossier.dimensions.map((row) => (
              <div
                key={row.label}
                className="overflow-hidden rounded-2xl border border-[#DADCE0] bg-white"
              >
                <div className="border-b border-[#E4E7EB] bg-[#F4F5F6] px-4 py-2.5 text-xs font-bold text-[#17181A]">
                  {row.label}
                </div>
                <div className="divide-y divide-[#E4E7EB] text-xs">
                  <div className="bg-[#FFF8DC]/45 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#17181A]">Desper</span>
                      <StatusPill status={row.zestStatus} />
                    </div>
                    <p className="mt-1.5 leading-relaxed text-[#17181A]">{row.zestDetail}</p>
                  </div>
                  <div className="p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#17181A]">{dossier.name}</span>
                      <StatusPill status={row.competitorStatus} />
                    </div>
                    <p className="mt-1.5 leading-relaxed text-[#4E535B]">{row.competitorDetail}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs leading-relaxed text-[#62666D]">{dossier.caveat}</p>

          <section className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#17181A]">
              Estimate costs for your team size
            </h2>
            <Suspense fallback={<div className="h-48 rounded-2xl border border-[#DADCE0] bg-white" />}>
              <TcoCalculator compact />
            </Suspense>
          </section>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/signup"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#FFD426] px-6 text-sm font-semibold whitespace-nowrap text-[#17181A] transition-colors hover:bg-[#F2C313]"
            >
              <span>Get started</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex h-11 items-center rounded-lg border border-[#CFD4DC] bg-white px-6 text-sm font-semibold whitespace-nowrap text-[#17181A] transition-colors hover:bg-[#F4F5F6]"
            >
              See Desper pricing
            </Link>
          </div>
        </div>
      </MarketingShell>
    );
  }

  // Fallback for richautomate / alsoule legacy calculator routes
  const comp = getCompetitorBySlug(slug);
  if (!comp) notFound();

  return (
    <MarketingShell>
      <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="space-y-3">
          <span className="inline-flex items-center rounded-full border border-[#DADCE0] bg-white px-3 py-1 text-xs font-semibold text-[#62666D]">
            Last verified: {RESEARCH_VERIFIED_DATE}
          </span>
          <h1 className="font-display text-4xl font-bold tracking-[-0.04em] text-[#17181A] sm:text-5xl">
            Desper vs {comp.name}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-[#62666D]">
            {comp.tagline}. {comp.publishedSummary}.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[#DADCE0] bg-white">
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#DADCE0] bg-[#E4E7EB]/60 text-xs font-semibold text-[#62666D]">
                <th className="px-5 py-4">Capability</th>
                <th className="bg-[#FFF5CC] px-5 py-4 text-[#17181A]">Desper</th>
                <th className="px-5 py-4 text-[#17181A]">{comp.name}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7EB]">
              {comp.highlights.map((row) => (
                <tr key={row.capability}>
                  <th className="px-5 py-4 font-semibold text-[#17181A]">{row.capability}</th>
                  <td className="bg-[#FFF5CC]/40 px-5 py-4 text-[#17181A]">{row.zest}</td>
                  <td className="px-5 py-4 text-[#62666D]">{row.competitor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-xs leading-relaxed text-[#62666D]">{comp.caveat}</p>

        <Suspense fallback={<div className="h-48 rounded-2xl border border-[#DADCE0] bg-white" />}>
          <TcoCalculator compact />
        </Suspense>
      </div>
    </MarketingShell>
  );
}
