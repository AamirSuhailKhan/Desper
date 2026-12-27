import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowLeftRight, BookOpen, Calculator, PlayCircle, ShieldCheck } from "lucide-react";

import { MarketingShell } from "@/components/marketing/marketing-shell";

export const metadata: Metadata = {
  title: "Contact, Bill Audit & Walkthroughs",
  description:
    "Run a free Oct-2026 WhatsApp bill savings check vs WATI/AiSensy/Interakt, switch with zero lock-in, or explore the Desper interactive tour.",
  alternates: { canonical: "/contact" },
  robots: { index: true, follow: true },
};

export default function ContactPage() {
  return (
    <MarketingShell>
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
        <span className="inline-flex items-center rounded-full border border-[#F2C313] bg-[#FFF5CC] px-3 py-1 text-xs font-semibold text-[#17181A]">
          0% Meta Markup · Zero Lock-In Switch
        </span>
        <h1 className="mt-4 font-display text-4xl font-bold tracking-[-0.04em] text-[#17181A] sm:text-5xl">
          Check your savings or try Desper yourself.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#62666D]">
          No high-pressure sales call required. Compare your current WhatsApp bill in seconds,
          test the product live, or move over cleanly from WATI, AiSensy, or Interakt.
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {/* Weapon 2: Free Oct-2026 Bill Audit */}
          <div className="rounded-2xl border border-[#F2C313] bg-[#FFF5CC]/45 p-6">
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-[#FFD426] text-[#17181A]">
              <Calculator className="size-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-xl font-bold text-[#17181A]">
              Free 20-Min Oct-2026 Bill Audit
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4E535B]">
              Bring your seat count and rough monthly Marketing, Utility, and Service message
              volumes. We show your exact ₹ savings breakdown with 0% Meta markup.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                href="/calculator"
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#FFD426] px-5 text-sm font-semibold text-[#17181A] hover:bg-[#F2C313]"
              >
                <span>Open Bill Calculator</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Weapon 4: Zero-Risk Switch & Concierge Setup */}
          <div className="rounded-2xl border border-[#DADCE0] bg-[#E4E7EB]/60 p-6">
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-white text-[#17181A]">
              <ArrowLeftRight className="size-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-xl font-bold text-[#17181A]">
              Switch from WATI, AiSensy, or Interakt
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4E535B]">
              Import contacts with built-in CSV presets and DPDP consent tracking. Need hands-on
              help? Add 1:1 Guided Setup for ₹2,499 — <strong>FREE on Annual Growth+</strong>.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                href="/pricing"
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#17181A] px-5 text-sm font-semibold text-white hover:bg-[#2A2C30]"
              >
                <span>See plans &amp; setup</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-[#DADCE0] bg-white p-6">
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-[#FFF5CC] text-[#17181A]">
              <PlayCircle className="size-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-xl font-bold text-[#17181A]">
              Interactive product tour
            </h2>
            <p className="mt-2 text-sm text-[#62666D]">
              Preview customer messages, sales boards, and automatic follow-ups using safe example
              data — no phone number needed.
            </p>
            <Link
              href="/demo"
              className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-full border border-[#DADCE0] bg-white px-5 text-sm font-semibold text-[#17181A] hover:bg-[#F4F5F6]"
            >
              <span>Explore tour</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="rounded-2xl border border-[#DADCE0] bg-white p-6">
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-[#E4E7EB] text-[#17181A]">
              <BookOpen className="size-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-xl font-bold text-[#17181A]">
              Help &amp; setup guides
            </h2>
            <p className="mt-2 text-sm text-[#62666D]">
              Plain-English instructions for connecting your WhatsApp number, inviting teammates,
              and understanding 24h / 72h message windows.
            </p>
            <Link
              href="/help"
              className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-full border border-[#DADCE0] bg-white px-5 text-sm font-semibold text-[#17181A] hover:bg-[#F4F5F6]"
            >
              <span>Open Help Center</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Anti-lock-in reassurance bar */}
        <div className="mt-8 flex flex-wrap items-start gap-3 rounded-2xl border border-[#DADCE0] bg-[#F4F5F6] p-5 text-sm text-[#4E535B]">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#15803D]" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold text-[#17181A]">
              1-click cancel · Full data export · Direct WABA ownership
            </p>
            <p className="text-xs leading-relaxed text-[#62666D]">
              Even if you cancel or pause, inbound WhatsApp messages, past inbox history, and full
              CSV/JSON exports remain accessible. Direct support contact: <code>[SUPPORT_EMAIL]</code>.
            </p>
          </div>
        </div>
      </div>
    </MarketingShell>
  );
}
