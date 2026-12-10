import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/content-page";
import { createRouteMetadata } from "@/lib/seo";
import { COMPANY_NAME, SUPPORT_EMAIL } from "@/lib/site";
import { countForFilter, tools } from "@/lib/tools";

export const metadata: Metadata = createRouteMetadata({
  title: "About Us",
  description: "NUMIX is a free set of calculators and converters for everyday sums: loan EMIs, GST, salary, age, unit conversions and more. Here is who makes it and how.",
  path: "/about",
});

const toolGroups = [
  { label: "Money and finance", count: countForFilter("Financial"), example: "EMI, GST, income tax, salary, loans and savings", href: "/#calculators" },
  { label: "Everyday sums", count: countForFilter("Everyday"), example: "age, BMI, dates, time, speed and percentages", href: "/#calculators" },
  { label: "Converters", count: countForFilter("Converters & Utilities"), example: "currency, length, weight, temperature and more", href: "/#converters" },
];

export default function AboutPage() {
  return (
    <ContentPage
      path="/about"
      schemaType="AboutPage"
      title="About Us"
      intro="NUMIX is a free set of calculators and converters for the sums that come up in everyday life."
    >
      <section>
        <h2>Why we made NUMIX</h2>
        <p>Working out a loan EMI, the GST on a bill or your take-home salary shouldn&apos;t mean sitting through pop-ups, sign-up forms or a page full of adverts. We wanted one place where you type in your numbers and get a clear answer, with an explanation of how it was worked out.</p>
        <p>Most tools are built with India in mind, so amounts are in rupees and the tax and GST calculators follow Indian rules. The converters work for anyone.</p>
      </section>

      <section>
        <h2>What you&apos;ll find here</h2>
        <p>There are {tools.length} tools at the moment:</p>
        <ul className="about-groups">
          {toolGroups.map((group) => (
            <li key={group.label}>
              <Link href={group.href}><strong>{group.count}</strong> {group.label}</Link>
              <span>{group.example}</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>How we build each tool</h2>
        <ul>
          <li><strong>We show our working.</strong> Each tool explains the formula it uses and walks through an example.</li>
          <li><strong>We state our assumptions.</strong> If a result depends on a rule, such as the tax year or how a leap-year birthday is counted, the page says which one it uses.</li>
          <li><strong>We test against known answers.</strong> Calculations are checked against worked examples before a change goes live.</li>
          <li><strong>We want to hear about mistakes.</strong> If you spot a wrong result, <Link href="/contact">tell us</Link> and we&apos;ll look into it.</li>
        </ul>
      </section>

      <section>
        <h2>Your numbers stay with you</h2>
        <p>Every calculation runs in your browser. We don&apos;t ask you to sign in, and we don&apos;t save what you type. The only tool that goes online is the Currency Converter, which downloads the latest exchange rates. The amount you enter is never sent. Our <Link href="/privacy">Privacy Policy</Link> has the details.</p>
      </section>

      <section>
        <h2>Who we are</h2>
        <p>NUMIX is made by {COMPANY_NAME}, which builds free, practical tools for the web. You can find our other projects on the <a href="https://sortstoolstack.in" target="_blank" rel="noopener">{COMPANY_NAME} hub</a>.</p>
        <p>Questions or ideas for a new tool? Write to us at <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> or use the <Link href="/contact">contact page</Link>.</p>
      </section>
    </ContentPage>
  );
}
