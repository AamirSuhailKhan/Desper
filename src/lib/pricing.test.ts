import { describe, expect, it } from "vitest";
import {
  formatCount,
  formatPrice,
  getGeoPlanPrice,
  getPricingSubtitle,
  getUsdRazorpayPlanEnvKey,
  parseCurrencyOverride,
  resolveCurrencyFromCountry,
} from "./pricing";

describe("geo-based pricing helpers", () => {
  it("resolves INR only for India and defaults safely when header is missing", () => {
    expect(resolveCurrencyFromCountry("IN")).toBe("INR");
    expect(resolveCurrencyFromCountry("in")).toBe("INR");
    expect(resolveCurrencyFromCountry("  in  ")).toBe("INR");
    expect(resolveCurrencyFromCountry("US")).toBe("USD");
    expect(resolveCurrencyFromCountry("GB")).toBe("USD");
    expect(resolveCurrencyFromCountry("AE")).toBe("USD");
    expect(resolveCurrencyFromCountry("")).toBe("INR");
    expect(resolveCurrencyFromCountry(null)).toBe("INR");
    expect(resolveCurrencyFromCountry(undefined)).toBe("INR");
  });

  it("parses valid manual currency overrides only", () => {
    expect(parseCurrencyOverride("INR")).toBe("INR");
    expect(parseCurrencyOverride("usd")).toBe("USD");
    expect(parseCurrencyOverride("EUR")).toBeNull();
    expect(parseCurrencyOverride("")).toBeNull();
    expect(parseCurrencyOverride(null)).toBeNull();
    expect(parseCurrencyOverride(undefined)).toBeNull();
  });

  it("formats prices and customer counts for INR and USD locales", () => {
    expect(formatPrice(499, "INR")).toBe("₹499");
    expect(formatPrice(1999, "INR")).toBe("₹1,999");
    expect(formatPrice(9, "USD")).toBe("$9");
    expect(formatPrice(19, "USD")).toBe("$19");

    expect(formatCount(100_000, "INR")).toBe("1,00,000");
    expect(formatCount(100_000, "USD")).toBe("100,000");
    expect(formatCount(2_000, "INR")).toBe("2,000");
    expect(formatCount(50_000, "USD")).toBe("50,000");
  });

  it("returns exact tier prices and USD Razorpay plan env keys", () => {
    expect(getGeoPlanPrice("starter", "INR", "monthly")).toBe(499);
    expect(getGeoPlanPrice("growth", "INR", "monthly")).toBe(999);
    expect(getGeoPlanPrice("business", "INR", "monthly")).toBe(1999);
    expect(getGeoPlanPrice("agency", "INR", "monthly")).toBe(3999);

    expect(getGeoPlanPrice("starter", "USD", "monthly")).toBe(9);
    expect(getGeoPlanPrice("growth", "USD", "monthly")).toBe(19);
    expect(getGeoPlanPrice("business", "USD", "monthly")).toBe(29);
    expect(getGeoPlanPrice("agency", "USD", "monthly")).toBe(49);

    expect(getUsdRazorpayPlanEnvKey("growth", "monthly")).toBe("RAZORPAY_PLAN_GROWTH_USD");
    expect(getUsdRazorpayPlanEnvKey("agency", "annual")).toBe("RAZORPAY_PLAN_AGENCY_ANNUAL_USD");
  });

  it("returns accurate tax subtitles per currency", () => {
    expect(getPricingSubtitle("INR")).toContain("18% GST");
    expect(getPricingSubtitle("USD")).toContain("Local taxes may apply");
    expect(getPricingSubtitle("USD")).not.toContain("18% GST");
  });
});
