import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  sub: null as Record<string, unknown> | null,
  readError: null as { message: string } | null,
  writes: 0,
  create: vi.fn(),
}));

vi.mock("@/lib/auth/account", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth/account")>()),
  requireRole: async () => ({ accountId: "acc-1", userId: "u-1", role: "admin" }),
}));

vi.mock("@/lib/commercial/admin-client", () => {
  const write = async () => {
    h.writes++;
    return { error: null };
  };
  return {
    supabaseAdmin: () => ({
      from: () => ({
        select: () => ({
          eq: () => ({ maybeSingle: async () => ({ data: h.sub, error: h.readError }) }),
        }),
        upsert: write,
        insert: write,
      }),
    }),
  };
});

vi.mock("@/lib/commercial/razorpay", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/commercial/razorpay")>()),
  createRazorpaySubscription: h.create,
}));

import { POST } from "./route";

const checkout = (
  planCode: string,
  billingCycle = "monthly",
  headers: Record<string, string> = {},
  extraBody: Record<string, unknown> = {},
) =>
  POST(
    new Request("http://localhost/api/billing/checkout", {
      method: "POST",
      headers,
      body: JSON.stringify({ planCode, billingCycle, ...extraBody }),
    }),
  );

describe("POST /api/billing/checkout", () => {
  beforeEach(() => {
    h.sub = null;
    h.readError = null;
    h.writes = 0;
    h.create.mockReset().mockResolvedValue({ id: "sub_new", short_url: "https://rzp.io/i/x" });
    vi.stubEnv("RAZORPAY_KEY_ID", "k");
    vi.stubEnv("RAZORPAY_KEY_SECRET", "s");
    vi.stubEnv("RAZORPAY_PLAN_GROWTH_MONTHLY", "plan_g");
    vi.stubEnv("RAZORPAY_PLAN_AGENCY_MONTHLY", "plan_a");
  });

  const paying = { status: "active", billing_cycle: "monthly", razorpay_subscription_id: "sub_1" };

  it("returns a payment link without touching a paying customer's plan", async () => {
    h.sub = { ...paying, plan_code: "growth" };
    const res = await checkout("agency");
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ subscriptionId: "sub_new" });
    expect(h.writes).toBe(0);
  });

  it("does not start a second subscription for the plan already paid for", async () => {
    h.sub = { ...paying, plan_code: "growth", cancel_at_period_end: false };
    const res = await checkout("growth");
    expect(res.status).toBe(409);
    expect(h.create).not.toHaveBeenCalled();
  });

  it("lets a customer who cancelled renewal subscribe again", async () => {
    h.sub = { ...paying, plan_code: "growth", cancel_at_period_end: true };
    expect((await checkout("growth")).status).toBe(200);
  });

  it("does not create a subscription when the current one cannot be read", async () => {
    h.readError = { message: "timeout" };
    expect((await checkout("growth")).status).toBe(500);
    expect(h.create).not.toHaveBeenCalled();
  });

  it("derives USD plan and ignores any spoofed client amount for international visitors", async () => {
    vi.stubEnv("RAZORPAY_PLAN_GROWTH_USD", "plan_g_usd");
    const res = await checkout(
      "growth",
      "monthly",
      { "x-vercel-ip-country": "US" },
      { amount: 1, currency: "INR" },
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({
      currency: "USD",
      amount: 19,
    });
    expect(body.paymentMethodNote).toContain("UPI AutoPay is available for INR billing only");
    expect(h.create).toHaveBeenCalledWith(
      expect.objectContaining({
        planId: "plan_g_usd",
        notes: expect.objectContaining({ currency: "USD" }),
      }),
    );
  });

  it("respects desper_currency=USD cookie override and returns 503 when USD plan env is missing", async () => {
    vi.stubEnv("RAZORPAY_PLAN_GROWTH_USD", "");
    const res = await checkout("growth", "monthly", {
      "x-vercel-ip-country": "IN",
      cookie: "desper_currency=USD",
    });
    expect(res.status).toBe(503);
    const body = await res.json();
    expect(body.code).toBe("BILLING_NOT_CONFIGURED");
    expect(body.error).toContain("RAZORPAY_PLAN_GROWTH_USD");
    expect(h.create).not.toHaveBeenCalled();
  });
});
