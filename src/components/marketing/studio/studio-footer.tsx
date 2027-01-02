import Link from "next/link";
import { ZestLogo } from "@/components/brand/zest-logo";

const FOOTER_COLS = [
  {
    heading: "Product",
    links: [
      { label: "Overview", href: "/#journey" },
      { label: "Capabilities", href: "/#capabilities" },
      { label: "Interactive tour", href: "/demo" },
      { label: "Bill calculator", href: "/calculator" },
    ],
  },
  {
    heading: "Solutions",
    links: [
      { label: "Clinics & Local", href: "/solutions/local-businesses" },
      { label: "Real Estate", href: "/solutions/real-estate" },
      { label: "Coaching", href: "/solutions/coaching" },
      { label: "Solutions & templates", href: "/solutions" },
    ],
  },
  {
    heading: "Compare",
    links: [
      { label: "All comparisons", href: "/compare" },
      { label: "Desper vs WATI", href: "/compare/wati" },
      { label: "Desper vs Interakt", href: "/compare/interakt" },
      { label: "Desper vs AiSensy", href: "/compare/aisensy" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "Pricing", href: "/pricing" },
      { label: "Help & setup", href: "/help" },
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
  },
] as const;

export function StudioFooter() {
  return (
    <footer className="w-full border-y border-[#D4DAE4] bg-[#E8ECF2] text-[#141518]">
      <div className="mx-auto max-w-[1320px] px-5 pt-16 pb-12 sm:px-10">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_2fr]">
          <div className="min-w-0 max-w-sm space-y-4">
            <Link href="/" aria-label="Desper home" className="inline-flex">
              <ZestLogo size="sm" />
            </Link>
            <p className="text-sm leading-[1.6] text-[#52555E]">
              A calm WhatsApp customer workspace built on Meta&apos;s Cloud API. Flat workspace
              pricing, 0% message markup, and full data export anytime.
            </p>
          </div>

          <div className="grid min-w-0 grid-cols-2 gap-8 sm:grid-cols-4">
            {FOOTER_COLS.map((col) => (
              <div key={col.heading} className="min-w-0">
                <h2 className="text-xs font-semibold tracking-[0.06em] text-[#141518] uppercase">
                  {col.heading}
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm text-[#52555E]">
                  {col.links.map((lk) => (
                    <li key={lk.href}>
                      <Link
                        href={lk.href}
                        className="transition-colors hover:text-[#141518]"
                      >
                        {lk.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[#D4DAE4] pt-8 text-xs text-[#5C606B]">
          <p>© 2026 Desper. Built on Meta&apos;s WhatsApp Cloud API (independent workspace).</p>
          <div className="flex flex-wrap gap-5">
            <Link href="/privacy" className="transition-colors hover:text-[#141518]">Privacy</Link>
            <Link href="/terms" className="transition-colors hover:text-[#141518]">Terms</Link>
            <Link href="/contact" className="transition-colors hover:text-[#141518]">Support</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
