import type { Metadata } from "next";
import { PublicBookingClient } from "@/components/appointments/public-booking-client";

export const metadata: Metadata = {
  title: "Book Appointment",
  robots: { index: false, follow: false },
};

export default async function PublicBookPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <PublicBookingClient slug={slug} />;
}
