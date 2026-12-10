import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/content-page";
import { createRouteMetadata } from "@/lib/seo";

export const metadata: Metadata = createRouteMetadata({
  title: "Terms of Use",
  description: "Review the terms for using NUMIX calculators and converters, including informational results, acceptable use, intellectual property and service availability.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <ContentPage
      path="/terms"
      title="Terms of Use"
      intro="By using NUMIX, you agree to use the site responsibly and understand the limits described here."
    >
      <section>
        <h2>Informational tools</h2>
        <p>NUMIX provides general-purpose calculators and converters for informational and educational use. Results depend on the inputs, assumptions and rates shown by each tool; they are not professional, legal, tax, investment, medical or financial advice.</p>
      </section>
      <section>
        <h2>Your use of the site</h2>
        <p>Do not misuse the site, interfere with its operation or use it in a way that violates applicable law. You are responsible for checking inputs, assumptions and results before relying on them.</p>
      </section>
      <section>
        <h2>Availability and changes</h2>
        <p>Tools and content may be updated, changed or temporarily unavailable. NUMIX is provided without a guarantee that every result will be error-free or suitable for a particular purpose.</p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>Questions about these terms can be sent through our <Link href="/contact">Contact Us page</Link>.</p>
      </section>
    </ContentPage>
  );
}
