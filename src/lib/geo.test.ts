import { describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({
  headers: vi.fn(async () => new Headers()),
  cookies: vi.fn(async () => ({ get: () => undefined })),
}));

vi.mock("geoip-country", () => ({
  lookup: (ip: string) => {
    if (ip === "49.36.0.1") return { range: [0, 0], country: "IN" };
    if (ip === "8.8.8.8") return { range: [0, 0], country: "US" };
    if (ip === "203.0.113.5") return { range: [0, 0], country: "GB" };
    return null;
  },
}));

import {
  detectCurrencyFromRequest,
  extractPublicClientIp,
  isPrivateOrReservedIp,
} from "./geo";

describe("geo IP helpers (Cloud Run & CDN parity)", () => {
  it("identifies private, loopback, link-local, CGNAT, and multicast IPs", () => {
    expect(isPrivateOrReservedIp("127.0.0.1")).toBe(true);
    expect(isPrivateOrReservedIp("10.0.0.5")).toBe(true);
    expect(isPrivateOrReservedIp("169.254.169.254")).toBe(true);
    expect(isPrivateOrReservedIp("172.16.0.1")).toBe(true);
    expect(isPrivateOrReservedIp("172.31.255.254")).toBe(true);
    expect(isPrivateOrReservedIp("192.168.1.10")).toBe(true);
    expect(isPrivateOrReservedIp("100.64.0.1")).toBe(true);
    expect(isPrivateOrReservedIp("::1")).toBe(true);
    expect(isPrivateOrReservedIp("fe80::1")).toBe(true);
    expect(isPrivateOrReservedIp("fd12:3456::1")).toBe(true);

    expect(isPrivateOrReservedIp("8.8.8.8")).toBe(false);
    expect(isPrivateOrReservedIp("49.36.0.1")).toBe(false);
    expect(isPrivateOrReservedIp("172.32.0.1")).toBe(false);
  });

  it("extracts rightmost public IP and strips ::ffff: mappings", () => {
    expect(extractPublicClientIp("8.8.8.8, 127.0.0.1, 49.36.0.1, 10.0.0.2")).toBe("49.36.0.1");
    expect(extractPublicClientIp("::ffff:203.0.113.5, 169.254.169.254")).toBe("203.0.113.5");
    expect(extractPublicClientIp("10.0.0.1, 127.0.0.1")).toBeNull();
    expect(extractPublicClientIp(null)).toBeNull();
  });

  it("prioritizes cookie override over CDN headers and x-forwarded-for", () => {
    const req = new Request("https://desper.in/", {
      headers: {
        cookie: "desper_currency=USD",
        "x-vercel-ip-country": "IN",
        "x-forwarded-for": "49.36.0.1",
      },
    });
    expect(detectCurrencyFromRequest(req)).toBe("USD");
  });

  it("supports x-client-region, cf-ipcountry, and x-vercel-ip-country", () => {
    expect(
      detectCurrencyFromRequest(new Request("https://desper.in/", { headers: { "x-client-region": "US" } })),
    ).toBe("USD");
    expect(
      detectCurrencyFromRequest(new Request("https://desper.in/", { headers: { "cf-ipcountry": "IN" } })),
    ).toBe("INR");
    expect(
      detectCurrencyFromRequest(new Request("https://desper.in/", { headers: { "x-vercel-ip-country": "GB" } })),
    ).toBe("USD");
  });

  it("falls back to rightmost public IP lookup on Cloud Run (ignoring spoofed leading IP)", () => {
    const indiaBehindSpoof = new Request("https://desper.in/", {
      headers: { "x-forwarded-for": "8.8.8.8, 49.36.0.1, 169.254.169.254" },
    });
    expect(detectCurrencyFromRequest(indiaBehindSpoof)).toBe("INR");

    const usBehindProxy = new Request("https://desper.in/", {
      headers: { "x-forwarded-for": "49.36.0.1, ::ffff:8.8.8.8, 10.0.0.1" },
    });
    expect(detectCurrencyFromRequest(usBehindProxy)).toBe("USD");

    const localOnly = new Request("http://localhost:3000/", {
      headers: { "x-forwarded-for": "127.0.0.1" },
    });
    expect(detectCurrencyFromRequest(localOnly)).toBe("INR");
  });
});
