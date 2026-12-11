import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/content-page";
import { ContactForm } from "@/components/contact-form";
import { SUPPORT_EMAIL } from "@/lib/site";
import { createRouteMetadata } from "@/lib/seo";

export const metadata: Metadata = createRouteMetadata({
  title: "Contact Us",
  description: "Get in touch with the NUMIX team: ask a question, report a calculation that looks wrong, suggest a new calculator or converter, or raise a privacy concern.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <ContentPage
      path="/contact"
      schemaType="ContactPage"
      title="Contact Us"
      intro="Found a result that looks wrong, or have an idea for a new tool? We'd like to hear from you."
    >
      <section>
        <h2>Email us</h2>
        <p>The quickest way to reach us is by email at <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. You can also fill in the form below and we&apos;ll set up the email for you.</p>
        <ContactForm />
      </section>

      <section>
        <h2>Reporting a wrong result</h2>
        <p>It helps a lot if you include:</p>
        <ul>
          <li>the name of the tool,</li>
          <li>the numbers you entered and any options you picked,</li>
          <li>the result you got, and the result you expected.</li>
        </ul>
        <p>Please don&apos;t send passwords, bank details or other sensitive information. We never need them.</p>
      </section>

      <section>
        <h2>Other pages that might help</h2>
        <ul>
          <li><Link href="/about">About Us</Link>: who makes NUMIX and how the tools are built.</li>
          <li><Link href="/privacy">Privacy Policy</Link>: what happens to the numbers you type in.</li>
          <li><Link href="/disclaimer">Disclaimer</Link>: why results are estimates, not financial or medical advice.</li>
        </ul>
      </section>
    </ContentPage>
  );
}
