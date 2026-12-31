import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { MarketingShell } from "@/components/marketing/marketing-shell";
import { SolutionsPlaybooksGrid } from "@/components/marketing/solutions-playbooks-grid";
import { SOLUTIONS_CATALOG } from "@/lib/commercial/catalogs";
import { PLAYBOOK_DEFINITIONS } from "@/lib/playbooks/definitions";

export const metadata: Metadata = {
  title: "Industry Solutions",
  description:
    "Simple WhatsApp workflows for real estate, coaching institutes, marketing agencies, online stores, clinics, and service teams.",
  alternates: { canonical: "/solutions" },
  robots: { index: true, follow: true },
};

export default function SolutionsIndexPage() {
  return (
    <MarketingShell>
      <div className="border-b border-[#D7D8DC] bg-[#F4F4F5]">
        <div className="mx-auto max-w-[1320px] px-5 pt-16 pb-14 sm:px-10 sm:pt-22">
          <div className="max-w-3xl">
            <p className="text-xs font-medium tracking-[0.08em] text-[#5A5D66] uppercase">
              Solutions by industry
            </p>
            <h1 className="mt-3 text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.03] font-medium tracking-[-0.04em] text-[#131417]">
              Built for how real teams handle customer messages.
            </h1>
            <p className="mt-4 max-w-xl text-[17px] leading-[1.6] text-[#46494F]">
              Explore six everyday industries and 12 ready-to-install workspace templates
              built to keep enquiries organized and followed up on time.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white">
        <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-10 sm:py-20">
          <div className="grid divide-y divide-[#D7D8DC] border-y border-[#D7D8DC] md:grid-cols-2 md:divide-y-0 lg:grid-cols-3">
            {SOLUTIONS_CATALOG.map((vertical) => (
              <Link
                key={vertical.slug}
                href={`/solutions/${vertical.slug}`}
                className="group flex flex-col justify-between p-7 transition-colors hover:bg-[#F4F4F5] md:border-b md:border-[#D7D8DC]"
              >
                <div>
                  <p className="text-xs font-medium text-[#5A5D66]">{vertical.shortLabel}</p>
                  <h2 className="mt-2.5 text-xl font-medium tracking-[-0.02em] text-[#131417]">
                    {vertical.headline}
                  </h2>
                  <p className="mt-3 text-[14.5px] leading-[1.6] text-[#46494F]">
                    {vertical.summary}
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#131417]">
                  <span>Explore workflow</span>
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>

          {/* All 12 Ready-to-Install Industry Playbooks */}
          <section className="mt-20">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.08em] text-[#5A5D66] uppercase">
                12 ready-to-install workspace templates
              </p>
              <h2 className="mt-2 text-3xl font-medium tracking-[-0.03em] text-[#131417] sm:text-4xl">
                More businesses ready out of the box.
              </h2>
              <p className="mt-3 text-[15px] leading-[1.6] text-[#46494F]">
                Install ready-made sales stages, tags, quick replies, and draft button flows in
                one click inside your workspace (includes live slot booking for clinics, salons,
                test drives, and table enquiries).
              </p>
            </div>

            <Suspense
              fallback={
                <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {PLAYBOOK_DEFINITIONS.map((pb) => (
                    <div
                      key={pb.slug}
                      className="h-44 rounded-2xl border border-[#D7D8DC] bg-[#F4F4F5] p-5"
                    />
                  ))}
                </div>
              }
            >
              <SolutionsPlaybooksGrid playbooks={PLAYBOOK_DEFINITIONS} />
            </Suspense>

            <p className="mt-8 rounded-2xl border border-[#D7D8DC] bg-[#E9EAEC] p-5 text-xs leading-relaxed text-[#46494F]">
              <strong className="font-semibold text-[#131417]">Honest note on scope:</strong> Desper
              covers WhatsApp conversations, sales stages, slot booking, reminders, follow-ups, and
              customer updates. Native Shopify/WooCommerce cart sync, restaurant POS/Swiggy/Zomato
              ticketing, in-WhatsApp payment checkout, and live travel GDS/automotive DMS feeds are
              not built in today.
            </p>
          </section>
        </div>
      </div>
    </MarketingShell>
  );
}
