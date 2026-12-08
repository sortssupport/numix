import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Everyday Calculators & Converters",
  description: "Fast, accurate and free online calculators for everyday life. Explore financial calculators, everyday tools and unit converters—private by design.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Everyday Calculators & Converters | NUMIX",
    description: "Fast, accurate and free online calculators for everyday life. Private by design.",
    type: "website",
    siteName: SITE_NAME,
  },
};

export default function Home() {
  return <Dashboard />;
}
