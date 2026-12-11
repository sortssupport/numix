import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard";
import { JsonLd } from "@/components/json-ld";
import { createRouteMetadata, createSiteData } from "@/lib/seo";

export const metadata: Metadata = createRouteMetadata({
  title: "Free Online Calculators & Converters",
  description: "Fast, accurate and free online calculators for everyday life. Explore financial calculators, everyday tools and unit converters. Private by design.",
  path: "/",
});

export default function Home() {
  return (
    <>
      <JsonLd data={createSiteData()} />
      <Dashboard />
    </>
  );
}
