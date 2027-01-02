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
import { STUDIO_MORE_TEMPLATES } from "./studio-data";

type MenuKey = "product" | "solutions" | "resources" | null;

const PRODUCT_ITEMS = [
  { href: "/#journey", title: "From hello to sale", desc: "Watch an enquiry move to booked visit & sale.", icon: Inbox },
  { href: "/#capabilities", title: "Booking & sales boards", desc: "Slots, 24h/1h alerts, waitlist & deal values.", icon: CalendarDays },
  { href: "/#capabilities", title: "Safety checklist", desc: "7-point pre-send checks and auto STOP opt-outs.", icon: ShieldCheck },
  { href: "/#industries", title: "Industry workflows", desc: "Clinics, real estate, coaching, stores & more.", icon: Kanban },
  { href: "/#costs", title: "Direct Meta costs", desc: "Flat fee + published WhatsApp message rates.", icon: Calculator },
] as const;

const RESOURCE_ITEMS = [
  { href: "/demo", title: "Interactive tour", desc: "Walk through messages, customers & sales.", icon: PlayCircle },
  { href: "/calculator", title: "Bill calculator", desc: "Estimate your monthly WhatsApp charges.", icon: Calculator },
  { href: "/help", title: "Help & setup", desc: "Plain-English guides for connecting your number.", icon: BookOpen },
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
  "real-estate": "Brokers, visits & buyer follow-ups",
  coaching: "Admissions, fees & demo reminders",
  agencies: "Ad leads & up to 10 client numbers",
  ecommerce: "Sizing, order notes & updates",
  "local-businesses": "Doctor slots, alerts & waitlist",
  "service-businesses": "Quotes, visits & callbacks",
};

