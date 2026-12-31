"use client";

import type { ReactNode } from "react";
import { MotionConfig, motion, useScroll, useSpring } from "motion/react";

import { LenisProvider } from "@/components/marketing/lenis-provider";
import { ZestGlobalBackground } from "@/components/marketing/zest-global-background";
import {
  LandingCapabilitiesBento,
  LandingCommunicationDemo,
  LandingMessagingCosts,
} from "@/components/marketing/landing/landing-editorial-sections";
import { LandingHeroWorkspace } from "@/components/marketing/landing/landing-hero-workspace";
import { LandingIndustriesTabs } from "@/components/marketing/landing/landing-industries-tabs";
import { LandingNav } from "@/components/marketing/landing/landing-nav";
import {
  LandingClosingAndFooter,
  LandingComparePreview,
  LandingFaqSection,
  LandingPricingOverview,
} from "@/components/marketing/landing/landing-sections";
import { useReducedMotion } from "@/lib/motion";
import "./zest-landing.css";

export function ZestLanding({
  compareSlot,
  pricingSlot,
}: {
  compareSlot?: ReactNode;
  pricingSlot?: ReactNode;
} = {}) {
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <MotionConfig reducedMotion="user">
      <LenisProvider>
        <div className="zl zest-marketing relative isolate min-h-screen bg-[#FFFFFF] text-[#18181B] selection:bg-[#FACC15]/30 selection:text-[#18181B]">
          <ZestGlobalBackground />

          <motion.div
            aria-hidden="true"
            style={reducedMotion ? { scaleX: 0, opacity: 0 } : { scaleX }}
            className="fixed top-0 right-0 left-0 z-[60] h-[2px] origin-left bg-[#FACC15]"
          />

          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-[#FACC15] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#18181B] focus:ring-2 focus:ring-[#18181B]"
          >
            Skip to main content
          </a>

          <LandingNav />

          <main id="main-content" className="relative z-10">
            <LandingHeroWorkspace />
            <LandingCapabilitiesBento />
            <LandingCommunicationDemo />
            <LandingIndustriesTabs />
            <LandingMessagingCosts />
            {compareSlot ?? <LandingComparePreview />}
            {pricingSlot ?? <LandingPricingOverview />}
            <LandingFaqSection />
            <LandingClosingAndFooter />
          </main>
        </div>
      </LenisProvider>
    </MotionConfig>
  );
}
