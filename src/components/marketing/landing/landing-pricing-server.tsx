import {
  LandingComparePreview,
  LandingPricingOverview,
} from "@/components/marketing/landing/landing-sections";
import { detectVisitorCurrency } from "@/lib/geo";

export async function LandingCompareServer() {
  const initialCurrency = await detectVisitorCurrency();
  return <LandingComparePreview initialCurrency={initialCurrency} />;
}

export async function LandingPricingServer() {
  const initialCurrency = await detectVisitorCurrency();
  return <LandingPricingOverview initialCurrency={initialCurrency} />;
}
