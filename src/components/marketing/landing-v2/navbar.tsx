"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Calculator,
  CalendarDays,
  ChevronDown,
  GraduationCap,
  Inbox,
  Kanban,
  Megaphone,
  Menu,
  PlayCircle,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Stethoscope,
} from "lucide-react";

import { ZestLogo } from "@/components/brand/zest-logo";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useLandingSession } from "@/hooks/use-landing-session";
import { SOLUTIONS_CATALOG } from "@/lib/commercial/catalogs";
import { resolveLandingAuthCta } from "@/lib/landing/helpers";
import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type DropdownKey = "product" | "solutions" | "resources" | null;

const PRODUCT_MENU = [
  { href: "/#platform", title: "Live Workspace", desc: "Real-time WhatsApp inbox & lead handoff.", icon: Inbox },
  { href: "/#capabilities", title: "Booking & Pipelines", desc: "Slots, waitlist refill, and sales boards.", icon: CalendarDays },
  { href: "/#capabilities", title: "Safe Broadcasts", desc: "0–100 safety score and auto opt-outs.", icon: ShieldCheck },
  { href: "/#simulator", title: "Dual Simulator", desc: "Try chat replies with live CRM updates.", icon: Kanban },
  { href: "/#pricing", title: "Transparent Costs", desc: "Flat fee + official Meta billing calculator.", icon: Calculator },
] as const;

const RESOURCE_MENU = [
  { href: "/demo", title: "Interactive Tour", desc: "Walk through Desper in a few minutes.", icon: PlayCircle },
  { href: "/calculator", title: "Savings Calculator", desc: "Estimate your exact monthly WhatsApp bill.", icon: Calculator },
  { href: "/help", title: "Help & Setup", desc: "Plain-English guides for connecting your number.", icon: BookOpen },
  { href: "/about", title: "About Desper", desc: "Why we built a calm, 0%-markup workspace.", icon: Sparkles },
] as const;

const SOLUTION_ICONS: Record<string, typeof Building2> = {
  "real-estate": Building2,
  coaching: GraduationCap,
  agencies: Megaphone,
  ecommerce: ShoppingBag,
  "local-businesses": Stethoscope,
  "service-businesses": Briefcase,
};

const SOLUTION_LABELS: Record<string, string> = {
  "real-estate": "Real Estate",
  coaching: "Coaching",
  agencies: "Marketing Agencies",
  ecommerce: "Online Stores",
  "local-businesses": "Clinics & Local",
  "service-businesses": "Home Services",
};

const SOLUTION_DESCS: Record<string, string> = {
  "real-estate": "Brokers, 2BHK/3BHK visits & follow-ups",
  coaching: "Admissions, fees & demo seat reminders",
  agencies: "Ad leads & up to 10 client numbers",
  ecommerce: "Sizes, dispatch & repeat buyer updates",
  "local-businesses": "Doctor slots, alerts & waitlist refill",
  "service-businesses": "Quotes, visits & callback reminders",
};

