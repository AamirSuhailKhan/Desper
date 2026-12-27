/**
 * Server-only geo & currency detection helpers (Next.js 16 async headers/cookies).
 * Import only from Server Components or Route Handlers.
 *
 * Priority order:
 *   1. Manual override cookie (`desper_currency` = 'INR' | 'USD')
 *   2. Hosting / CDN country headers (`x-client-region`, `cf-ipcountry`, `x-vercel-ip-country`)
 *   3. Rightmost public IP from `x-forwarded-for` resolved offline via `geoip-country`
 *      (for Google Cloud Run or standalone Node deployments without CDN country headers)
 *   4. Default `'INR'` (e.g., localhost dev or private IP)
 */
import net from "node:net";
import { cookies, headers } from "next/headers";
import * as geoip from "geoip-country";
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

function normalizeCandidateIp(raw: string): string | null {
  let candidate = raw.trim();
  if (!candidate) return null;

  // Strip surrounding brackets from IPv6 literals, e.g. `[2001:db8::1]:443`.
  if (candidate.startsWith("[")) {
    const closeIdx = candidate.indexOf("]");
    if (closeIdx === -1) return null;
    candidate = candidate.slice(1, closeIdx);
  } else if (candidate.includes(".") && candidate.includes(":")) {
    // Handle IPv4-mapped IPv6 (`::ffff:203.0.113.5`) vs IPv4:port (`203.0.113.5:8080`).
    const lower = candidate.toLowerCase();
    if (lower.startsWith("::ffff:")) {
      candidate = candidate.slice(7);
    } else if (net.isIP(candidate) === 0) {
      const lastColon = candidate.lastIndexOf(":");
      candidate = candidate.slice(0, lastColon);
    }
  }

  // Strip IPv6 zone identifier if present.
  const zoneIdx = candidate.indexOf("%");
  if (zoneIdx !== -1) candidate = candidate.slice(0, zoneIdx);

  if (candidate.toLowerCase().startsWith("::ffff:")) {
    candidate = candidate.slice(7);
  }

  return net.isIP(candidate) !== 0 ? candidate : null;
}

export function isPrivateOrReservedIp(ip: string): boolean {
  const family = net.isIP(ip);
  if (family === 4) {
    const parts = ip.split(".").map((n) => Number.parseInt(n, 10));
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
      return true;
    }
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // RFC 6598 CGNAT
    if (a === 169 && b === 254) return true; // Link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a >= 224) return true; // Multicast & reserved
    return false;
  }

  if (family === 6) {
    const lower = ip.toLowerCase();
    if (lower === "::" || lower === "::1") return true;
    if (lower.startsWith("fc") || lower.startsWith("fd")) return true; // Unique local fc00::/7
    if (/^fe[89ab]/.test(lower)) return true; // Link-local fe80::/10
    if (lower.startsWith("ff")) return true; // Multicast ff00::/8
    return false;
  }

  return true;
}

/**
 * Picks the rightmost public IP from `x-forwarded-for` so a spoofed leading
 * hop (e.g. `X-Forwarded-For: 8.8.8.8, 127.0.0.1, 49.36.0.1`) cannot fake
 * another country's pricing.
 */
export function extractPublicClientIp(forwardedFor: string | null): string | null {
  if (!forwardedFor) return null;
  const hops = forwardedFor.split(",");
  for (let i = hops.length - 1; i >= 0; i--) {
    const normalized = normalizeCandidateIp(hops[i]);
    if (normalized && !isPrivateOrReservedIp(normalized)) {
      return normalized;
    }
  }
  return null;
}

function lookupCountryFromIp(ip: string): string | null {
  try {
    const hit = geoip.lookup(ip);
    return hit?.country?.trim().toUpperCase() || null;
  } catch {
    return null;
  }
}

interface HeaderReader {
  get(name: string): string | null;
}

function detectCountryFromHeaders(headerReader: HeaderReader): string | null {
  const headerCountry =
    headerReader.get("x-client-region")?.trim() ||
    headerReader.get("cf-ipcountry")?.trim() ||
    headerReader.get("x-vercel-ip-country")?.trim() ||
    null;

  if (headerCountry && headerCountry.toUpperCase() !== "XX") {
    return headerCountry;
  }

  const publicIp = extractPublicClientIp(headerReader.get("x-forwarded-for"));
  if (!publicIp) return null;
  return lookupCountryFromIp(publicIp);
}

export function detectCurrencyFromRequest(request: Request): SupportedCurrency {
  const override = parseCurrencyOverride(
    readCookieValue(request.headers.get("cookie"), CURRENCY_COOKIE_NAME),
  );
  if (override) return override;

  return resolveCurrencyFromCountry(detectCountryFromHeaders(request.headers));
}

export async function detectVisitorCurrency(): Promise<SupportedCurrency> {
  const [headerStore, cookieStore] = await Promise.all([headers(), cookies()]);

  const override = parseCurrencyOverride(cookieStore.get(CURRENCY_COOKIE_NAME)?.value);
  if (override) return override;

  return resolveCurrencyFromCountry(detectCountryFromHeaders(headerStore));
}
