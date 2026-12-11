import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "@/lib/site";

type RouteMetadataInput = {
  title: string;
  description: string;
  path: string;
};

function seoTitle(title: string, path: string) {
  if (path === "/") return `${title} | NUMIX Tools`;
  if (!path.startsWith("/calculators/") && !path.startsWith("/converters/")) {
    const trustSuffix: Record<string, string> = {
      "/about": " | NUMIX: Our Mission, Tools and Privacy",
      "/contact": " | NUMIX: Contact and Support for Free Tools",
      "/privacy": " | NUMIX Data and Privacy Information",
      "/terms": " | NUMIX: Website Terms and Conditions of Use",
      "/disclaimer": " | NUMIX Important Use Guidance",
    };
    return `${title}${trustSuffix[path] ?? " | NUMIX"}`;
  }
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

function seoDescription(description: string) {
  const normalized = description.replace(/\s+/g, " ").trim();
  if (normalized.length >= 140 && normalized.length <= 160) return normalized;
  if (normalized.length < 140) {
    const expanded = `${normalized} Free to use, with results shown instantly in your browser.`;
    return expanded.length <= 160 ? expanded : `${expanded.slice(0, 157).trimEnd()}...`;
  }
  const shortened = normalized.slice(0, 157);
  const boundary = shortened.lastIndexOf(" ");
  const clipped = shortened.slice(0, boundary > 140 ? boundary : 157).trimEnd();
  return `${clipped.replace(/[.,;:!?-]+$/, "")}...`;
}

export function createRouteMetadata({ title, description, path }: RouteMetadataInput): Metadata {
  const socialTitle = seoTitle(title, path);
  const socialDescription = seoDescription(description);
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
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: socialDescription,
    },
  };
}

export type BreadcrumbParent = {
  name: string;
  path: string;
};

export function createBreadcrumbData(
  name: string,
  path: string,
  parent: BreadcrumbParent | null = { name: "Tools", path: "/#tools" },
) {
  const itemListElement = [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
  ];

  if (parent) {
    itemListElement.push({
      "@type": "ListItem",
      position: itemListElement.length + 1,
      name: parent.name,
      item: `${SITE_URL}${parent.path}`,
    });
  }

  itemListElement.push({
    "@type": "ListItem",
    position: itemListElement.length + 1,
    name,
    item: `${SITE_URL}${path}`,
  });

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement,
  };
}
