import type { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { ContentPage } from "@/components/content-page";
import { COMPANY_NAME } from "@/lib/site";
import { createRouteMetadata } from "@/lib/seo";

export const metadata: Metadata = createRouteMetadata({
  title: "About NUMIX",
  description: "Learn about NUMIX, a collection of practical calculators and converters built to make everyday decisions clearer, with privacy-conscious browser-based calculations.",
  path: "/about",
});

export default function AboutPage() {
  const organizationData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://sortstoolstack.in/#organization",
    name: COMPANY_NAME,
    url: "https://sortstoolstack.in",
    sameAs: ["https://www.instagram.com/sortstoolstack.in/"],
  };

  return (
    <>
      <BreadcrumbJsonLd name="About" path="/about" parent={null} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationData).replace(/</g, "\\u003c") }}
      />
      <ContentPage
        title="About NUMIX"
        intro="Practical calculators and converters that make everyday decisions easier to understand."
      >
        <section>
          <h2>Useful tools, clear answers</h2>
          <p>NUMIX brings together financial, everyday and unit-conversion tools in one place. Each tool explains its inputs, assumptions and calculation approach so you can understand how a result is produced.</p>
        </section>
        <section>
          <h2>Privacy by design</h2>
          <p>Calculations run locally in your browser and entered values are not stored. The Currency Converter requests public exchange-rate data from Frankfurter; your entered amount is applied in your browser and is not included in that request.</p>
        </section>
        <section>
          <h2>Part of SortsToolStack</h2>
          <p>NUMIX is part of the SortsToolStack family of practical online tools. See our <a href="/privacy">Privacy Policy</a> and <a href="/disclaimer">Disclaimer</a> for more information.</p>
        </section>
      </ContentPage>
    </>
  );
}
