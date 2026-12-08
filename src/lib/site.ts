export const SITE_NAME = "NUMIX";

/** Legal owner shown in the copyright notice. */
export const COMPANY_NAME = "SortsToolStack";
export const COPYRIGHT_YEAR = 2026;

export const SUPPORT_EMAIL = "sortssupport@gmail.com";

/**
 * Canonical origin used for metadata, structured data, sitemap.xml and robots.txt.
 * Set NEXT_PUBLIC_SITE_URL to the production HTTPS origin when deploying.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
