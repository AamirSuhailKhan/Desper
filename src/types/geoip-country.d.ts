declare module "geoip-country" {
  export interface LookupResult {
    range: [number, number];
    country: string;
    name?: string;
    metro?: number;
  }

  export function lookup(ip: string): LookupResult | null;
}
