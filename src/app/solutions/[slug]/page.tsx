import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";

import { MarketingShell } from "@/components/marketing/marketing-shell";
import { getSolutionBySlug, SOLUTIONS_CATALOG } from "@/lib/commercial/catalogs";

const SOLUTION_PHOTOS: Record<string, { src: string; alt: string }> = {
  "real-estate": {
    src: "/images/editorial/realestate-real.jpg",
    alt: "Bright sunlit modern apartment living room ready for a site visit",
  },
  coaching: {
    src: "/images/editorial/coaching-real.jpg",
    alt: "Students and a mentor working together over laptops in a bright library",
  },
  agencies: {
    src: "/images/editorial/agency-real.jpg",
    alt: "Marketing team collaborating around laptops at a wooden table",
  },
  ecommerce: {
    src: "/images/editorial/store-real.jpg",
    alt: "Shop owner helping a smiling customer paying on her smartphone",
  },
  "local-businesses": {
    src: "/images/editorial/clinic-real.jpg",
    alt: "Two healthcare professionals reviewing patient notes on a tablet",
  },
  "service-businesses": {
    src: "/images/editorial/services-real.jpg",
    alt: "Home service technician wearing a yellow hard hat inspecting an electrical unit",
  },
};

export function generateStaticParams() {
  return SOLUTIONS_CATALOG.map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const solution = getSolutionBySlug(slug);
  if (!solution) return { title: "Solution Not Found" };

  return {
    title: `${solution.shortLabel} WhatsApp Workspace`,
    description: solution.summary,
    alternates: { canonical: `/solutions/${solution.slug}` },
    robots: { index: true, follow: true },
  };
}

export default async function SolutionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const solution = getSolutionBySlug(slug);
  if (!solution) notFound();

  const photo = SOLUTION_PHOTOS[solution.slug] ?? SOLUTION_PHOTOS["local-businesses"];
  const calculatorHref =
    solution.slug === "agencies"
      ? "/calculator?seats=10&wabas=5"
      : solution.slug === "real-estate"
        ? "/calculator?seats=5&wabas=1&mkt=8000&util=12000&svc=4000"
        : solution.slug === "coaching"
          ? "/calculator?seats=5&wabas=1&mkt=10000&util=15000&svc=5000"
          : "/calculator";

  return (
    <MarketingShell>
      <div className="border-b border-[#D7D8DC] bg-[#F4F4F5]">
        <div className="mx-auto max-w-[1320px] space-y-12 px-5 pt-10 pb-16 sm:px-10 sm:pt-14 sm:pb-20">
          <Link
            href="/solutions"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#46494F] hover:text-[#131417]"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>All solutions</span>
          </Link>

          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <p className="text-xs font-medium tracking-[0.06em] text-[#5A5D66] uppercase">
                {solution.shortLabel} · {solution.audience}
              </p>
              <h1 className="mt-3 text-[clamp(2.3rem,4.6vw,4rem)] leading-[1.04] font-medium tracking-[-0.04em] text-[#131417]">
                {solution.headline}
              </h1>
              <p className="mt-4 max-w-xl text-[17px] leading-[1.6] text-[#46494F]">
                {solution.summary}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/signup"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#F5B700] px-6 text-sm font-semibold text-[#131417] transition-colors hover:bg-[#DE9F00]"
                >
                  <span>Start 14-day free trial</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href={calculatorHref}
                  className="inline-flex h-11 items-center rounded-full border border-[#C8CAD0] bg-white px-6 text-sm font-medium text-[#131417] transition-colors hover:bg-[#E9EAEC]"
                >
                  Estimate monthly bill
                </Link>
                <Link
                  href="/demo"
                  className="inline-flex h-11 items-center rounded-full px-4 text-sm font-medium text-[#46494F] hover:text-[#131417]"
                >
                  See live tour
                </Link>
              </div>
              {solution.slug === "agencies" ? (
                <p className="mt-4 text-xs font-medium text-[#46494F]">
                  Includes 20% recurring agency referral commission ledger + up to 10 client numbers.
                </p>
              ) : null}
            </div>

            <div className="relative overflow-hidden rounded-[26px]">
              <Image
                src={photo.src}
                alt={photo.alt}
                width={1408}
                height={768}
                priority
                sizes="(max-width: 1024px) 100vw, 580px"
                className="desper-photo-edge aspect-[16/10] w-full object-cover object-top"
              />
              <div className="mt-4 rounded-2xl border border-[#D7D8DC] bg-white p-5 sm:absolute sm:right-5 sm:bottom-5 sm:left-5 sm:mt-0 sm:bg-white/95 sm:shadow-[0_18px_40px_-14px_rgba(19,20,23,0.22)] sm:backdrop-blur-md">
                <div className="flex items-center justify-between text-xs text-[#5A5D66]">
                  <span className="font-semibold text-[#131417]">
                    {solution.sampleEnquiry.customerName}
                  </span>
                  <span>Sample · {solution.sampleEnquiry.pipelineStage}</span>
                </div>
                <p className="mt-1.5 text-sm text-[#131417]">{solution.sampleEnquiry.message}</p>
                <p className="mt-2 text-xs text-[#46494F]">
                  <strong className="font-medium text-[#131417]">Next step:</strong>{" "}
                  {solution.sampleEnquiry.followUpNote} · {solution.sampleEnquiry.dealValueInr}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white">
        <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-16 sm:px-10 sm:py-20 md:grid-cols-2">
          <div className="border-t border-[#D7D8DC] pt-6">
            <h2 className="text-2xl font-medium tracking-[-0.025em] text-[#131417]">
              Common challenges
            </h2>
            <ul className="mt-5 space-y-3.5 text-[15px] text-[#46494F]">
              {solution.painPoints.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <AlertCircle className="mt-0.5 size-4 shrink-0 text-[#46494F]" aria-hidden="true" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-[#D7D8DC] pt-6">
            <h2 className="text-2xl font-medium tracking-[-0.025em] text-[#131417]">
              How Desper helps
            </h2>
            <ul className="mt-5 space-y-4 text-[15px]">
              {solution.workflowSteps.map((s) => (
                <li key={s.step} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#131417]" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-[#131417]">{s.step}</p>
                    <p className="mt-0.5 text-[13.5px] leading-relaxed text-[#46494F]">{s.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </MarketingShell>
  );
}
