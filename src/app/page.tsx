import { Suspense } from "react";
import type { Metadata } from "next";
import {
  LandingCompareServer,
  LandingPricingServer,
} from "@/components/marketing/landing/landing-pricing-server";
import { LandingComparePreview } from "@/components/marketing/landing/landing-sections";
import { LandingPricingSkeleton } from "@/components/marketing/pricing-grid-skeleton";
import { ZestLanding } from "@/components/marketing/zest-landing";
import { BRAND } from "@/lib/brand";
import { resolveSiteUrl } from "@/lib/site-url";

const description =
  "Zero-markup WhatsApp workspace for shared team inbox, in-chat appointment booking, number safety checks, sales boards, and cost control.";

export const metadata: Metadata = {
  title: { absolute: `${BRAND.name} — WhatsApp CRM & Shared Team Inbox` },
  description,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    url: "/",
    siteName: BRAND.name,
    title: `${BRAND.name} — WhatsApp CRM & Shared Team Inbox`,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} — WhatsApp CRM & Shared Team Inbox`,
    description,
  },
};

export default function HomePage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: BRAND.name,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: resolveSiteUrl(),
    description,
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData)
            .replace(/</g, "\\u003c")
            .replace(/>/g, "\\u003e"),
        }}
      />
      <ZestLanding
        compareSlot={
          <Suspense fallback={<LandingComparePreview />}>
            <LandingCompareServer />
          </Suspense>
        }
        pricingSlot={
          <Suspense fallback={<LandingPricingSkeleton />}>
            <LandingPricingServer />
          </Suspense>
        }
      />
    </>
  );
}
