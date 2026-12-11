/**
 * The site's non-tool pages, in one place so generated sitemaps, the HTML site map
 * and the footer always list the same pages. Tool pages come from tools.ts.
 */
export type SitePage = { path: string; label: string; description: string };

export const companyPages: SitePage[] = [
  { path: "/about", label: "About Us", description: "Who makes NUMIX and how the tools are built." },
  { path: "/contact", label: "Contact Us", description: "Questions, feedback or a calculation to check." },
];

export const legalPages: SitePage[] = [
  { path: "/privacy", label: "Privacy Policy", description: "What happens to the numbers you enter." },
  { path: "/terms", label: "Terms of Use", description: "The rules for using this website." },
  { path: "/disclaimer", label: "Disclaimer", description: "Results are estimates, not professional advice." },
];

export const siteMapPage: SitePage = { path: "/site-map", label: "Site Map", description: "Every page on NUMIX." };

/**
 * Last date the page content changed, used for <lastmod> in generated sitemaps.
 * Update it when you change a page's content: search engines trust lastmod
 * only if it reflects real edits, so it is not set to the build time.
 */
export const CONTENT_UPDATED = "2026-12-10";
