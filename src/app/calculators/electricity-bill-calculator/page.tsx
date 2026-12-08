import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, ShieldCheck } from "lucide-react";
import { ElectricityBillCalculator } from "@/components/electricity-bill-calculator";
import { getTool, getToolHref } from "@/lib/tools";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const tool = getTool("electricity-bill-calculator")!;
const canonicalPath = "/calculators/electricity-bill-calculator";

export const metadata: Metadata = {
  title: "Electricity Bill Calculator",
  description: "Estimate an electricity bill from meter readings or kWh usage with custom or user-defined slab rates, fixed charges, taxes and subsidy. Free, instant and private.",
  alternates: { canonical: canonicalPath },
  openGraph: {
    title: "Electricity Bill Calculator | NUMIX",
    description: "Calculate consumed units, energy charges and a clear bill breakdown using rates you enter. Not an official utility tariff calculator.",
    url: `${SITE_URL}${canonicalPath}`,
    siteName: SITE_NAME,
    type: "website",
  },
};

const faqs = [
  {
    question: "Does this use official state electricity tariffs?",
    answer: "No. The calculator only uses the custom rate or slab rates you enter. It does not claim to calculate official utility tariffs unless you configure verified rates yourself.",
  },
  {
    question: "How are consumed units calculated?",
    answer: "With meter readings, consumed units = current reading − previous reading. You can also enter kWh directly. The current reading must be greater than or equal to the previous reading.",
  },
  {
    question: "How does slab tariff mode work?",
    answer: "Consumption is allocated through your slabs in order. Each non-final slab covers a fixed number of kWh at its rate. The final slab can be unlimited for remaining units.",
  },
  {
    question: "How are taxes and subsidy applied?",
    answer: "Flat tax and optional percentage tax are added after energy, fixed, meter and additional charges. Subsidy or discount is then subtracted, limited so the estimated bill does not go below zero.",
  },
  {
    question: "Are my readings stored?",
    answer: "No. Calculations run locally in your browser. We do not store entered values or call an external API.",
  },
];

function safeJson(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function ElectricityBillCalculatorPage() {
  const relatedTools = ["percentage-calculator", "gst-calculator", "loan-calculator"]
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
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link><ChevronRight size={14} /><Link href="/#tools">Tools</Link><ChevronRight size={14} /><span aria-current="page">Electricity Bill Calculator</span>
      </nav>
      <Link href="/#tools" className="back-link"><ArrowLeft size={15} /> All tools</Link>
      <div className="tool-page-intro">
        <span className="tool-page-category">Everyday</span>
        <h1>Electricity Bill Calculator</h1>
        <p>Estimate energy charges and total bill from meter readings or kWh, using custom or user-defined slab rates.</p>
      </div>

      <div className="tool-page-layout">
        <div className="tool-main-column">
          <ElectricityBillCalculator />
          <section className="content-card" aria-labelledby="formula-heading">
            <h2 id="formula-heading">How the estimate is built</h2>
            <p><strong>Consumed units</strong> = current meter reading − previous reading, or the kWh you enter directly.</p>
            <p><strong>Energy charges</strong> = units × rate in custom mode, or the sum of slab allocations in slab mode.</p>
            <p><strong>Estimated bill</strong> = energy + fixed + meter + additional + taxes − subsidy.</p>
            <div className="example-box">
              <span>EXAMPLE</span>
              <p>Readings 1200 → 1450 give 250 kWh. At ₹6.50/kWh, energy charges are ₹1,625. Adding fixed and meter charges, then tax, produces the estimated total shown in the breakdown.</p>
            </div>
          </section>
          <section className="content-card" aria-labelledby="howto-heading">
            <h2 id="howto-heading">How to use this electricity bill calculator</h2>
            <ol className="howto-list">
              <li><span>1</span><p>Choose meter readings or enter kWh directly.</p></li>
              <li><span>2</span><p>Select custom tariff or define your own slabs and rates.</p></li>
              <li><span>3</span><p>Add fixed charges, meter charges, additional charges, taxes and any subsidy.</p></li>
              <li><span>4</span><p>Review consumed units, energy charges and the full estimate breakdown.</p></li>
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
        </aside>
      </div>
    </main>
  );
}
