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
  ChevronDown,
  GraduationCap,
  Inbox,
  Kanban,
  Megaphone,
  Menu,
  PlayCircle,
  ShoppingBag,
  Sparkles,
  Store,
  Users,
  Zap,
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
import { DURATION, EASING, useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

type DropdownKey = "product" | "solutions" | "resources" | null;

const PRODUCT_ITEMS = [
  {
    href: "/#platform",
    title: "Shared team inbox",
    desc: "Manage every WhatsApp chat and team assignment together.",
    icon: Inbox,
  },
  {
    href: "/#capabilities",
    title: "Appointments & sales",
    desc: "Book clinic slots, set follow-ups, and track deals.",
    icon: Users,
  },
  {
    href: "/#live-demo",
    title: "See Desper in action",
    desc: "Watch live typing, delivery states, and replies step by step.",
    icon: Zap,
  },
  {
    href: "/#how-it-works",
    title: "From hello to sale",
    desc: "Follow one customer from first message to progressed deal.",
    icon: Kanban,
  },
  {
    href: "/#messaging-costs",
    title: "Messaging costs",
    desc: "Separate software fees, Meta charges, taxes, and optional extras.",
    icon: BookOpen,
  },
] as const;

const RESOURCE_ITEMS = [
  {
    href: "/demo",
    title: "Interactive tour",
    desc: "Walk through messages, customers, and sales in minutes.",
    icon: PlayCircle,
  },
  {
    href: "/calculator",
    title: "Savings calculator",
    desc: "Compare your expected monthly WhatsApp spending.",
    icon: Calculator,
  },
  {
    href: "/help",
    title: "Help & setup",
    desc: "Plain-English guides for connecting your WhatsApp number.",
    icon: BookOpen,
  },
  {
    href: "/about",
    title: "About Desper",
    desc: "Why we built a simpler WhatsApp workspace for growing teams.",
    icon: Sparkles,
  },
] as const;

const SOLUTION_SHORT_DESCS: Record<string, string> = {
  "real-estate": "Brokers, visits & 2BHK/3BHK leads",
  coaching: "Admissions, fees & demo follow-ups",
  agencies: "Ad leads & up to 10 client numbers",
  ecommerce: "Sizing, orders & buyer updates",
  "local-businesses": "Doctor slots, reminders & waitlist",
  "service-businesses": "Quotes, calls & repeat reminders",
};

const MORE_TEMPLATE_LINKS = [
  { slug: "spas-salons", label: "Salons & Spas" },
  { slug: "restaurants-food", label: "Restaurants" },
  { slug: "travel-tourism", label: "Travel & Tours" },
  { slug: "health-wellness", label: "Health & Wellness" },
  { slug: "beauty-cosmetics", label: "Beauty & Skincare" },
  { slug: "automotive-dealers", label: "Car & Bike Dealers" },
  { slug: "home-decor", label: "Home Decor" },
  { slug: "interior-b2b-closer", label: "Interior & B2B" },
] as const;

const SOLUTION_ICONS: Record<string, typeof Building2> = {
  "real-estate": Building2,
  coaching: GraduationCap,
  agencies: Megaphone,
  ecommerce: ShoppingBag,
  "local-businesses": Store,
  "service-businesses": Briefcase,
};

export function ZestNavbar({ heroOverlay = false }: { heroOverlay?: boolean }) {
  const reducedMotion = useReducedMotion();
  const { isAuthenticated } = useLandingSession();
  const authCta = resolveLandingAuthCta(isAuthenticated);

  const [openMenu, setOpenMenu] = useState<DropdownKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    const onMouseDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, []);

  const toggleMenu = (key: Exclude<DropdownKey, null>) => {
    setOpenMenu((prev) => (prev === key ? null : key));
  };

  return (
    <header className="pointer-events-none sticky top-0 z-50 w-full px-4 pt-3 sm:px-6 sm:pt-4">
      <div
        ref={navRef}
        className={cn(
          "pointer-events-auto mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 rounded-xl border px-4 backdrop-blur-md transition-[border-color,box-shadow,background-color] duration-200 sm:px-5",
          scrolled || !heroOverlay
            ? "border-[#CFD4DC] bg-[#E5E7EB]/94 shadow-[0_8px_24px_-14px_rgba(23,24,26,0.16)]"
            : "border-[#D5D8DE] bg-[#E5E7EB]/82",
        )}
      >
        <div className="flex items-center gap-8">
          <Link
            href="/"
            aria-label="Go to Desper homepage"
            onClick={() => setOpenMenu(null)}
            className="inline-flex min-h-[44px] items-center rounded-md focus-visible:ring-2 focus-visible:ring-[#17181A] focus-visible:outline-none md:min-h-0"
          >
            <ZestLogo size="sm" />
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
            {/* Product dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openMenu === "product"}
                aria-haspopup="true"
                onClick={() => toggleMenu("product")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#17181A] focus-visible:outline-none",
                  openMenu === "product"
                    ? "bg-white text-[#17181A] shadow-xs"
                    : "text-[#17181A] hover:bg-white/70",
                )}
              >
                <span>Product</span>
                <ChevronDown
                  className={cn(
                    "size-3.5 text-[#62666D] transition-transform duration-150",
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
                    transition={{ duration: DURATION.fast, ease: EASING.emphasizedOut }}
                    className="absolute top-full left-0 mt-2 w-[420px] rounded-2xl border border-[#DADCE0] bg-white p-2 shadow-[0_20px_44px_-16px_rgba(23,24,26,0.14)]"
                  >
                    {PRODUCT_ITEMS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setOpenMenu(null)}
                          className="flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-[#F4F5F6]"
                        >
                          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#FFF5CC] text-[#17181A]">
                            <Icon className="size-4" aria-hidden="true" />
                          </span>
                          <span>
                            <span className="block text-sm font-semibold text-[#17181A]">
                              {item.title}
                            </span>
                            <span className="mt-0.5 block text-xs leading-relaxed text-[#62666D]">
                              {item.desc}
                            </span>
                          </span>
                        </Link>
                      );
                    })}
                    <Link
                      href="/demo"
                      onClick={() => setOpenMenu(null)}
                      className="mt-1 flex items-center justify-between rounded-xl border-t border-[#E4E7EB] px-3 py-2.5 text-xs font-semibold text-[#17181A] transition-colors hover:bg-[#F4F5F6]"
                    >
                      <span>See the full product tour</span>
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>

            {/* Solutions dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openMenu === "solutions"}
                aria-haspopup="true"
                onClick={() => toggleMenu("solutions")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#17181A] focus-visible:outline-none",
                  openMenu === "solutions"
                    ? "bg-white text-[#17181A] shadow-xs"
                    : "text-[#17181A] hover:bg-white/70",
                )}
              >
                <span>Solutions</span>
                <ChevronDown
                  className={cn(
                    "size-3.5 text-[#62666D] transition-transform duration-150",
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
                    transition={{ duration: DURATION.fast, ease: EASING.emphasizedOut }}
                    className="absolute top-full left-0 mt-2 w-[560px] rounded-2xl border border-[#DDE0E4] bg-white p-2.5 shadow-[0_20px_44px_-16px_rgba(23,24,26,0.14)]"
                  >
                    <div className="grid grid-cols-2 gap-1">
                      {SOLUTIONS_CATALOG.map((vertical) => {
                        const Icon = SOLUTION_ICONS[vertical.slug] ?? Building2;
                        return (
                          <Link
                            key={vertical.slug}
                            href={`/solutions/${vertical.slug}`}
                            onClick={() => setOpenMenu(null)}
                            className="flex items-start gap-2.5 rounded-xl p-2.5 transition-colors hover:bg-[#F4F5F7]"
                          >
                            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#E5E7EB] text-[#17181A]">
                              <Icon className="size-4" aria-hidden="true" />
                            </span>
                            <span>
                              <span className="block text-sm font-semibold text-[#17181A]">
                                {vertical.slug === "local-businesses"
                                  ? "Clinics & Local"
                                  : vertical.slug === "agencies"
                                    ? "Marketing Agencies"
                                    : vertical.slug === "ecommerce"
                                      ? "Online Stores"
                                      : vertical.slug === "service-businesses"
                                        ? "Home & Services"
                                        : vertical.shortLabel}
                              </span>
                              <span className="mt-0.5 block text-[11px] leading-snug text-[#62666D]">
                                {SOLUTION_SHORT_DESCS[vertical.slug] ?? vertical.audience}
                              </span>
                            </span>
                          </Link>
                        );
                      })}
                    </div>

                    <div className="mt-2 border-t border-[#E5E7EB] px-2 pt-2.5 pb-1">
                      <p className="mb-2 text-[10.5px] font-semibold tracking-wider text-[#62666D] uppercase">
                        More ready-made templates
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {MORE_TEMPLATE_LINKS.map((tpl) => (
                          <Link
                            key={tpl.slug}
                            href={`/solutions?template=${tpl.slug}`}
                            onClick={() => setOpenMenu(null)}
                            className="rounded-lg border border-[#DDE0E4] bg-[#FCFCFD] px-2.5 py-1 text-[11.5px] font-medium text-[#17181A] transition-colors hover:border-[#FFD426] hover:bg-[#FFF4C2]"
                          >
                            {tpl.label}
                          </Link>
                        ))}
                      </div>
                    </div>

                    <Link
                      href="/solutions"
                      onClick={() => setOpenMenu(null)}
                      className="mt-2 flex items-center justify-between rounded-xl border-t border-[#E5E7EB] px-3 py-2.5 text-xs font-semibold text-[#17181A] transition-colors hover:bg-[#F4F5F7]"
                    >
                      <span>View all 12 industry solutions</span>
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>

            <Link
              href="/compare"
              onClick={() => setOpenMenu(null)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#17181A] transition-colors hover:bg-white/70 focus-visible:ring-2 focus-visible:ring-[#17181A] focus-visible:outline-none"
            >
              Compare
            </Link>

            <Link
              href="/pricing"
              onClick={() => setOpenMenu(null)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#17181A] transition-colors hover:bg-white/70 focus-visible:ring-2 focus-visible:ring-[#17181A] focus-visible:outline-none"
            >
              Pricing
            </Link>

            {/* Resources dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openMenu === "resources"}
                aria-haspopup="true"
                onClick={() => toggleMenu("resources")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#17181A] focus-visible:outline-none",
                  openMenu === "resources"
                    ? "bg-white text-[#17181A] shadow-xs"
                    : "text-[#17181A] hover:bg-white/70",
                )}
              >
                <span>Resources</span>
                <ChevronDown
                  className={cn(
                    "size-3.5 text-[#62666D] transition-transform duration-150",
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
                    transition={{ duration: DURATION.fast, ease: EASING.emphasizedOut }}
                    className="absolute top-full right-0 mt-2 w-[360px] rounded-2xl border border-[#DADCE0] bg-white p-2 shadow-[0_20px_44px_-16px_rgba(23,24,26,0.14)]"
                  >
                    {RESOURCE_ITEMS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setOpenMenu(null)}
                          className="flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-[#F4F5F6]"
                        >
                          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#E4E7EB] text-[#17181A]">
                            <Icon className="size-4" aria-hidden="true" />
                          </span>
                          <span>
                            <span className="block text-sm font-semibold text-[#17181A]">
                              {item.title}
                            </span>
                            <span className="mt-0.5 block text-xs text-[#62666D]">
                              {item.desc}
                            </span>
                          </span>
                        </Link>
                      );
                    })}
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </nav>
        </div>

        {/* Right actions — no Inbox button for signed-out visitors */}
        <div className="hidden items-center gap-2 lg:flex">
          {!isAuthenticated ? (
            <Link
              href="/login"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-[#17181A] transition-colors hover:bg-white/70 focus-visible:ring-2 focus-visible:ring-[#17181A] focus-visible:outline-none"
            >
              Sign in
            </Link>
          ) : null}
          <Link
            href={authCta.primaryHref}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#FFD426] px-5 text-sm font-semibold text-[#17181A] transition-[background-color,transform] duration-150 hover:bg-[#F2C313] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#17181A] focus-visible:outline-none"
          >
            <span>{isAuthenticated ? "Open dashboard" : "Sign up free"}</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          className="inline-flex size-11 items-center justify-center rounded-lg border border-[#DADCE0] bg-white text-[#17181A] lg:hidden"
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>
      </div>

      {/* Mobile navigation sheet */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="right" className="w-[300px] border-l border-[#DADCE0] bg-white p-0">
          <SheetHeader className="border-b border-[#E4E7EB] px-5 py-4 text-left">
            <SheetTitle>
              <Link href="/" onClick={() => setMobileOpen(false)}>
                <ZestLogo size="sm" />
              </Link>
            </SheetTitle>
          </SheetHeader>
          <div className="flex flex-col gap-5 overflow-y-auto px-5 py-5 text-sm">
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold tracking-wider text-[#62666D] uppercase">
                Product
              </p>
              {PRODUCT_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-2.5 py-2 font-medium text-[#17181A] hover:bg-[#F4F5F6]"
                >
                  {item.title}
                </Link>
              ))}
            </div>

            <div className="space-y-1.5 border-t border-[#E4E7EB] pt-4">
              <p className="text-[11px] font-semibold tracking-wider text-[#62666D] uppercase">
                Solutions
              </p>
              {SOLUTIONS_CATALOG.map((vertical) => (
                <Link
                  key={vertical.slug}
                  href={`/solutions/${vertical.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-2.5 py-2 font-medium text-[#17181A] hover:bg-[#F4F5F6]"
                >
                  {vertical.shortLabel}
                </Link>
              ))}
              <div className="flex flex-wrap gap-1.5 px-2 pt-2">
                {MORE_TEMPLATE_LINKS.map((tpl) => (
                  <Link
                    key={tpl.slug}
                    href={`/solutions?template=${tpl.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg border border-[#DDE0E4] bg-[#FCFCFD] px-2.5 py-1 text-xs font-medium text-[#17181A]"
                  >
                    {tpl.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 border-t border-[#E4E7EB] pt-4">
              <Link
                href="/compare"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-2.5 py-2 font-medium text-[#17181A] hover:bg-[#F4F5F6]"
              >
                Compare
              </Link>
              <Link
                href="/pricing"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-2.5 py-2 font-medium text-[#17181A] hover:bg-[#F4F5F6]"
              >
                Pricing
              </Link>
              <Link
                href="/help"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-2.5 py-2 font-medium text-[#17181A] hover:bg-[#F4F5F6]"
              >
                Help &amp; setup
              </Link>
              <Link
                href="/calculator"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-2.5 py-2 font-medium text-[#17181A] hover:bg-[#F4F5F6]"
              >
                Savings calculator
              </Link>
            </div>

            <div className="flex flex-col gap-2 border-t border-[#E4E7EB] pt-4">
              {!isAuthenticated ? (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center justify-center rounded-lg border border-[#DADCE0] bg-white font-semibold text-[#17181A]"
                >
                  Sign in
                </Link>
              ) : null}
              <Link
                href={authCta.primaryHref}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#FFD426] font-semibold text-[#17181A] transition-[background-color,transform] hover:bg-[#F2C313] active:scale-[0.98]"
              >
                <span>{isAuthenticated ? "Open dashboard" : "Sign up free"}</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
