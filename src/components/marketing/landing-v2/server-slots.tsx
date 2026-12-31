import { detectVisitorCurrency } from "@/lib/geo";
import { CompareAndFooter } from "./compare-and-footer";
import { PricingAndCalculator } from "./pricing-and-calculator";

export async function LandingV2PricingServer() {
  const initialCurrency = await detectVisitorCurrency();
  return <PricingAndCalculator initialCurrency={initialCurrency} />;
}

export async function LandingV2CompareServer() {
  const initialCurrency = await detectVisitorCurrency();
  return <CompareAndFooter initialCurrency={initialCurrency} />;
}
