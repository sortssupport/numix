import type { MetadataRoute } from "next";
import { getToolHref, tools } from "@/lib/tools";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const toolPages: MetadataRoute.Sitemap = tools.map((tool) => ({
    url: `${SITE_URL}${getToolHref(tool.slug)}`,
    changeFrequency: "monthly",
    priority: 0.7,
  }));
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    ...toolPages,
    ...["about", "contact", "privacy", "terms", "disclaimer"].map((path) => ({
      url: `${SITE_URL}/${path}`,
      changeFrequency: "yearly" as const,
      priority: 0.4,
    })),
  ];
}
