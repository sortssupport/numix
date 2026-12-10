import type { MetadataRoute } from "next";
import { getToolHref, tools } from "@/lib/tools";
import { SITE_URL } from "@/lib/site";
import { CONTENT_UPDATED, companyPages, legalPages, siteMapPage } from "@/lib/site-pages";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = CONTENT_UPDATED;
  return [
    { url: `${SITE_URL}/`, lastModified, changeFrequency: "weekly", priority: 1 },
    ...tools.map((tool) => ({
      url: `${SITE_URL}${getToolHref(tool.slug)}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...companyPages.map((page) => ({ url: `${SITE_URL}${page.path}`, lastModified, changeFrequency: "yearly" as const, priority: 0.5 })),
    ...[...legalPages, siteMapPage].map((page) => ({ url: `${SITE_URL}${page.path}`, lastModified, changeFrequency: "yearly" as const, priority: 0.3 })),
  ];
}
