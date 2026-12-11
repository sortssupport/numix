import { SITE_URL } from "@/lib/site";
import { CONTENT_UPDATED, companyPages, legalPages } from "@/lib/site-pages";
import { getToolHref, tools } from "@/lib/tools";

if (SITE_URL !== "https://numix.sortstoolstack.in") {
  throw new Error("Sitemap generation requires https://numix.sortstoolstack.in as the canonical origin.");
}

const canonicalUrls = [
  SITE_URL,
  ...tools.map((tool) => `${SITE_URL}${getToolHref(tool.slug)}`),
  ...companyPages.map((page) => `${SITE_URL}${page.path}`),
  ...legalPages.map((page) => `${SITE_URL}${page.path}`),
];

if (canonicalUrls.length !== 32 || new Set(canonicalUrls).size !== canonicalUrls.length) {
  throw new Error(`Expected 32 unique sitemap URLs; found ${canonicalUrls.length}.`);
}

const escapeXml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

function xmlResponse(xml: string) {
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n${xml}\n`, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}

export function sitemapResponse() {
  const entries = canonicalUrls
    .map((url) => `  <url>\n    <loc>${escapeXml(url)}</loc>\n    <lastmod>${CONTENT_UPDATED}</lastmod>\n  </url>`)
    .join("\n");

  return xmlResponse(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>`);
}

export function sitemapIndexResponse() {
  return xmlResponse(
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap>\n    <loc>${SITE_URL}/sitemap-0.xml</loc>\n    <lastmod>${CONTENT_UPDATED}</lastmod>\n  </sitemap>\n</sitemapindex>`,
  );
}
