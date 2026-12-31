"use client";

import type { ReactNode } from "react";
import { MotionConfig, motion, useScroll, useSpring } from "motion/react";

import { LenisProvider } from "@/components/marketing/lenis-provider";
import { useReducedMotion } from "@/lib/motion";
import { CommandStage } from "./command-stage";
import { CompareAndFooter } from "./compare-and-footer";
import { DualSimulatorAndAiStrip } from "./dual-simulator";
import { HeroAndProof } from "./hero-and-proof";
import { LV2_EASE } from "./motion-primitives";
import { LandingV2Navbar } from "./navbar";
import { PricingAndCalculator } from "./pricing-and-calculator";
import { StackMarqueeStrip } from "./stack-strip";
import "./landing-v2.css";

export function LandingV2({
  pricingSlot,
  compareSlot,
}: {
  pricingSlot?: ReactNode;
  compareSlot?: ReactNode;
} = {}) {
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <MotionConfig reducedMotion="user" transition={{ ease: LV2_EASE }}>
      <LenisProvider>
        <div className="lv2 relative min-h-screen bg-[#FFFFFF] text-[#18181B] selection:bg-[#FACC15]/30 selection:text-[#18181B]">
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

          <LandingV2Navbar />

          <main id="main-content">
            <HeroAndProof />
            <CommandStage />
            <DualSimulatorAndAiStrip />
            <StackMarqueeStrip />
            {pricingSlot ?? <PricingAndCalculator />}
            {compareSlot ?? <CompareAndFooter />}
          </main>
        </div>
      </LenisProvider>
    </MotionConfig>
  );
}
