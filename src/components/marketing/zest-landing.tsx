"use client";

import type { ReactNode } from "react";
import { MotionConfig, motion, useScroll, useSpring } from "motion/react";

import { LenisProvider } from "@/components/marketing/lenis-provider";
import { ZestGlobalBackground } from "@/components/marketing/zest-global-background";
import {
  BlueprintDeveloperAndSpotlight,
  BlueprintHero,
  BlueprintPlatformShowcase,
} from "@/components/marketing/landing/landing-blueprint";
import { LandingNav } from "@/components/marketing/landing/landing-nav";
import {
  LandingAnnouncementBar,
  LandingCapabilitiesCarousel,
  LandingIntegrationsGrid,
} from "@/components/marketing/landing/landing-showcase-patterns";
import {
  LandingClosingAndFooter,
  LandingComparePreview,
  LandingFaqSection,
  LandingIndustries,
  LandingPricingOverview,
} from "@/components/marketing/landing/landing-sections";
import { LandingStory } from "@/components/marketing/landing/landing-story";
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
        <div className="zl zest-marketing relative isolate min-h-screen bg-[#F4F5F6] text-[#17181A] selection:bg-[#FFF5CC] selection:text-[#17181A]">
          <ZestGlobalBackground />

          <motion.div
            aria-hidden="true"
            style={reducedMotion ? { scaleX: 0, opacity: 0 } : { scaleX }}
            className="fixed top-0 right-0 left-0 z-50 h-[2.5px] origin-left bg-[#FFD426]"
          />

          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[#FFD426] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#17181A] focus:ring-2 focus:ring-[#17181A]"
          >
            Skip to main content
          </a>

          <LandingAnnouncementBar />
          <LandingNav />

          <main id="main-content" className="relative z-10">
            <BlueprintHero />
            <BlueprintPlatformShowcase />
            <LandingCapabilitiesCarousel />
            <BlueprintDeveloperAndSpotlight />
            <LandingStory />
            <LandingIntegrationsGrid />
            <LandingIndustries />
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
