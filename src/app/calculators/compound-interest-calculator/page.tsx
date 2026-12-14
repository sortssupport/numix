import type { Metadata } from "next";
import { createRouteMetadata } from "@/lib/seo";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { AdSlot } from "@/components/ads/AdSlot";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, ShieldCheck } from "lucide-react";
import { CompoundInterestCalculator } from "@/components/compound-interest-calculator";
import { getTool, getToolHref } from "@/lib/tools";
import { SITE_URL } from "@/lib/site";

const tool = getTool("compound-interest-calculator")!;
const canonicalPath = "/calculators/compound-interest-calculator";

export const metadata: Metadata = createRouteMetadata({
  title: "Compound Interest Calculator",
  description: "Project investment growth with yearly to daily compounding, optional recurring contributions, beginning or end-of-period timing, a year-wise table and principal versus interest chart.",
  path: canonicalPath,
});

const faqs = [
  {
    question: "What formula is used for a single deposit?",
    answer: "A = P(1 + r/n)^(nt), where P is the initial principal, r is the annual rate as a decimal, n is the number of compounding periods per year, and t is time in years.",
  },
  {
    question: "How are recurring contributions handled?",
    answer: "Contributions are added on a timeline that reconciles contribution frequency with compounding frequency. You can choose beginning-of-period or end-of-period timing. Each contribution then compounds with subsequent interest applications.",
  },
  {
    question: "Does daily compounding use 365 or 365.25 days?",
    answer: "This calculator uses 365 compounding periods per year for daily compounding. That assumption is listed with the other calculation notes.",
  },
  {
    question: "What does growth percentage mean?",
    answer: "Growth percentage = interest earned ÷ total invested principal × 100. It measures how much the invested money earned, not the CAGR of the final balance alone.",
  },
  {
    question: "Are my figures stored?",
    answer: "No. Calculations run locally in your browser. We do not store entered values or call an external API.",
  },
];

function safeJson(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function CompoundInterestCalculatorPage() {
  const relatedTools = ["interest-calculator", "emi-calculator", "savings-goal-calculator"]
    .map((slug) => getTool(slug))
    .filter((related) => related !== undefined);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    description: tool.description,
    url: `${SITE_URL}${canonicalPath}`,
    offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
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
        <Link href="/">Home</Link><ChevronRight size={14} /><Link href="/#tools">Tools</Link><ChevronRight size={14} /><span aria-current="page">Compound Interest Calculator</span>
      </nav>
      <Link href="/#tools" className="back-link"><ArrowLeft size={15} /> All tools</Link>
      <div className="tool-page-intro">
        <span className="tool-page-category">Financial</span>
        <h1>Compound Interest Calculator</h1>
        <p>Project how an investment grows with compounding and optional recurring contributions.</p>
      </div>

      <div className="tool-page-layout">
        <div className="tool-main-column">
          <CompoundInterestCalculator />
          <section className="content-card" aria-labelledby="formula-heading">
            <h2 id="formula-heading">Compound interest formula</h2>
            <p><strong>Single deposit:</strong> A = P(1 + r/n)<sup>nt</sup>.</p>
            <p><strong>Recurring contributions:</strong> each contribution is added at the beginning or end of its period, then compounds whenever interest is applied on the shared timeline.</p>
            <p><strong>Growth percentage:</strong> interest earned ÷ total invested × 100.</p>
            <div className="example-box">
              <span>EXAMPLE</span>
              <p>₹1,00,000 at 8% compounded monthly for 10 years grows to about ₹2,21,964 without contributions. Adding ₹5,000 at the end of each month raises the final value to about ₹11,36,694.</p>
            </div>
          </section>
          <section className="content-card" aria-labelledby="ci-table-heading">
            <h2 id="ci-table-heading">Compound Interest Growth Table (₹1,00,000 at 10% p.a.)</h2>
            <p>Compare how compounding frequency affects a ₹1,00,000 lump-sum investment at 10% annual interest over 5 and 10 years:</p>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr><th>Compounding Frequency</th><th>Effective Annual Rate</th><th>Value After 5 Years</th><th>Value After 10 Years</th></tr>
                </thead>
                <tbody>
                  <tr><td>Annual (1×/yr)</td><td>10.00%</td><td>₹1,61,051</td><td>₹2,59,374</td></tr>
                  <tr><td>Half-Yearly (2×/yr)</td><td>10.25%</td><td>₹1,62,889</td><td>₹2,65,330</td></tr>
                  <tr><td>Quarterly (4×/yr)</td><td>10.38%</td><td>₹1,63,862</td><td>₹2,68,506</td></tr>
                  <tr><td>Monthly (12×/yr)</td><td>10.47%</td><td>₹1,64,531</td><td>₹2,70,704</td></tr>
                </tbody>
              </table>
            </div>
          </section>
          <section className="content-card" aria-labelledby="howto-heading">
            <h2 id="howto-heading">How to use this compound interest calculator</h2>
            <ol className="howto-list">
              <li><span>1</span><p>Enter the initial principal, annual rate and investment duration.</p></li>
              <li><span>2</span><p>Choose compounding frequency. Optionally add a recurring contribution, its frequency and timing.</p></li>
              <li><span>3</span><p>Review final value, invested principal, interest, growth percentage, chart and year-wise table.</p></li>
              <li><span>4</span><p>Read the listed assumptions, then copy or reset as needed.</p></li>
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
