import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { MarketingShell } from "@/components/marketing/marketing-shell";
import { SOLUTIONS_CATALOG } from "@/lib/commercial/catalogs";
import { PLAYBOOK_DEFINITIONS } from "@/lib/playbooks/definitions";

export const metadata: Metadata = {
  title: "Industry Solutions",
  description:
    "Simple WhatsApp workflows for real estate, coaching institutes, marketing agencies, e-commerce, local businesses, and service teams.",
  alternates: { canonical: "/solutions" },
  robots: { index: true, follow: true },
};

export default function SolutionsIndexPage() {
  return (
    <MarketingShell>
      <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-2xl">
          <span className="inline-flex items-center rounded-full border border-[#F2C313] bg-[#FFF5CC] px-3 py-1 text-xs font-semibold text-[#17181A]">
            Solutions by industry
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-[-0.04em] text-[#17181A] sm:text-5xl">
            Built for how real teams handle customer messages.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#62666D]">
            See how businesses in six everyday categories keep enquiries organized, follow up on
            time, and track sales from one calm workspace.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {SOLUTIONS_CATALOG.map((vertical) => (
            <Link
              key={vertical.slug}
              href={`/solutions/${vertical.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-[#DADCE0] bg-white p-6 transition-colors hover:border-[#17181A]"
            >
              <div>
                <p className="text-xs font-semibold text-[#62666D]">{vertical.shortLabel}</p>
                <h2 className="mt-2 font-display text-xl font-bold text-[#17181A]">
                  {vertical.headline}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#62666D]">{vertical.summary}</p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#17181A]">
                <span>Explore example</span>
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>

        {/* All 12 Ready-to-Install Industry Playbooks */}
        <section className="mt-16 border-t border-[#DADCE0] pt-14">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full border border-[#F2C313] bg-[#FFF5CC] px-3 py-1 text-xs font-semibold text-[#17181A]">
              12 ready-to-install workspace templates
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-[#17181A]">
              More businesses ready out of the box.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#62666D]">
              Install ready-made pipelines, tags, quick replies, and draft WhatsApp button flows in
              one click inside your workspace (supports live appointment/slot booking for clinics,
              salons, test drives, and table enquiries).
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PLAYBOOK_DEFINITIONS.map((pb) => (
              <div
                key={pb.slug}
                className="flex flex-col justify-between rounded-2xl border border-[#DADCE0] bg-white p-5"
              >
                <div>
                  <p className="text-[11px] font-semibold tracking-wide text-[#62666D] uppercase">
                    {pb.vertical}
                  </p>
                  <h3 className="mt-1.5 font-display text-lg font-bold text-[#17181A]">
                    {pb.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#62666D]">{pb.summary}</p>
                </div>
                <p className="mt-4 border-t border-[#E4E7EB] pt-3 text-[11px] text-[#62666D]">
                  {pb.stages.length} stages · {pb.quickReplies.length} quick replies · Draft flow
                </p>
              </div>
            ))}
          </div>

          <p className="mt-6 rounded-xl border border-[#DADCE0] bg-[#F4F5F6] p-4 text-xs leading-relaxed text-[#62666D]">
            <strong className="font-semibold text-[#17181A]">Honest note on scope:</strong> Desper
            covers WhatsApp conversations, pipelines, slot booking, reminders, follow-ups, and
            broadcasts. Native Shopify/WooCommerce cart sync, restaurant POS/Swiggy/Zomato
            ticketing, in-WhatsApp payment checkout, and live travel GDS/automotive DMS feeds are
            not built in today.
          </p>
        </section>
      </div>
    </MarketingShell>
  );
}