export function StudioNavbar() {
  const reducedMotion = useReducedMotion();
  const { isAuthenticated } = useLandingSession();
  const authCta = resolveLandingAuthCta(isAuthenticated);

  const [openMenu, setOpenMenu] = useState<MenuKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    const onDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, []);

  const toggle = (key: Exclude<MenuKey, null>) =>
    setOpenMenu((prev) => (prev === key ? null : key));

  return (
    <header className="sticky top-0 z-50 h-[70px] w-full border-b border-[#E2E6EE] bg-white/90 backdrop-blur-md">
      <div
        ref={navRef}
        className="mx-auto flex h-full max-w-[1320px] items-center justify-between gap-6 px-5 sm:px-10"
      >
        <Link
          href="/"
          aria-label="Desper home"
          onClick={() => setOpenMenu(null)}
          className="inline-flex min-h-[44px] items-center rounded-md focus-visible:ring-2 focus-visible:ring-[#141518] focus-visible:outline-none lg:min-h-0"
        >
          <ZestLogo size="sm" />
        </Link>

        {/* Desktop nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {/* Product */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openMenu === "product"}
              aria-haspopup="true"
              onClick={() => toggle("product")}
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-[14.5px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#141518] focus-visible:outline-none",
                openMenu === "product"
                  ? "bg-[#E8ECF2] text-[#141518]"
                  : "text-[#52555E] hover:bg-[#F5F6F8] hover:text-[#141518]",
              )}
            >
              <span>Product</span>
              <ChevronDown
                className={cn("size-3.5 transition-transform duration-150", openMenu === "product" && "rotate-180")}
                aria-hidden="true"
              />
            </button>
            <AnimatePresence>
              {openMenu === "product" ? (
                <motion.div
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.16 }}
                  style={{ transformOrigin: "top left" }}
                  className="absolute top-full left-0 mt-2.5 w-[370px] rounded-2xl border border-[#DCE0E8] bg-white p-2 shadow-[0_24px_48px_-18px_rgba(20,21,24,0.16)]"
                >
                  {PRODUCT_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.title}
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className="flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-[#F5F6F8]"
                      >
                        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#E8ECF2] text-[#141518]">
                          <Icon className="size-4" strokeWidth={1.6} aria-hidden="true" />
                        </span>
                        <span>
                          <span className="block text-sm font-medium text-[#141518]">{item.title}</span>
                          <span className="mt-0.5 block text-xs text-[#5C606B]">{item.desc}</span>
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
                "inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-[14.5px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#141518] focus-visible:outline-none",
                openMenu === "solutions"
                  ? "bg-[#E8ECF2] text-[#141518]"
                  : "text-[#52555E] hover:bg-[#F5F6F8] hover:text-[#141518]",
              )}
            >
              <span>Solutions</span>
              <ChevronDown
                className={cn("size-3.5 transition-transform duration-150", openMenu === "solutions" && "rotate-180")}
                aria-hidden="true"
              />
            </button>
            <AnimatePresence>
              {openMenu === "solutions" ? (
                <motion.div
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.16 }}
                  style={{ transformOrigin: "top left" }}
                  className="absolute top-full left-0 mt-2.5 w-[540px] rounded-2xl border border-[#DCE0E8] bg-white p-2.5 shadow-[0_24px_48px_-18px_rgba(20,21,24,0.16)]"
                >
                  <div className="grid grid-cols-2 gap-1">
                    {SOLUTIONS_CATALOG.map((vertical) => {
                      const Icon = SOLUTION_ICONS[vertical.slug] ?? Building2;
                      return (
                        <Link
                          key={vertical.slug}
                          href={`/solutions/${vertical.slug}`}
                          onClick={() => setOpenMenu(null)}
                          className="flex items-start gap-2.5 rounded-xl p-2.5 transition-colors hover:bg-[#F5F6F8]"
                        >
                          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#E8ECF2] text-[#141518]">
                            <Icon className="size-4" strokeWidth={1.6} aria-hidden="true" />
                          </span>
                          <span>
                            <span className="block text-sm font-medium text-[#141518]">
                              {SOLUTION_LABELS[vertical.slug] ?? vertical.shortLabel}
                            </span>
                            <span className="mt-0.5 block text-[11.5px] leading-snug text-[#5C606B]">
                              {SOLUTION_DESCS[vertical.slug] ?? vertical.audience}
                            </span>
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                  <div className="mt-2 border-t border-[#DCE0E8] px-2 pt-2.5 pb-1">
                    <p className="mb-2 text-[11px] font-medium text-[#5C606B]">
                      More ready-made templates
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {STUDIO_MORE_TEMPLATES.map((tpl) => (
                        <Link
                          key={tpl.slug}
                          href={`/solutions?template=${tpl.slug}`}
                          onClick={() => setOpenMenu(null)}
                          className="rounded-full bg-[#E8ECF2] px-2.5 py-1 text-[11.5px] font-medium text-[#141518] transition-colors hover:bg-[#FACC15]"
                        >
                          {tpl.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                  <Link
                    href="/solutions"
                    onClick={() => setOpenMenu(null)}
                    className="mt-2 flex items-center justify-between rounded-xl border-t border-[#DCE0E8] px-3 py-2.5 text-xs font-semibold text-[#141518] transition-colors hover:bg-[#F5F6F8]"
                  >
                    <span>6 industries &amp; 12 templates</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          <Link
            href="/compare"
            onClick={() => setOpenMenu(null)}
            className="rounded-full px-3.5 py-2 text-[14.5px] font-medium text-[#52555E] transition-colors hover:bg-[#F5F6F8] hover:text-[#141518] focus-visible:ring-2 focus-visible:ring-[#141518] focus-visible:outline-none"
          >
            Compare
          </Link>
          <Link
            href="/pricing"
            onClick={() => setOpenMenu(null)}
            className="rounded-full px-3.5 py-2 text-[14.5px] font-medium text-[#52555E] transition-colors hover:bg-[#F5F6F8] hover:text-[#141518] focus-visible:ring-2 focus-visible:ring-[#141518] focus-visible:outline-none"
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
                "inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-[14.5px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#141518] focus-visible:outline-none",
                openMenu === "resources"
                  ? "bg-[#E8ECF2] text-[#141518]"
                  : "text-[#52555E] hover:bg-[#F5F6F8] hover:text-[#141518]",
              )}
            >
              <span>Resources</span>
              <ChevronDown
                className={cn("size-3.5 transition-transform duration-150", openMenu === "resources" && "rotate-180")}
                aria-hidden="true"
              />
            </button>
            <AnimatePresence>
              {openMenu === "resources" ? (
                <motion.div
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.16 }}
                  style={{ transformOrigin: "top right" }}
                  className="absolute top-full right-0 mt-2.5 w-[320px] rounded-2xl border border-[#DCE0E8] bg-white p-2 shadow-[0_24px_48px_-18px_rgba(20,21,24,0.16)]"
                >
                  {RESOURCE_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.title}
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className="flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-[#F5F6F8]"
                      >
                        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#E8ECF2] text-[#141518]">
                          <Icon className="size-4" strokeWidth={1.6} aria-hidden="true" />
                        </span>
                        <span>
                          <span className="block text-sm font-medium text-[#141518]">{item.title}</span>
                          <span className="mt-0.5 block text-xs text-[#5C606B]">{item.desc}</span>
                        </span>
                      </Link>
                    );
                  })}
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </nav>

        {/* Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          {!isAuthenticated ? (
            <Link
              href="/login"
              className="rounded-full px-3.5 py-2 text-[14.5px] font-medium text-[#141518] transition-colors hover:bg-[#F5F6F8] focus-visible:ring-2 focus-visible:ring-[#141518] focus-visible:outline-none"
            >
              Sign in
            </Link>
          ) : null}
          <Link
            href={authCta.primaryHref}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#FACC15] px-5 text-sm font-semibold text-[#141518] transition-[transform,background-color] duration-150 hover:bg-[#EAB308] active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-[#141518] focus-visible:outline-none"
          >
            <span>{isAuthenticated ? "Open app" : "Start free"}</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          className="inline-flex size-10 items-center justify-center rounded-full border border-[#DCE0E8] bg-white text-[#141518] lg:hidden"
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="right" className="w-[300px] border-l border-[#DCE0E8] bg-white p-0">
          <SheetHeader className="border-b border-[#E2E6EE] px-5 py-4 text-left">
            <SheetTitle>
              <Link href="/" onClick={() => setMobileOpen(false)}>
                <ZestLogo size="sm" />
              </Link>
            </SheetTitle>
          </SheetHeader>
          <div className="flex flex-col gap-5 overflow-y-auto overscroll-contain px-5 py-5 text-sm">
            <div className="space-y-1">
              <p className="px-2 pb-1 text-xs font-medium text-[#5C606B]">Product</p>
              {PRODUCT_ITEMS.map((item) => (
                <Link
                  key={item.title}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-2 py-2 font-medium text-[#141518] hover:bg-[#F5F6F8]"
                >
                  {item.title}
                </Link>
              ))}
            </div>
            <div className="space-y-1 border-t border-[#DCE0E8] pt-4">
              <p className="px-2 pb-1 text-xs font-medium text-[#5C606B]">Solutions</p>
              {SOLUTIONS_CATALOG.map((vertical) => (
                <Link
                  key={vertical.slug}
                  href={`/solutions/${vertical.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-2 py-2 font-medium text-[#141518] hover:bg-[#F5F6F8]"
                >
                  {SOLUTION_LABELS[vertical.slug] ?? vertical.shortLabel}
                </Link>
              ))}
              <Link
                href="/solutions"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-2 py-2 font-semibold text-[#141518] underline underline-offset-4"
              >
                All solutions &amp; 12 templates
              </Link>
            </div>
            <div className="space-y-1 border-t border-[#DCE0E8] pt-4">
              <Link href="/compare" onClick={() => setMobileOpen(false)} className="block rounded-lg px-2 py-2 font-medium text-[#141518]">
                Compare
              </Link>
              <Link href="/pricing" onClick={() => setMobileOpen(false)} className="block rounded-lg px-2 py-2 font-medium text-[#141518]">
                Pricing
              </Link>
              <Link href="/calculator" onClick={() => setMobileOpen(false)} className="block rounded-lg px-2 py-2 font-medium text-[#141518]">
                Bill calculator
              </Link>
              <Link href="/help" onClick={() => setMobileOpen(false)} className="block rounded-lg px-2 py-2 font-medium text-[#141518]">
                Help &amp; setup
              </Link>
            </div>
            <div className="flex flex-col gap-2 border-t border-[#DCE0E8] pt-4">
              {!isAuthenticated ? (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center justify-center rounded-full border border-[#DCE0E8] bg-white font-medium text-[#141518] hover:bg-[#F5F6F8]"
                >
                  Sign in
                </Link>
              ) : null}
              <Link
                href={authCta.primaryHref}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#FACC15] font-semibold text-[#141518] hover:bg-[#EAB308]"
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
