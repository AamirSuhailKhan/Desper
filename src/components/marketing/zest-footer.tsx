import Link from "next/link";

import { ZestLogo } from "@/components/brand/zest-logo";
import { SOLUTIONS_CATALOG } from "@/lib/commercial/catalogs";

export function ZestFooter() {
  const year = new Date().getUTCFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-[#CFD4DC] bg-[#E4E7EB] text-[#17181A]">
      <div className="mx-auto max-w-[1280px] px-4 pt-16 pb-10 sm:px-6 lg:px-8">
        <div className="grid gap-12 border-b border-[#C9CFD8] pb-12 lg:grid-cols-[1.35fr_2fr]">
          <div className="max-w-xs space-y-4">
            <Link
              href="/"
              aria-label="Go to Desper homepage"
              className="inline-flex w-fit items-center rounded-md focus-visible:ring-2 focus-visible:ring-[#17181A] focus-visible:outline-none"
            >
              <ZestLogo size="lg" />
            </Link>
            <p className="text-sm leading-relaxed text-[#4E535B]">
              One simple workspace to manage WhatsApp messages, organize customers, track sales,
              and follow up automatically.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            <div className="space-y-3 text-sm">
              <p className="text-xs font-semibold tracking-wider text-[#17181A] uppercase">
                Product
              </p>
              <ul className="space-y-2.5 text-[#4E535B]">
                <li>
                  <Link href="/#platform" className="transition-colors hover:text-[#17181A]">
                    Platform
                  </Link>
                </li>
                <li>
                  <Link href="/#developers" className="transition-colors hover:text-[#17181A]">
                    API &amp; Cost Guard
                  </Link>
                </li>
                <li>
                  <Link href="/calculator" className="transition-colors hover:text-[#17181A]">
                    Savings calculator
                  </Link>
                </li>
                <li>
                  <Link href="/#how-it-works" className="transition-colors hover:text-[#17181A]">
                    How it works
                  </Link>
                </li>
                <li>
                  <Link
                    href="/demo"
                    className="font-semibold text-[#17181A] underline decoration-[#FFD426] decoration-2 underline-offset-4 transition-colors hover:decoration-[#17181A]"
                  >
                    Product tour
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3 text-sm">
              <p className="text-xs font-semibold tracking-wider text-[#17181A] uppercase">
                Solutions
              </p>
              <ul className="space-y-2.5 text-[#4E535B]">
                {SOLUTIONS_CATALOG.map((vertical) => (
                  <li key={vertical.slug}>
                    <Link
                      href={`/solutions/${vertical.slug}`}
                      className="transition-colors hover:text-[#17181A]"
                    >
                      {vertical.shortLabel}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3 text-sm">
              <p className="text-xs font-semibold tracking-wider text-[#17181A] uppercase">
                Compare
              </p>
              <ul className="space-y-2.5 text-[#4E535B]">
                <li>
                  <Link href="/compare" className="transition-colors hover:text-[#17181A]">
                    Compare all
                  </Link>
                </li>
                <li>
                  <Link href="/compare/wati" className="transition-colors hover:text-[#17181A]">
                    Desper vs WATI
                  </Link>
                </li>
                <li>
                  <Link href="/compare/interakt" className="transition-colors hover:text-[#17181A]">
                    Desper vs Interakt
                  </Link>
                </li>
                <li>
                  <Link href="/compare/aisensy" className="transition-colors hover:text-[#17181A]">
                    Desper vs AiSensy
                  </Link>
                </li>
                <li>
                  <Link href="/compare/gallabox" className="transition-colors hover:text-[#17181A]">
                    Desper vs Gallabox
                  </Link>
                </li>
                <li>
                  <Link
                    href="/compare/respond-io"
                    className="transition-colors hover:text-[#17181A]"
                  >
                    Desper vs Respond.io
                  </Link>
                </li>
                <li>
                  <Link href="/compare/kommo" className="transition-colors hover:text-[#17181A]">
                    Desper vs Kommo
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3 text-sm">
              <p className="text-xs font-semibold tracking-wider text-[#17181A] uppercase">
                Company
              </p>
              <ul className="space-y-2.5 text-[#4E535B]">
                <li>
                  <Link href="/pricing" className="transition-colors hover:text-[#17181A]">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link href="/calculator" className="transition-colors hover:text-[#17181A]">
                    Savings calculator
                  </Link>
                </li>
                <li>
                  <Link href="/help" className="transition-colors hover:text-[#17181A]">
                    Help
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="transition-colors hover:text-[#17181A]">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="transition-colors hover:text-[#17181A]">
                    Privacy policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="transition-colors hover:text-[#17181A]">
                    Terms
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-2 pt-6 text-xs text-[#5A606A] sm:flex-row sm:items-center">
          <p>© {year} Desper. Built on open-source software (MIT notice preserved in LICENSE).</p>
          <p>Connected directly to your official WhatsApp Business account.</p>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none select-none overflow-hidden text-center font-display text-[clamp(4.5rem,18vw,14rem)] leading-[0.78] font-extrabold tracking-[-0.06em] text-[#17181A]/[0.055] -mb-2"
      >
        Desper
      </div>
    </footer>
  );
}
