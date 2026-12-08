import type { MetadataRoute } from "next";
import { getToolHref, tools } from "@/lib/tools";
import { SITE_URL } from "@/lib/site";


export default function sitemap(): MetadataRoute.Sitemap {
  const toolPages: MetadataRoute.Sitemap = tools.map((tool) => ({
    url: `${SITE_URL}${getToolHref(tool.slug)}`,
    changeFrequency: "monthly",
    priority: 0.7,
  }));
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    ...toolPages,
  ];
}
