import type { Metadata } from "next";
import { createRouteMetadata } from "@/lib/seo";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { AdSlot } from "@/components/ads/AdSlot";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, ShieldCheck } from "lucide-react";
import { PercentageCalculator } from "@/components/percentage-calculator";
import { getTool, getToolHref } from "@/lib/tools";
import { SITE_URL } from "@/lib/site";

const tool = getTool("percentage-calculator")!;
const canonicalPath = "/calculators/percentage-calculator";

export const metadata: Metadata = createRouteMetadata({
  title: "Percentage Calculator",
  description: "Calculate percentages in eight modes: find X% of Y, reverse percentages, increase, decrease, difference, and add or subtract a percentage. Instant formulas and steps.",
  path: canonicalPath,
});

const faqs = [
  {
    question: "What can this percentage calculator do?",
    answer: "It covers eight common tasks: finding X% of Y, finding what percent X is of Y, percentage increase and decrease, percentage difference, reversing a percentage to find the original value, and adding or subtracting a percentage from a number.",
  },
  {
    question: "What happens if I divide by zero?",
    answer: "Modes that divide by a value, average or percentage reject a zero denominator and explain why the calculation cannot be completed. No infinite or blank numeric answer is shown.",
  },
  {
    question: "How is percentage difference calculated?",
    answer: "Percentage difference uses the absolute difference between two values divided by their average, then multiplied by 100. It measures how far apart the values are relative to their midpoint.",
  },
  {
    question: "How do I find an original value from a percentage?",
    answer: "If you know that a result is X% of an unknown original, original = result ÷ (X ÷ 100). For example, if 30 is 15% of a number, the original is 30 ÷ 0.15 = 200.",
  },
  {
    question: "Are my numbers stored?",
    answer: "No. Calculations run locally in your browser. We do not store entered values or calculation history.",
  },
];

function safeJson(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function PercentageCalculatorPage() {
  const relatedTools = ["discount-calculator", "gst-calculator", "bmi-calculator"]
    .map((slug) => getTool(slug))
    .filter((related) => related !== undefined);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    description: tool.description,
    url: `${SITE_URL}${canonicalPath}`,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };
  const faqStructuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return (
    <main className="tool-page page-width">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(structuredData) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(faqStructuredData) }} />
      <BreadcrumbJsonLd name={tool.name} path={canonicalPath} />
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link><ChevronRight size={14} /><Link href="/#tools">Tools</Link><ChevronRight size={14} /><span aria-current="page">Percentage Calculator</span>
      </nav>
      <Link href="/#tools" className="back-link"><ArrowLeft size={15} /> All tools</Link>
      <div className="tool-page-intro">
        <span className="tool-page-category">Everyday</span>
        <h1>Percentage Calculator</h1>
        <p>Solve common percentage problems with an instant formula, calculation steps and final answer.</p>
      </div>

      <div className="tool-page-layout">
        <div className="tool-main-column">
          <PercentageCalculator />
          <section className="content-card" aria-labelledby="formula-heading">
            <h2 id="formula-heading">Formulas for every mode</h2>
            <p><strong>X% of Y:</strong> (X ÷ 100) × Y</p>
            <p><strong>X is what % of Y:</strong> (X ÷ Y) × 100</p>
            <p><strong>Increase / decrease:</strong> (|new − original| ÷ original) × 100</p>
            <p><strong>Difference:</strong> (|A − B| ÷ ((A + B) ÷ 2)) × 100</p>
            <p><strong>Original value:</strong> result ÷ (percentage ÷ 100)</p>
            <p><strong>Add / subtract percentage:</strong> number × (1 ± percentage ÷ 100)</p>
            <div className="example-box">
              <span>EXAMPLE</span>
              <p>15% of 200 is 30. 30 is 15% of 200. Raising 80 to 100 is a 25% increase. Adding 15% to 200 gives 230.</p>
            </div>
          </section>
          <section className="content-card" aria-labelledby="pct-table-heading">
            <h2 id="pct-table-heading">Quick Percentage &amp; Fraction Reference Table</h2>
            <p>Common percentage-to-decimal and fraction equivalents for fast mental math and worked rupee examples:</p>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr><th>Percentage</th><th>Decimal</th><th>Fraction</th><th>Value of ₹2,000</th></tr>
                </thead>
                <tbody>
                  <tr><td>5%</td><td>0.05</td><td>1 / 20</td><td>₹100</td></tr>
                  <tr><td>10%</td><td>0.10</td><td>1 / 10</td><td>₹200</td></tr>
                  <tr><td>15%</td><td>0.15</td><td>3 / 20</td><td>₹300</td></tr>
                  <tr><td>20%</td><td>0.20</td><td>1 / 5</td><td>₹400</td></tr>
                  <tr><td>25%</td><td>0.25</td><td>1 / 4</td><td>₹500</td></tr>
                  <tr><td>50%</td><td>0.50</td><td>1 / 2</td><td>₹1,000</td></tr>
                </tbody>
              </table>
            </div>
            <div className="example-box"><span>WORKED EXAMPLE</span><p><strong>Percentage Increase:</strong> A salary rising from ₹40,000 to ₹46,000 is an increase of (6,000 ÷ 40,000) × 100 = 15%.</p></div>
            <p><strong>Common everyday percentage scenarios:</strong> Use X% of Y for tips, commissions, and tax estimates; use percentage increase or decrease for salary hikes, rent revisions, and stock price changes; and use reverse percentage when you know the final price after a markup or discount and need to recover the original base amount.</p>
          </section>
          <section className="content-card" aria-labelledby="howto-heading">
            <h2 id="howto-heading">How to use this percentage calculator</h2>
            <ol className="howto-list">
              <li><span>1</span><p>Choose one of the eight calculation modes.</p></li>
              <li><span>2</span><p>Enter the values for that mode. Example numbers are loaded automatically and can be edited.</p></li>
              <li><span>3</span><p>Read the formula, step-by-step calculation and final answer as they update.</p></li>
              <li><span>4</span><p>Copy the calculation or reset to the default example.</p></li>
            </ol>
          </section>
          <section className="content-card faq-section" aria-labelledby="faq-heading">
            <h2 id="faq-heading">Frequently asked questions</h2>
            {faqs.map((faq) => (
              <details className="faq-item" key={faq.question}>
                <summary>{faq.question}<ChevronRight size={17} /></summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </section>
        </div>
        <aside className="tool-aside">
          <div className="aside-privacy">
            <span className="aside-check"><ShieldCheck size={18} /></span>
            <strong>Private by design</strong>
            <p>Your calculations are processed locally in your browser. We do not store your entered values or calculation history.</p>
          </div>
          <div className="aside-links">
            <h2>Related tools</h2>
            {relatedTools.map((related) => (
              <Link href={getToolHref(related.slug)} key={related.slug}>
                <span>{related.name}</span>
                <ArrowRight size={15} />
              </Link>
            ))}
          </div>
          <AdSlot slot="sidebar" />
        </aside>
      </div>
    </main>
  );
}
