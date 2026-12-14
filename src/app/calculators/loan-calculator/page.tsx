import type { Metadata } from "next";
import { createRouteMetadata } from "@/lib/seo";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { AdSlot } from "@/components/ads/AdSlot";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, ShieldCheck } from "lucide-react";
import { LoanCalculator } from "@/components/loan-calculator";
import { getTool, getToolHref } from "@/lib/tools";
import { SITE_URL } from "@/lib/site";

const tool = getTool("loan-calculator")!;
const canonicalPath = "/calculators/loan-calculator";

export const metadata: Metadata = createRouteMetadata({
  title: "Loan Calculator",
  description: "Calculate periodic loan repayments for monthly, quarterly or annual schedules, total interest, payoff date, amortization table and CSV download. Free, instant and private.",
  path: canonicalPath,
});

const faqs = [
  {
    question: "How is the periodic repayment calculated?",
    answer: "For a positive interest rate, PMT = P × r × (1 + r)^n ÷ ((1 + r)^n − 1), where P is principal, r is the period interest rate (annual rate ÷ periods per year), and n is the number of installments. Monthly, quarterly and annual frequencies each use their own period rate.",
  },
  {
    question: "What happens at 0% interest?",
    answer: "The installment is principal ÷ number of periods. The amortization table shows equal principal slices with zero interest.",
  },
  {
    question: "How do additional monthly repayments work?",
    answer: "Extra monthly amounts are added as principal within each repayment period. For quarterly or annual schedules, the monthly extra is multiplied by the months in that period and applied with the installment, which can shorten the loan.",
  },
  {
    question: "Can I download the amortization table?",
    answer: "Yes. Use Download CSV to save the full schedule in your browser. The file is generated locally and is not uploaded.",
  },
  {
    question: "Are my loan details stored?",
    answer: "No. Calculations run locally in your browser. We do not store entered values or call an external API.",
  },
];

function safeJson(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function LoanCalculatorPage() {
  const relatedTools = ["emi-calculator", "interest-calculator", "compound-interest-calculator", "electricity-bill-calculator", "salary-calculator"]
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
        <Link href="/">Home</Link><ChevronRight size={14} /><Link href="/#tools">Tools</Link><ChevronRight size={14} /><span aria-current="page">Loan Calculator</span>
      </nav>
      <Link href="/#tools" className="back-link"><ArrowLeft size={15} /> All tools</Link>
      <div className="tool-page-intro">
        <span className="tool-page-category">Financial</span>
        <h1>Loan Calculator</h1>
        <p>Estimate installments, interest cost and payoff timing across monthly, quarterly or annual repayments.</p>
      </div>

      <div className="tool-page-layout">
        <div className="tool-main-column">
          <LoanCalculator />
          <section className="content-card" aria-labelledby="formula-heading">
            <h2 id="formula-heading">Loan repayment formulas</h2>
            <p><strong>Periodic payment:</strong> PMT = P × r × (1 + r)<sup>n</sup> ÷ ((1 + r)<sup>n</sup> − 1), with r = annual rate ÷ periods per year.</p>
            <p><strong>Zero interest:</strong> PMT = P ÷ n.</p>
            <p><strong>Frequencies:</strong> monthly uses r = APR/12, quarterly APR/4, annually APR/1.</p>
            <div className="example-box">
              <span>EXAMPLE</span>
              <p>A ₹10,00,000 loan at 9% for 5 years with monthly repayments has an installment of about ₹20,758. With no extras, total interest is about ₹2,45,501 over 60 months.</p>
            </div>
          </section>
          <section className="content-card" aria-labelledby="howto-heading">
            <h2 id="howto-heading">How to use this loan calculator</h2>
            <ol className="howto-list">
              <li><span>1</span><p>Enter principal, annual rate and loan duration.</p></li>
              <li><span>2</span><p>Choose monthly, quarterly or annual repayment frequency. Optionally add an extra monthly repayment and start date.</p></li>
              <li><span>3</span><p>Review installment, interest, total repayment, payoff date, chart and amortization table.</p></li>
              <li><span>4</span><p>Download the CSV schedule or copy the summary. Nothing is stored online.</p></li>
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
