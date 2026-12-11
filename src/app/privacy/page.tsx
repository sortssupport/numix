import type { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { ContentPage } from "@/components/content-page";
import { SUPPORT_EMAIL } from "@/lib/site";
import { createRouteMetadata } from "@/lib/seo";

export const metadata: Metadata = createRouteMetadata({
  title: "Privacy Policy",
  description: "Read how NUMIX handles privacy: calculator inputs stay in your browser, no account is required, and the Currency Converter requests public exchange rates.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <>
      <BreadcrumbJsonLd name="Privacy Policy" path="/privacy" parent={null} />
      <ContentPage
        title="Privacy Policy"
        intro="This policy describes the information handled when you use NUMIX."
      >
        <section>
          <h2>Calculator and converter inputs</h2>
          <p>Calculations and conversions run locally in your browser. NUMIX does not send entered values to its own server, save them to an account, or store your calculation history. The recently used tools list is kept in page-session memory only.</p>
        </section>
        <section>
          <h2>Currency Converter rates</h2>
          <p>The Currency Converter fetches public currency lists and exchange-rate data directly from Frankfurter in your browser. Only currency codes are requested; your amount is applied locally and is not sent to the rate provider. If the provider is unavailable, the converter uses a bundled, dated indicative fallback.</p>
        </section>
        <section>
          <h2>Cookies and analytics</h2>
          <p>NUMIX does not require an account or store calculator inputs in browser storage. Analytics and advertising scripts are not loaded unless an AdSense client ID is configured. If ads are enabled, Google and its partners may use cookies or similar technologies as described in their privacy policies; applicable consent requirements must be met for the regions where ads are served.</p>
        </section>
        <section>
          <h2>Questions</h2>
          <p>For privacy questions, contact <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>
        </section>
      </ContentPage>
    </>
  );
}
