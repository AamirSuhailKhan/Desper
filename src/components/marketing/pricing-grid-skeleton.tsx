export function LandingPricingSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading pricing"
      className="border-y border-[#DADCE0] bg-white py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto h-6 w-36 animate-pulse rounded-full bg-[#E4E7EB]" />
          <div className="mx-auto mt-4 h-12 w-3/4 animate-pulse rounded-xl bg-[#E4E7EB]" />
          <div className="mx-auto mt-3 h-5 w-5/6 animate-pulse rounded-lg bg-[#F4F5F6]" />
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="flex h-[284px] flex-col justify-between rounded-2xl border border-[#DADCE0] bg-[#F4F5F6] p-6"
            >
              <div className="space-y-4">
                <div className="h-5 w-24 animate-pulse rounded bg-[#E4E7EB]" />
                <div className="h-9 w-28 animate-pulse rounded bg-[#E4E7EB]" />
                <div className="space-y-2 pt-2">
                  <div className="h-3.5 w-36 animate-pulse rounded bg-[#E4E7EB]" />
                  <div className="h-3.5 w-40 animate-pulse rounded bg-[#E4E7EB]" />
                  <div className="h-3.5 w-32 animate-pulse rounded bg-[#E4E7EB]" />
                </div>
              </div>
              <div className="h-10 w-full animate-pulse rounded-full bg-[#E4E7EB]" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PricingPageSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading pricing plans"
      className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
    >
      <div className="mx-auto max-w-3xl text-center">
        <div className="mx-auto h-6 w-32 animate-pulse rounded-full bg-[#E4E7EB]" />
        <div className="mx-auto mt-4 h-12 w-3/4 animate-pulse rounded-xl bg-[#E4E7EB]" />
        <div className="mx-auto mt-4 h-6 w-5/6 animate-pulse rounded-lg bg-[#E4E7EB]" />
        <div className="mx-auto mt-8 h-12 w-64 animate-pulse rounded-full bg-[#E4E7EB]" />
      </div>
      <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="h-[460px] animate-pulse rounded-2xl border border-[#DADCE0] bg-white p-6"
          />
        ))}
      </div>
    </div>
  );
}
