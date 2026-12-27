import type { MetadataRoute } from "next";
import { SOLUTIONS_CATALOG } from "@/lib/commercial/catalogs";
import { COMPETITOR_BENCHMARKS } from "@/lib/commercial/competitor-benchmarks";
import { COMPETITOR_DOSSIERS } from "@/lib/commercial/competitor-research";
import { resolveSiteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = resolveSiteUrl();

  const staticPaths = [
    { path: "/", priority: 1.0 },
    { path: "/pricing", priority: 0.9 },
    { path: "/calculator", priority: 0.9 },
    { path: "/demo", priority: 0.9 },
    { path: "/solutions", priority: 0.8 },
    { path: "/compare", priority: 0.8 },
    { path: "/help", priority: 0.7 },
    { path: "/about", priority: 0.6 },
    { path: "/privacy", priority: 0.4 },
    { path: "/terms", priority: 0.4 },
    { path: "/contact", priority: 0.5 },
  ];

  const solutionEntries = SOLUTIONS_CATALOG.map((vertical) => ({
    url: `${siteUrl}/solutions/${vertical.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const compareSlugs = Array.from(
    new Set<string>([
      ...COMPETITOR_DOSSIERS.map((d) => d.slug),
      ...COMPETITOR_BENCHMARKS.map((c) => c.slug),
    ]),
  );
  const compareEntries = compareSlugs.map((slug) => ({
    url: `${siteUrl}/compare/${slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [
    ...staticPaths.map(({ path, priority }) => ({
      url: `${siteUrl}${path}`,
      changeFrequency: "weekly" as const,
      priority,
    })),
    ...solutionEntries,
    ...compareEntries,
  ];
}
