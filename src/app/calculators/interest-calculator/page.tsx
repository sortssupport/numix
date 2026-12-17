import type { Metadata } from "next";
import { createRouteMetadata } from "@/lib/seo";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { AdSlot } from "@/components/ads/AdSlot";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, ShieldCheck } from "lucide-react";
import { InterestCalculator } from "@/components/interest-calculator";
import { DAY_COUNT_CONVENTION } from "@/lib/interest-calculator";
import { getTool, getToolHref } from "@/lib/tools";
import { SITE_URL } from "@/lib/site";

const tool = getTool("interest-calculator")!;
const canonicalPath = "/calculators/interest-calculator";

export const metadata: Metadata = createRouteMetadata({
  title: "Simple Interest Calculator",
  description: "Calculate simple interest in rupees for investments or borrowing. Supports days, months or years with an Actual/365 day-count convention. No compounding.",
  path: canonicalPath,
});

const faqs = [
  {
    question: "What formula does this calculator use?",
    answer: "Simple Interest = (Principal × Rate × Time) ÷ 100, where Rate is the annual percentage rate and Time is expressed in years after converting days or months.",
  },
  {
    question: "How are days and months converted?",
    answer: `${DAY_COUNT_CONVENTION.description} Years are used as entered.`,
  },
  {
    question: "Does this include compound interest?",
    answer: "No. This tool calculates simple interest only. Use the compound interest calculator when interest is added to the principal periodically.",
  },
  {
    question: "What is the difference between investment and borrowing modes?",
    answer: "The mathematics is the same. Investment mode labels the result as interest earned; borrowing mode labels it as interest payable. Example values differ for each case.",
  },
  {
    question: "Are my numbers stored?",
    answer: "No. Calculations run locally in your browser. We do not store entered values or call an external API.",
  },
];

function safeJson(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function InterestCalculatorPage() {
  const relatedTools = ["compound-interest-calculator", "emi-calculator", "loan-calculator"]
    .map((slug) => getTool(slug))
    .filter((related) => related !== undefined);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Simple Interest Calculator",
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
        <Link href="/">Home</Link><ChevronRight size={14} /><Link href="/#tools">Tools</Link><ChevronRight size={14} /><span aria-current="page">Simple Interest Calculator</span>
      </nav>
      <Link href="/#tools" className="back-link"><ArrowLeft size={15} /> All tools</Link>
      <div className="tool-page-intro">
        <span className="tool-page-category">Financial</span>
        <h1>Simple Interest Calculator</h1>
        <p>Calculate interest earned or payable without compounding, using days, months or years.</p>
      </div>

      <div className="tool-page-layout">
        <div className="tool-main-column">
          <InterestCalculator />
          <section className="content-card" aria-labelledby="formula-heading">
            <h2 id="formula-heading">Simple interest formula</h2>
            <p>Simple Interest = (Principal × Rate × Time) ÷ 100.</p>
            <p>Total amount = Principal + Simple Interest.</p>
            <p><strong>Time conversion ({DAY_COUNT_CONVENTION.label}):</strong> years as entered; months ÷ 12; days ÷ 365. Leap days are not weighted separately. This tool never compounds interest.</p>
            <div className="example-box">
              <span>EXAMPLE</span>
              <p>Investment: ₹1,00,000 at 7.5% for 2 years → interest ₹15,000; total ₹1,15,000. Borrowing: ₹50,000 at 12% for 18 months → time = 1.5 years; interest ₹9,000; total ₹59,000.</p>
            </div>
          </section>
          <section className="content-card" aria-labelledby="si-table-heading">
            <h2 id="si-table-heading">Simple Interest Quick-Reference Table (₹1,00,000 Principal)</h2>
            <p>See how simple interest grows over 1, 3, and 5 years at common annual interest rates on a ₹1,00,000 principal (without compounding):</p>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr><th>Annual Rate</th><th>1 Year Interest</th><th>3 Years Interest</th><th>5 Years Interest</th><th>Total After 5 Years</th></tr>
                </thead>
                <tbody>
                  <tr><td>6.0% p.a.</td><td>₹6,000</td><td>₹18,000</td><td>₹30,000</td><td>₹1,30,000</td></tr>
                  <tr><td>7.5% p.a.</td><td>₹7,500</td><td>₹22,500</td><td>₹37,500</td><td>₹1,37,500</td></tr>
                  <tr><td>9.0% p.a.</td><td>₹9,000</td><td>₹27,000</td><td>₹45,000</td><td>₹1,45,000</td></tr>
                  <tr><td>12.0% p.a.</td><td>₹12,000</td><td>₹36,000</td><td>₹60,000</td><td>₹1,60,000</td></tr>
                </tbody>
              </table>
            </div>
            <div className="example-box"><span>WORKED EXAMPLE (ACTUAL/365)</span><p>Borrowing ₹50,000 at 10% p.a. for 146 days: Interest = 50,000 × 0.10 × (146 ÷ 365) = ₹2,000. Total repayment = ₹52,000.</p></div>
            <p><strong>When to use Simple Interest vs Compound Interest:</strong> Simple interest is commonly used for short-term personal loans, gold loans, bridge financing, and fixed-tenure deposits where interest is paid out rather than reinvested. Because interest is always calculated on the original principal alone, the interest earned or owed each year stays constant. If your loan or investment reinvests interest into the balance, use our Compound Interest Calculator instead.</p>
          </section>
          <section className="content-card" aria-labelledby="howto-heading">
            <h2 id="howto-heading">How to use this simple interest calculator</h2>
            <ol className="howto-list">
              <li><span>1</span><p>Choose investment or borrowing, or load the matching example.</p></li>
              <li><span>2</span><p>Enter principal, annual rate and a time period in days, months or years.</p></li>
              <li><span>3</span><p>Review interest, total amount, effective period and the step-by-step working.</p></li>
              <li><span>4</span><p>Copy the calculation or reset to the defaults.</p></li>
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