export function LandingV2Navbar() {
  const reducedMotion = useReducedMotion();
  const { isAuthenticated } = useLandingSession();
  const authCta = resolveLandingAuthCta(isAuthenticated);

  const [openMenu, setOpenMenu] = useState<DropdownKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  const toggle = (key: Exclude<DropdownKey, null>) =>
    setOpenMenu((prev) => (prev === key ? null : key));

  return (
    <header className="sticky top-0 z-50 h-16 w-full border-b border-[#DCE0E8] bg-white/85 backdrop-blur-md">
      <div
        ref={navRef}
        className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-6 px-5 sm:px-8"
      >
        <Link
          href="/"
          aria-label="Desper home"
          onClick={() => setOpenMenu(null)}
          className="inline-flex min-h-[44px] items-center rounded-md focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none lg:min-h-0"
        >
          <ZestLogo size="sm" />
        </Link>

        {/* Center navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {/* Product */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openMenu === "product"}
              aria-haspopup="true"
              onClick={() => toggle("product")}
              className={cn(
                "inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none",
                openMenu === "product"
                  ? "bg-[#E6E9EF] text-[#18181B]"
                  : "text-[#52525B] hover:bg-[#F4F5F7] hover:text-[#18181B]",
              )}
            >
              <span>Product</span>
              <ChevronDown
                className={cn(
                  "size-3.5 transition-transform duration-150",
                  openMenu === "product" && "rotate-180",
                )}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {openMenu === "product" ? (
                <motion.div
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                  transition={{ duration: 0.16 }}
                  className="absolute top-full left-0 mt-2.5 w-[360px] rounded-xl border border-[#DCE0E8] bg-white p-2 shadow-[0_18px_40px_-18px_rgba(24,24,27,0.16)]"
                >
                  {PRODUCT_MENU.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.title}
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className="flex items-start gap-3 rounded-lg p-2.5 transition-colors hover:bg-[#F4F5F7]"
                      >
                        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#DCE0E8] bg-[#E6E9EF] text-[#18181B]">
                          <Icon className="size-4" aria-hidden="true" />
                        </span>
                        <span>
                          <span className="block text-sm font-medium text-[#18181B]">
                            {item.title}
                          </span>
                          <span className="mt-0.5 block text-xs text-[#5E626A]">{item.desc}</span>
                        </span>
                      </Link>
                    );
                  })}
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          {/* Solutions */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openMenu === "solutions"}
              aria-haspopup="true"
              onClick={() => toggle("solutions")}
              className={cn(
                "inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none",
                openMenu === "solutions"
                  ? "bg-[#E6E9EF] text-[#18181B]"
                  : "text-[#52525B] hover:bg-[#F4F5F7] hover:text-[#18181B]",
              )}
            >
              <span>Solutions</span>
              <ChevronDown
                className={cn(
                  "size-3.5 transition-transform duration-150",
                  openMenu === "solutions" && "rotate-180",
                )}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {openMenu === "solutions" ? (
                <motion.div
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                  transition={{ duration: 0.16 }}
                  className="absolute top-full left-0 mt-2.5 w-[500px] rounded-xl border border-[#DCE0E8] bg-white p-2 shadow-[0_18px_40px_-18px_rgba(24,24,27,0.16)]"
                >
                  <div className="grid grid-cols-2 gap-1">
                    {SOLUTIONS_CATALOG.map((vertical) => {
                      const Icon = SOLUTION_ICONS[vertical.slug] ?? Building2;
                      return (
                        <Link
                          key={vertical.slug}
                          href={`/solutions/${vertical.slug}`}
                          onClick={() => setOpenMenu(null)}
                          className="flex items-start gap-2.5 rounded-lg p-2.5 transition-colors hover:bg-[#F4F5F7]"
                        >
                          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#DCE0E8] bg-[#E6E9EF] text-[#18181B]">
                            <Icon className="size-4" aria-hidden="true" />
                          </span>
                          <span>
                            <span className="block text-sm font-medium text-[#18181B]">
                              {SOLUTION_LABELS[vertical.slug] ?? vertical.shortLabel}
                            </span>
                            <span className="mt-0.5 block text-[11.5px] leading-snug text-[#5E626A]">
                              {SOLUTION_DESCS[vertical.slug] ?? vertical.audience}
                            </span>
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                  <Link
                    href="/solutions"
                    onClick={() => setOpenMenu(null)}
                    className="mt-1.5 flex items-center justify-between border-t border-[#DCE0E8] px-3 py-2.5 text-xs font-medium text-[#18181B] transition-colors hover:bg-[#F4F5F7]"
                  >
                    <span>View all 12 industry solutions</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          <Link
            href="/#compare"
            onClick={() => setOpenMenu(null)}
            className="rounded-lg px-3 py-2 text-sm font-medium text-[#52525B] transition-colors hover:bg-[#F4F5F7] hover:text-[#18181B] focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none"
          >
            Compare
          </Link>
          <Link
            href="/#pricing"
            onClick={() => setOpenMenu(null)}
            className="rounded-lg px-3 py-2 text-sm font-medium text-[#52525B] transition-colors hover:bg-[#F4F5F7] hover:text-[#18181B] focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none"
          >
            Pricing
          </Link>

          {/* Resources */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openMenu === "resources"}
              aria-haspopup="true"
              onClick={() => toggle("resources")}
              className={cn(
                "inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none",
                openMenu === "resources"
                  ? "bg-[#E6E9EF] text-[#18181B]"
                  : "text-[#52525B] hover:bg-[#F4F5F7] hover:text-[#18181B]",
              )}
            >
              <span>Resources</span>
              <ChevronDown
                className={cn(
                  "size-3.5 transition-transform duration-150",
                  openMenu === "resources" && "rotate-180",
                )}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {openMenu === "resources" ? (
                <motion.div
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                  transition={{ duration: 0.16 }}
                  className="absolute top-full right-0 mt-2.5 w-[320px] rounded-xl border border-[#DCE0E8] bg-white p-2 shadow-[0_18px_40px_-18px_rgba(24,24,27,0.16)]"
                >
                  {RESOURCE_MENU.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.title}
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className="flex items-start gap-3 rounded-lg p-2.5 transition-colors hover:bg-[#F4F5F7]"
                      >
                        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#DCE0E8] bg-[#E6E9EF] text-[#18181B]">
                          <Icon className="size-4" aria-hidden="true" />
                        </span>
                        <span>
                          <span className="block text-sm font-medium text-[#18181B]">
                            {item.title}
                          </span>
                          <span className="mt-0.5 block text-xs text-[#5E626A]">{item.desc}</span>
                        </span>
                      </Link>
                    );
                  })}
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </nav>

        {/* Right actions */}
        <div className="hidden items-center gap-2 lg:flex">
          {!isAuthenticated ? (
            <Link
              href="/login"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-[#52525B] transition-colors hover:bg-[#F4F5F7] hover:text-[#18181B] focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none"
            >
              Sign in
            </Link>
          ) : null}
          <Link
            href={authCta.primaryHref}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#FACC15] px-4 text-sm font-semibold text-[#18181B] transition-[background-color,transform] duration-150 hover:bg-[#EAB308] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#18181B] focus-visible:outline-none"
          >
            <span>{isAuthenticated ? "Open app" : "Start free"}</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          className="inline-flex size-10 items-center justify-center rounded-lg border border-[#DCE0E8] bg-[#F4F5F7] text-[#18181B] lg:hidden"
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>
      </div>

      {/* Mobile Drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="right" className="w-[300px] border-l border-[#DCE0E8] bg-white p-0">
          <SheetHeader className="border-b border-[#DCE0E8] px-5 py-4 text-left">
            <SheetTitle>
              <Link href="/" onClick={() => setMobileOpen(false)}>
                <ZestLogo size="sm" />
              </Link>
            </SheetTitle>
          </SheetHeader>
          <div className="flex flex-col gap-5 overflow-y-auto overscroll-contain px-5 py-5 text-sm">
            <div className="space-y-1">
              <p className="px-2 pb-1 text-xs font-medium text-[#5E626A]">Product</p>
              {PRODUCT_MENU.map((item) => (
                <Link
                  key={item.title}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-2 py-2 font-medium text-[#18181B] hover:bg-[#F4F5F7]"
                >
                  {item.title}
                </Link>
              ))}
            </div>
            <div className="space-y-1 border-t border-[#DCE0E8] pt-4">
              <p className="px-2 pb-1 text-xs font-medium text-[#5E626A]">Solutions</p>
              {SOLUTIONS_CATALOG.map((vertical) => (
                <Link
                  key={vertical.slug}
                  href={`/solutions/${vertical.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-2 py-2 font-medium text-[#18181B] hover:bg-[#F4F5F7]"
                >
                  {SOLUTION_LABELS[vertical.slug] ?? vertical.shortLabel}
                </Link>
              ))}
            </div>
            <div className="space-y-1 border-t border-[#DCE0E8] pt-4">
              <Link
                href="/#compare"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-2 py-2 font-medium text-[#18181B] hover:bg-[#F4F5F7]"
              >
                Compare
              </Link>
              <Link
                href="/#pricing"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-2 py-2 font-medium text-[#18181B] hover:bg-[#F4F5F7]"
              >
                Pricing
              </Link>
              <Link
                href="/calculator"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-2 py-2 font-medium text-[#18181B] hover:bg-[#F4F5F7]"
              >
                Savings Calculator
              </Link>
              <Link
                href="/help"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-2 py-2 font-medium text-[#18181B] hover:bg-[#F4F5F7]"
              >
                Help &amp; Setup
              </Link>
            </div>
            <div className="flex flex-col gap-2 border-t border-[#DCE0E8] pt-4">
              {!isAuthenticated ? (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center justify-center rounded-lg border border-[#DCE0E8] bg-[#F4F5F7] font-medium text-[#18181B]"
                >
                  Sign in
                </Link>
              ) : null}
              <Link
                href={authCta.primaryHref}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#FACC15] font-semibold text-[#18181B] hover:bg-[#EAB308]"
              >
                <span>{isAuthenticated ? "Open app" : "Start free"}</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
