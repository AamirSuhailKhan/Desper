import { Suspense } from "react";
import type { Metadata } from "next";
import { MarketingShell } from "@/components/marketing/marketing-shell";
import { PricingClient } from "@/components/marketing/pricing-client";
import { PricingPageSkeleton } from "@/components/marketing/pricing-grid-skeleton";
import { detectVisitorCurrency } from "@/lib/geo";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Transparent WhatsApp CRM workspace plans starting at ₹499 / $9 per month with zero Meta message markups.",
  alternates: { canonical: "/pricing" },
  robots: { index: true, follow: true },
};

async function PricingServer() {
  const initialCurrency = await detectVisitorCurrency();
  return <PricingClient initialCurrency={initialCurrency} />;
}

export default function PricingPage() {
  return (
    <MarketingShell>
      <Suspense fallback={<PricingPageSkeleton />}>
        <PricingServer />
      </Suspense>
    </MarketingShell>
  );
}
