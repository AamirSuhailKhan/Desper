import type { ReactNode } from "react";
import { StudioFooter } from "@/components/marketing/studio/studio-footer";
import { StudioNavbar } from "@/components/marketing/studio/studio-navbar";
import "@/components/marketing/studio/studio.css";

export function MarketingShell({
  children,
}: {
  children: ReactNode;
  heroOverlay?: boolean;
}) {
  return (
    <div className="desper-studio relative isolate flex min-h-screen flex-col bg-white text-[#141518] selection:bg-[#FACC15]/40 selection:text-[#141518]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-[#FACC15] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#141518]"
      >
        Skip to main content
      </a>
      <StudioNavbar />
      <main id="main-content" className="relative z-10 flex-1">
        {children}
      </main>
      <StudioFooter />
    </div>
  );
}
