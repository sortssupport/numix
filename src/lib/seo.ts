import type { Metadata } from "next";
import { COMPANY_NAME, SITE_NAME, SITE_URL, SUPPORT_EMAIL } from "@/lib/site";

/** Social share image (1200x630) used by every page. */
export const SHARE_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "NUMIX: free online calculators and converters for EMI, GST, income tax, salary, age, BMI and more.",
};

type RouteMetadataInput = {
  title: string;
  description: string;
  path: string;
};

function isToolPath(path: string) {
  return path.startsWith("/calculators/") || path.startsWith("/converters/");
}

function seoTitle(title: string, path: string) {
  if (title.includes("| NUMIX")) return title;
  if (path === "/") return `${title} | NUMIX Tools`;
  // About, Contact, policy pages and the site map.
  if (!isToolPath(path)) return `${title} | NUMIX Calculators & Converters`;
  const isConverter = path.startsWith("/converters/");
  const suffix = isConverter
    ? title.length <= 22
      ? " | Free Online Unit Converter | NUMIX"
      : " | Free Online Tool | NUMIX"
    : title.length <= 18
      ? " | Instant Free Online Calculator | NUMIX"
      : title.length <= 25
        ? " | Free Online Calculator | NUMIX"
        : " | Free Online Tool | NUMIX";
  return `${title}${suffix}`;
}

function seoDescription(description: string, path: string) {
  const normalized = description.replace(/\s+/g, " ").trim();
  if (normalized.length <= 155 && (normalized.length >= 135 || !isToolPath(path))) return normalized;
  if (normalized.length < 135) {
    const expanded = `${normalized} Free, instant and private.`;
    return expanded.length <= 155 ? expanded : normalized;
  }
  const shortened = normalized.slice(0, 155);
  const boundary = shortened.lastIndexOf(" ");
  const clipped = shortened.slice(0, boundary > 130 ? boundary : 155).trimEnd();
  return clipped.replace(/[.,;:!?-]+$/, "") + ".";
}

export function createRouteMetadata({ title, description, path }: RouteMetadataInput): Metadata {
  const socialTitle = seoTitle(title, path);
  const socialDescription = seoDescription(description, path);
  const url = `${SITE_URL}${path}`;
  return {
    title: { absolute: socialTitle },
    description: socialDescription,
    alternates: { canonical: path },
    openGraph: {
      title: socialTitle,
      description: socialDescription,
      url,
      siteName: SITE_NAME,
      locale: "en_IN",
      type: "website",
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: socialDescription,
      images: [SHARE_IMAGE],
    },
  };
}

export function createBreadcrumbData(name: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Tools", item: `${SITE_URL}/#tools` },
      { "@type": "ListItem", position: 3, name, item: `${SITE_URL}${path}` },
    ],
  };
}

/** Organization and WebSite data for the home page, so search engines know the site name and owner. */
export function createSiteData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: COMPANY_NAME,
        url: "https://sortstoolstack.in",
        sameAs: ["https://www.instagram.com/sortstoolstack.in/"],
        logo: `${SITE_URL}/logo.png`,
        email: SUPPORT_EMAIL,
        contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: SUPPORT_EMAIL, url: `${SITE_URL}/contact` },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        description: "Free online calculators and converters for everyday sums: EMI, GST, income tax, salary, age, BMI, units and currency.",
        inLanguage: "en-IN",
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "ItemList",
        "@id": `${SITE_URL}/#tools-list`,
        name: "NUMIX Online Calculators and Unit Converters",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "GST Calculator Online (India)", url: `${SITE_URL}/calculators/gst-calculator` },
          { "@type": "ListItem", position: 2, name: "Online Income Tax Calculator India", url: `${SITE_URL}/calculators/income-tax-calculator` },
          { "@type": "ListItem", position: 3, name: "EMI Calculator", url: `${SITE_URL}/calculators/emi-calculator` },
          { "@type": "ListItem", position: 4, name: "Salary Calculator India", url: `${SITE_URL}/calculators/salary-calculator` },
          { "@type": "ListItem", position: 5, name: "Discount Calculator in Rupees", url: `${SITE_URL}/calculators/discount-calculator` },
          { "@type": "ListItem", position: 6, name: "Weight Converter (kg to lbs)", url: `${SITE_URL}/converters/weight-converter` },
          { "@type": "ListItem", position: 7, name: "Length Converter (cm to inches)", url: `${SITE_URL}/converters/length-converter` },
          { "@type": "ListItem", position: 8, name: "Area Unit Converter (sq ft to sq m)", url: `${SITE_URL}/converters/area-converter` },
          { "@type": "ListItem", position: 9, name: "Currency Converter", url: `${SITE_URL}/converters/currency-converter` },
        ],
      },
    ],
  };
}

export type PageSchemaType = "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";

/** WebPage and breadcrumb data for the About, Contact, policy and site map pages. */
export function createPageData({ name, description, path, type }: { name: string; description: string; path: string; type: PageSchemaType }) {
  const url = `${SITE_URL}${path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": type,
        "@id": `${url}#webpage`,
        url,
        name,
        description,
        inLanguage: "en-IN",
        isPartOf: { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: SITE_NAME, url: `${SITE_URL}/` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name, item: url },
        ],
      },
    ],
  };
}
