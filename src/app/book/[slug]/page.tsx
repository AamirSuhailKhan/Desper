import { PublicBookingClient } from "@/components/appointments/public-booking-client";

export default async function PublicBookPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <PublicBookingClient slug={slug} />;
}
