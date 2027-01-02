"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";

import { ZestLogo } from "@/components/brand/zest-logo";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F6F8] px-5 text-center text-[#141518]">
      <Link href="/" className="mb-8 inline-flex">
        <ZestLogo size="md" />
      </Link>
      <h1 className="text-3xl font-medium tracking-[-0.03em] sm:text-4xl">
        Something didn&apos;t load properly.
      </h1>
      <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[#52555E]">
        Please try again in a moment. Your customer messages and saved workspace records
        are safe.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-[#FACC15] px-6 text-sm font-semibold text-[#141518] transition-colors hover:bg-[#EAB308]"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          <span>Try again</span>
        </button>
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-full border border-[#D4DAE4] bg-white px-6 text-sm font-medium text-[#141518] transition-colors hover:bg-[#E8ECF2]"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
