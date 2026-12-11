import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/content-page";
import { createRouteMetadata } from "@/lib/seo";
import { companyPages, legalPages } from "@/lib/site-pages";
import { getToolHref, tools, type ToolCategory } from "@/lib/tools";

export const metadata: Metadata = createRouteMetadata({
  title: "Site Map",
  description: "Every page on NUMIX in one list: all calculators and converters, plus the About Us, Contact Us, Privacy Policy, Terms of Use and Disclaimer pages.",
  path: "/site-map",
});

const toolSections: { heading: string; category: ToolCategory }[] = [
  { heading: "Money and finance", category: "Financial" },
  { heading: "Everyday calculators", category: "Everyday" },
  { heading: "Converters", category: "Converters & Utilities" },
];

export default function SiteMapPage() {
  return (
    <ContentPage path="/site-map" schemaType="CollectionPage" title="Site Map" intro="Every page on NUMIX, in one list.">
      {toolSections.map((section) => (
        <section key={section.category}>
          <h2>{section.heading}</h2>
          <ul className="site-map-list">
            {tools
              .filter((tool) => tool.category === section.category)
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((tool) => <li key={tool.slug}><Link href={getToolHref(tool.slug)}>{tool.name}</Link></li>)}
          </ul>
        </section>
      ))}
      <section>
        <h2>About NUMIX</h2>
        <ul className="site-map-list">
          <li><Link href="/">Home</Link></li>
          {[...companyPages, ...legalPages].map((page) => <li key={page.path}><Link href={page.path}>{page.label}</Link></li>)}
        </ul>
      </section>
    </ContentPage>
  );
}
