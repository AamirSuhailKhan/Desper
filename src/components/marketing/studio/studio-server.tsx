import { detectVisitorCurrency } from "@/lib/geo";
import { StudioHomepage } from "./studio-homepage";

export async function StudioHomepageServer() {
  const initialCurrency = await detectVisitorCurrency();
  return <StudioHomepage initialCurrency={initialCurrency} />;
}
