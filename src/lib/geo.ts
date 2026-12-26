/**
 * Server-only geo & currency detection helpers (Next.js 16 async headers/cookies).
 * Import only from Server Components or Route Handlers.
 *
 * Priority order:
 *   1. Manual override cookie (`desper_currency` = 'INR' | 'USD')
 *   2. Vercel edge geo header (`x-vercel-ip-country`)
 *   3. Cloudflare fallback header (`cf-ipcountry`)
 *   4. Default `'INR'` (e.g., localhost dev)
 */
import { cookies, headers } from "next/headers";
import {
  CURRENCY_COOKIE_NAME,
  parseCurrencyOverride,
  resolveCurrencyFromCountry,
  type SupportedCurrency,
} from "@/lib/pricing";

function readCookieValue(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    const key = part.slice(0, eq).trim();
    if (key === name) {
      try {
        return decodeURIComponent(part.slice(eq + 1).trim());
      } catch {
        return part.slice(eq + 1).trim();
      }
    }
  }
  return null;
}

export function detectCurrencyFromRequest(request: Request): SupportedCurrency {
  const override = parseCurrencyOverride(
    readCookieValue(request.headers.get("cookie"), CURRENCY_COOKIE_NAME),
  );
  if (override) return override;

  const country =
    request.headers.get("x-vercel-ip-country") ??
    request.headers.get("cf-ipcountry");
  return resolveCurrencyFromCountry(country);
}

export async function detectVisitorCurrency(): Promise<SupportedCurrency> {
  const [headerStore, cookieStore] = await Promise.all([headers(), cookies()]);

  const override = parseCurrencyOverride(cookieStore.get(CURRENCY_COOKIE_NAME)?.value);
  if (override) return override;

  const country =
    headerStore.get("x-vercel-ip-country") ??
    headerStore.get("cf-ipcountry");
  return resolveCurrencyFromCountry(country);
}
