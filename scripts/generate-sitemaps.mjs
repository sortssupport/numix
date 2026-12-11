import { readdirSync, readFileSync, existsSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const outputDirectory = path.resolve(scriptDirectory, "../out");
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://numix.sortstoolstack.in").replace(/\/$/, "");
const sitePagesSource = readFileSync(path.join(scriptDirectory, "../src/lib/site-pages.ts"), "utf8");
const contentUpdated = sitePagesSource.match(/export const CONTENT_UPDATED = "(\d{4}-\d{2}-\d{2})";/)?.[1];
const trustRoutes = ["/about", "/contact", "/privacy", "/terms", "/disclaimer"];
const toolRoutes = ["calculators", "converters"].flatMap((category) => {
  const categoryDirectory = path.join(outputDirectory, category);
  return readdirSync(categoryDirectory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".html"))
    .map((entry) => `/${category}/${entry.name.slice(0, -".html".length)}`);
});
const routes = ["/", ...toolRoutes, ...trustRoutes];

if (routes.length !== 32 || new Set(routes).size !== routes.length) {
  throw new Error(`Expected 32 unique sitemap routes; found ${routes.length}.`);
}

if (!contentUpdated || Number.isNaN(Date.parse(contentUpdated))) {
  throw new Error("CONTENT_UPDATED must be a valid YYYY-MM-DD date in src/lib/site-pages.ts.");
}

for (const route of routes) {
  const htmlPath = route === "/" ? "index.html" : `${route.slice(1)}.html`;
  if (!existsSync(path.join(outputDirectory, htmlPath))) {
    throw new Error(`Cannot add ${route} to the sitemap; ${htmlPath} is missing from out/.`);
  }
}

const lastmod = contentUpdated;
const urlEntries = routes
  .map((route) => `  <url>\n    <loc>${siteUrl}${route === "/" ? "" : route}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`)
  .join("\n");
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries}\n</urlset>\n`;
const sitemapIndexXml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap>\n    <loc>${siteUrl}/sitemap-0.xml</loc>\n    <lastmod>${lastmod}</lastmod>\n  </sitemap>\n</sitemapindex>\n`;

writeFileSync(path.join(outputDirectory, "sitemap-0.xml"), sitemapXml, "utf8");
writeFileSync(path.join(outputDirectory, "sitemap-index.xml"), sitemapIndexXml, "utf8");

const oldSitemapPath = path.join(outputDirectory, "sitemap.xml");
if (existsSync(oldSitemapPath)) {
  unlinkSync(oldSitemapPath);
}

console.log(`Generated sitemap-index.xml and sitemap-0.xml with ${routes.length} canonical URLs.`);
