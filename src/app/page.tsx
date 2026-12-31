import { Suspense } from "react";
import type { Metadata } from "next";
import { StudioHomepage } from "@/components/marketing/studio/studio-homepage";
import { StudioHomepageServer } from "@/components/marketing/studio/studio-server";
import { BRAND } from "@/lib/brand";
import { resolveSiteUrl } from "@/lib/site-url";

const description =
  "Reply as a team, confirm appointments in chat, and turn WhatsApp enquiries into sales—built on Meta's Cloud API with 0% extra message markup.";

export const metadata: Metadata = {
  title: { absolute: `${BRAND.name} — Good conversations. Better business.` },
  description,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    url: "/",
    siteName: BRAND.name,
    title: `${BRAND.name} — Good conversations. Better business.`,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} — Good conversations. Better business.`,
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
      <Suspense fallback={<StudioHomepage initialCurrency="INR" />}>
        <StudioHomepageServer />
      </Suspense>
    </>
  );
}
