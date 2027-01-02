import type { MetadataRoute } from "next";
import { resolveSiteUrl } from "@/lib/site-url";

/**
 * Allow search engines to index Desper's public marketing, pricing, demo,
 * solution, comparison, and help pages while disallowing authenticated
 * workspace screens, auth flows, invite tokens, internal prototypes, and APIs.
 */
export default function robots(): MetadataRoute.Robots {
  const siteUrl = resolveSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/pricing",
          "/calculator",
          "/demo",
          "/solutions",
          "/help",
          "/compare",
          "/about",
          "/privacy",
          "/terms",
          "/contact",
        ],
        disallow: [
          "/dashboard",
          "/inbox",
          "/appointments",
          "/contacts",
          "/pipelines",
          "/broadcasts",
          "/automations",
          "/flows",
          "/agents",
          "/notifications",
          "/settings",
          "/onboarding",
          "/playbooks",
          "/concepts",
          "/login",
          "/signup",
          "/forgot-password",
          "/reset-password",
          "/join",
          "/book",
          "/auth",
          "/api",
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
