import type { Metadata } from "next";
import { createRouteMetadata } from "@/lib/seo";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { AdSlot } from "@/components/ads/AdSlot";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, ShieldCheck } from "lucide-react";
import { SalaryCalculator } from "@/components/salary-calculator";
import { getTool, getToolHref } from "@/lib/tools";
import { SITE_URL } from "@/lib/site";

const tool = getTool("salary-calculator")!;
const canonicalPath = "/calculators/salary-calculator";

export const metadata: Metadata = createRouteMetadata({
  title: "Salary Calculator India",
  description: "Estimate Indian take-home salary from CTC or detailed components including PF, HRA, professional tax and optional tax. Employer CTC costs stay separate from employee deductions.",
  path: canonicalPath,
});

const faqs = [
  {
    question: "What is the difference between simplified CTC and detailed mode?",
    answer: "Simplified CTC mode starts from annual CTC and subtracts employer contribution components to estimate gross pay. Detailed mode lets you enter basic, HRA and allowances directly; CTC is then derived from gross plus employer contributions.",
  },
  {
    question: "Are employer PF contributions deducted from take-home?",
    answer: "No. Employer PF and other employer contributions are CTC components paid by the employer. Only employee PF, professional tax, other employee deductions and an optional tax estimate reduce take-home.",
  },
  {
    question: "Does this calculator apply income-tax exemptions automatically?",
    answer: "No. Tax is optional. If you enable it, enter your own estimated monthly tax. The tool does not assume HRA exemption, standard deduction, rebates or a tax regime.",
  },
  {
    question: "How should I treat variable pay?",
    answer: "In detailed mode, optional variable pay is added to monthly gross. In simplified CTC mode, variable pay is shown for reference and assumed to already sit inside CTC so it is not added twice.",
  },
  {
    question: "Are my salary figures stored?",
    answer: "No. Calculations run locally in your browser. We do not store entered values or calculation history.",
  },
];

function safeJson(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function SalaryCalculatorPage() {
  const relatedTools = ["income-tax-calculator", "emi-calculator", "gst-calculator"]
    .map((slug) => getTool(slug))
    .filter((related) => related !== undefined);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Salary Calculator India",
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
        <Link href="/">Home</Link><ChevronRight size={14} /><Link href="/#tools">Tools</Link><ChevronRight size={14} /><span aria-current="page">Salary Calculator</span>
      </nav>
      <Link href="/#tools" className="back-link"><ArrowLeft size={15} /> All tools</Link>
      <div className="tool-page-intro">
        <span className="tool-page-category">Financial</span>
        <h1>Salary Calculator</h1>
        <p>Estimate Indian take-home pay from CTC or detailed components, with employer costs kept separate from employee deductions.</p>
      </div>

      <div className="tool-page-layout">
        <div className="tool-main-column">
          <SalaryCalculator />
          <section className="content-card" aria-labelledby="formula-heading">
            <h2 id="formula-heading">How take-home is estimated</h2>
            <p><strong>Simplified CTC:</strong> annual gross ≈ annual CTC − annual employer contributions; monthly gross = annual gross ÷ 12.</p>
            <p><strong>Detailed mode:</strong> monthly gross = basic + HRA + special allowance + other allowances + optional variable pay.</p>
            <p><strong>Employee deductions:</strong> employee PF + professional tax + other deductions + optional estimated tax.</p>
            <p><strong>Take-home:</strong> monthly gross − monthly employee deductions. Employer PF is part of CTC, not a take-home deduction.</p>
            <div className="example-box">
              <span>EXAMPLE</span>
              <p>A ₹12,00,000 CTC with ₹1,800 employer PF and ₹1,800 employee PF each month, plus ₹200 professional tax, leaves an estimated monthly gross near ₹98,200 and take-home near ₹96,200 before any income-tax estimate.</p>
            </div>
          </section>
          <section className="content-card" aria-labelledby="salary-table-heading">
            <h2 id="salary-table-heading">CTC vs Monthly Take-Home Breakdown (Illustrative)</h2>
            <p>Approximate monthly take-home salary in India under the New Tax Regime (assuming 40% basic pay, 12% employee PF, and ₹200/month professional tax):</p>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr><th>Annual CTC</th><th>Gross Monthly</th><th>Employee PF (12% Basic)</th><th>Professional Tax</th><th>Est. Monthly Take-Home</th></tr>
                </thead>
                <tbody>
                  <tr><td>₹6,00,000 (6 LPA)</td><td>₹47,600</td><td>₹2,400</td><td>₹200</td><td>~₹45,000</td></tr>
                  <tr><td>₹10,00,000 (10 LPA)</td><td>₹79,333</td><td>₹4,000</td><td>₹200</td><td>~₹75,133</td></tr>
                  <tr><td>₹15,00,000 (15 LPA)</td><td>₹1,19,000</td><td>₹6,000</td><td>₹200</td><td>~₹1,04,500 (after TDS)</td></tr>
                  <tr><td>₹20,00,000 (20 LPA)</td><td>₹1,58,667</td><td>₹8,000</td><td>₹200</td><td>~₹1,33,000 (after TDS)</td></tr>
                </tbody>
              </table>
            </div>
          </section>
          <section className="content-card" aria-labelledby="howto-heading">
            <h2 id="howto-heading">How to use this salary calculator</h2>
            <ol className="howto-list">
              <li><span>1</span><p>Choose simplified CTC mode or detailed salary components.</p></li>
              <li><span>2</span><p>Enter earnings and clearly separate employer CTC items from employee deductions.</p></li>
              <li><span>3</span><p>Optionally add variable pay and an income-tax estimate you already know.</p></li>
              <li><span>4</span><p>Review gross, deductions, take-home and employer contribution breakdown. Copy or reset as needed.</p></li>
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
