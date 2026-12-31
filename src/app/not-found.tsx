import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { ZestLogo } from "@/components/brand/zest-logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F4F4F5] px-5 text-center text-[#131417]">
      <Link href="/" className="mb-8 inline-flex">
        <ZestLogo size="md" />
      </Link>
      <p className="text-xs font-medium tracking-[0.08em] text-[#5A5D66] uppercase">
        404 · Page not found
      </p>
      <h1 className="mt-3 text-4xl font-medium tracking-[-0.04em] sm:text-5xl">
        We couldn&apos;t find that page.
      </h1>
      <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[#46494F]">
        The link may have moved or no longer exists. Head back home to continue.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex h-11 items-center gap-2 rounded-full bg-[#F5B700] px-6 text-sm font-semibold text-[#131417] transition-colors hover:bg-[#DE9F00]"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        <span>Return to homepage</span>
      </Link>
    </div>
  );
}
