import type { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { ContentPage } from "@/components/content-page";
import { SUPPORT_EMAIL } from "@/lib/site";
import { createRouteMetadata } from "@/lib/seo";

export const metadata: Metadata = createRouteMetadata({
  title: "Contact NUMIX",
  description: "Contact the NUMIX team with questions, feedback, accessibility concerns or corrections about a calculator, converter, privacy practice or calculation.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <BreadcrumbJsonLd name="Contact" path="/contact" parent={null} />
      <ContentPage
        title="Contact NUMIX"
        intro="Questions, feedback or a correction to suggest? We welcome your message."
      >
        <section>
          <h2>Email support</h2>
          <p>For general questions, calculation feedback, privacy requests or accessibility issues, email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>
          <p>When reporting a calculation issue, include the tool name, the inputs that reproduce it and the expected result. Please do not send sensitive personal or financial information.</p>
        </section>
      </ContentPage>
    </>
  );
}
