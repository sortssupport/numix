import type { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { ContentPage } from "@/components/content-page";
import { createRouteMetadata } from "@/lib/seo";

export const metadata: Metadata = createRouteMetadata({
  title: "Calculator Disclaimer",
  description: "Important limitations for NUMIX financial, health, date and math calculations. Results are estimates for general information, not professional advice.",
  path: "/disclaimer",
});

export default function DisclaimerPage() {
  return (
    <>
      <BreadcrumbJsonLd name="Calculator Disclaimer" path="/disclaimer" parent={null} />
      <ContentPage
        title="Calculator Disclaimer"
        intro="Check the assumptions and verify important results before making decisions."
      >
        <section>
          <h2>Financial calculations</h2>
          <p>Loan, EMI, savings, salary, tax, interest, GST, discount and electricity estimates use the inputs and assumptions presented in each tool. Tax rules, fees, rates and tariffs can change and may differ by person, product, location or provider. Verify current figures with an appropriately qualified professional or official source.</p>
        </section>
        <section>
          <h2>Health calculations</h2>
          <p>BMI is a screening measure and is not a diagnosis. It may not be appropriate for every person, age or health context. Consult a qualified healthcare professional for advice about an individual’s health.</p>
        </section>
        <section>
          <h2>Math and conversion results</h2>
          <p>Results depend on valid inputs, selected units, rounding and the conventions described on each page. Currency rates are indicative reference rates, not a guaranteed transaction quote. Confirm precision and units before using results in safety-critical or commercial settings.</p>
        </section>
        <section>
          <h2>No professional advice</h2>
          <p>NUMIX content is provided for general information only and does not replace professional financial, tax, medical, legal or engineering advice.</p>
        </section>
      </ContentPage>
    </>
  );
}
