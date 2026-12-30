import { describe, expect, it } from "vitest";
import {
  DEFAULT_USD_TO_INR_FX_RATE,
  canAttributeReferral,
  computeReferralCommissionPaise,
  generateReferralCode,
  isValidReferralCode,
  normalizeInvoiceAmountToPaise,
} from "./referrals";

describe("agency referral helpers", () => {
  it("generates valid codes, blocks self-referrals, and computes 20% recurring commission", () => {
    const code = generateReferralCode("123e4567-e89b-12d3-a456-426614174000");
    expect(code.startsWith("DESPER-")).toBe(true);
    expect(isValidReferralCode(code)).toBe(true);
    expect(isValidReferralCode("bad code!")).toBe(false);

    expect(canAttributeReferral("acc-a", "acc-a")).toBe(false);
    expect(canAttributeReferral("acc-a", "acc-b")).toBe(true);

    expect(computeReferralCommissionPaise(99_900, 20)).toBe(19_980);
    expect(computeReferralCommissionPaise(399_900, 20)).toBe(79_980);
    expect(computeReferralCommissionPaise(-100, 20)).toBe(0);
  });

  it("keeps INR paise untouched and converts USD cents to INR paise for commission ledger", () => {
    const inr = normalizeInvoiceAmountToPaise(99_900, "INR");
    expect(inr).toEqual({ amountPaise: 99_900, sourceCurrency: "INR", converted: false });
    expect(computeReferralCommissionPaise(inr.amountPaise, 20)).toBe(19_980);

    // $19 = 1900 cents -> 1900 * 85 = 161,500 paise (₹1,615) -> 20% = 32,300 paise (₹323)
    const usd = normalizeInvoiceAmountToPaise(1_900, "USD", DEFAULT_USD_TO_INR_FX_RATE);
    expect(usd).toEqual({ amountPaise: 161_500, sourceCurrency: "USD", converted: true });
    expect(computeReferralCommissionPaise(usd.amountPaise, 20)).toBe(32_300);

    const customUsd = normalizeInvoiceAmountToPaise(1_900, "usd", 84);
    expect(customUsd).toEqual({ amountPaise: 159_600, sourceCurrency: "USD", converted: true });

    expect(normalizeInvoiceAmountToPaise(0, "USD")).toEqual({
      amountPaise: 0,
      sourceCurrency: "INR",
      converted: false,
    });
  });
});
