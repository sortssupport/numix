import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, ShieldCheck } from "lucide-react";
import { IncomeTaxCalculator } from "@/components/income-tax-calculator";
import { incomeTaxYears } from "@/lib/income-tax-rules";
import { getTool, getToolHref } from "@/lib/tools";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const tool = getTool("income-tax-calculator")!;
const canonicalPath = "/calculators/income-tax-calculator";
const supportedYears = incomeTaxYears.map((year) => year.label).join(", ");

export const metadata: Metadata = {
  title: "Income Tax Calculator India",
  description: `Estimate Indian income tax for verified financial years (${supportedYears}) under the new or old regime, including rebate, surcharge and cess. Local-only estimate.`,
  alternates: { canonical: canonicalPath },
  openGraph: {
    title: "Income Tax Calculator India | NUMIX",
    description: "Calculate taxable income and estimated tax from officially verified slabs for supported financial years.",
    url: `${SITE_URL}${canonicalPath}`,
    siteName: SITE_NAME,
    type: "website",
  },
};

const faqs = [
  {
    question: "Which financial years are supported?",
    answer: `This calculator currently supports ${supportedYears}. Only years with officially verified slabs, rebates, surcharge and cess figures are listed. Prior-year rules are never assumed to continue.`,
  },
  {
    question: "How is the assessment year determined?",
    answer: "Assessment year is derived from the selected financial year (for example FY 2025-26 maps to AY 2026-27) and is shown as read-only.",
  },
  {
    question: "Are Chapter VI-A deductions applied in the new regime?",
    answer: "No. Under the new regime this calculator does not apply the eligible-deductions field. Enter deductions only when using the old regime. Limited new-regime items such as employer NPS u/s 80CCD(2) are not modelled automatically.",
  },
  {
    question: "Does the calculator invent tax rates?",
    answer: "No. Slabs, standard deduction maxima, section 87A rebate limits, surcharge brackets and the 4% Health and Education Cess come from a maintainable configuration backed by Finance Act / Budget memorandum / Income Tax Department sources listed on the page.",
  },
  {
    question: "Are my income figures stored?",
    answer: "No. Calculations run locally in your browser. We do not store entered values or call an external tax API.",
  },
];

function safeJson(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function IncomeTaxCalculatorPage() {
  const relatedTools = ["salary-calculator", "emi-calculator", "gst-calculator"]
    .map((slug) => getTool(slug))
    .filter((related) => related !== undefined);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Income Tax Calculator India",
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
        <Link href="/">Home</Link><ChevronRight size={14} /><Link href="/#tools">Tools</Link><ChevronRight size={14} /><span aria-current="page">Income Tax Calculator</span>
      </nav>
      <Link href="/#tools" className="back-link"><ArrowLeft size={15} /> All tools</Link>
      <div className="tool-page-intro">
        <span className="tool-page-category">Financial</span>
        <h1>Income Tax Calculator</h1>
        <p>Estimate Indian income tax from verified slabs for supported financial years, with rebate, surcharge and cess spelled out.</p>
      </div>

      <div className="tool-page-layout">
        <div className="tool-main-column">
          <IncomeTaxCalculator />
          <section className="content-card" aria-labelledby="formula-heading">
            <h2 id="formula-heading">How the estimate is built</h2>
            <p><strong>Annual income</strong> = salary income + other income.</p>
            <p><strong>Taxable income</strong> = annual income − standard deduction applied − eligible deductions applied (old regime only in this tool).</p>
            <p><strong>Tax before rebate</strong> is computed from the selected year&apos;s regime slabs. Rebate u/s 87A, surcharge (with marginal relief) and 4% Health and Education Cess are then applied.</p>
            <p><strong>Monthly equivalent</strong> = final estimated tax ÷ 12.</p>
            <div className="example-box">
              <span>EXAMPLE</span>
              <p>Under FY 2025-26 new-regime rules, salary of ₹12,75,000 with the ₹75,000 standard deduction leaves taxable income of ₹12,00,000. Section 87A rebate can reduce the slab tax to nil before cess on any remaining tax.</p>
            </div>
          </section>
          <section className="content-card" aria-labelledby="howto-heading">
            <h2 id="howto-heading">How to use this income tax calculator</h2>
            <ol className="howto-list">
              <li><span>1</span><p>Choose a supported financial year. The assessment year fills in automatically.</p></li>
              <li><span>2</span><p>Select the new or old regime and enter salary, other income and deductions.</p></li>
              <li><span>3</span><p>Review taxable income, slab-wise tax, rebate, surcharge, cess and the monthly equivalent.</p></li>
              <li><span>4</span><p>Read the tax-rule year disclaimer and sources, then copy or reset as needed.</p></li>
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
