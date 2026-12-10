import { SITE_URL } from "@/lib/site";
import { CONTENT_UPDATED, companyPages, legalPages, siteMapPage } from "@/lib/site-pages";
import { getToolHref, tools } from "@/lib/tools";

/**
 * Split sitemaps (calculators.xml, converters.xml, pages.xml) and their index
 * (sitemap-index.xml). They list exactly the same URLs as /sitemap.xml, from
 * the same sources, so the two can never disagree.
 */

const toolPaths = tools.map((tool) => getToolHref(tool.slug));

export const childSitemaps = {
  calculators: toolPaths.filter((path) => path.startsWith("/calculators/")),
  converters: toolPaths.filter((path) => path.startsWith("/converters/")),
  pages: ["/", ...[...companyPages, ...legalPages, siteMapPage].map((page) => page.path)],
} as const;

export type ChildSitemap = keyof typeof childSitemaps;

const escapeXml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

function xmlResponse(body: string) {
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n${body}\n`, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}

export function childSitemapResponse(name: ChildSitemap) {
  const urls = childSitemaps[name]
    .map((path) => `<url>\n<loc>${escapeXml(`${SITE_URL}${path}`)}</loc>\n<lastmod>${CONTENT_UPDATED}</lastmod>\n</url>`)
    .join("\n");
  return xmlResponse(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`);
}

export function sitemapIndexResponse() {
  const entries = (Object.keys(childSitemaps) as ChildSitemap[])
    .map((name) => `<sitemap>\n<loc>${escapeXml(`${SITE_URL}/${name}.xml`)}</loc>\n<lastmod>${CONTENT_UPDATED}</lastmod>\n</sitemap>`)
    .join("\n");
  return xmlResponse(`<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</sitemapindex>`);
}
