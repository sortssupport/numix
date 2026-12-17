import type { Metadata } from "next";
import { createRouteMetadata } from "@/lib/seo";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { AdSlot } from "@/components/ads/AdSlot";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, ShieldCheck } from "lucide-react";
import { SavingsGoalCalculator } from "@/components/savings-goal-calculator";
import { getTool, getToolHref } from "@/lib/tools";
import { SITE_URL } from "@/lib/site";

const tool = getTool("savings-goal-calculator")!;
const canonicalPath = "/calculators/savings-goal-calculator";

export const metadata: Metadata = createRouteMetadata({
  title: "Savings Goal Calculator",
  description: "Estimate how long regular monthly contributions may take to reach a savings target, with optional interest. Free, instant and private — nothing is stored.",
  path: canonicalPath,
});

const faqs = [
  {
    question: "How is time to goal estimated?",
    answer: "Each month the balance optionally earns a monthly rate (annual rate ÷ 12), then the contribution is added. The loop stops when the balance meets or exceeds the target.",
  },
  {
    question: "Is interest required?",
    answer: "No. Turn off expected annual interest to model a pure contribution plan with no growth.",
  },
  {
    question: "What if I already have enough saved?",
    answer: "If current savings are greater than or equal to the target, the calculator reports that the goal is already reached with 100% progress.",
  },
  {
    question: "Are my savings figures stored?",
    answer: "No. Values stay in browser memory only. There is no account, database, localStorage or calculation history.",
  },
];

function safeJson(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function SavingsGoalCalculatorPage() {
  const relatedTools = ["compound-interest-calculator", "interest-calculator", "emi-calculator"]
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
        <Link href="/">Home</Link><ChevronRight size={14} /><Link href="/#tools">Tools</Link><ChevronRight size={14} /><span aria-current="page">Savings Goal Calculator</span>
      </nav>
      <Link href="/#tools" className="back-link"><ArrowLeft size={15} /> All tools</Link>
      <div className="tool-page-intro">
        <span className="tool-page-category">Financial</span>
        <h1>Savings Goal Calculator</h1>
        <p>See remaining amount, progress and estimated months to reach a target with optional interest — all calculated locally in your browser.</p>
      </div>

      <div className="tool-page-layout">
        <div className="tool-main-column">
          <SavingsGoalCalculator />
          <section className="content-card" aria-labelledby="formula-heading">
            <h2 id="formula-heading">How the estimate works</h2>
            <p>Each month: <strong>balance ← balance × (1 + r/12) + contribution</strong>, where r is the annual interest rate as a decimal (0 when interest is off). Remaining = max(0, target − current). Progress = current ÷ target × 100 (capped at 100%).</p>
            <div className="example-box">
              <span>EXAMPLE</span>
              <p>Target ₹2,40,000 with ₹40,000 already saved and ₹10,000 monthly contributions at 0% interest reaches the goal in 20 months.</p>
            </div>
          </section>
          <section className="content-card" aria-labelledby="savings-table-heading">
            <h2 id="savings-table-heading">Savings Goal Timeline Reference (₹5,00,000 Target)</h2>
            <p>Estimated months to reach a ₹5,00,000 goal starting from ₹50,000, comparing 0% (cash) vs 7% annual interest:</p>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr><th>Monthly Saving</th><th>Months at 0%</th><th>Months at 7% p.a.</th><th>Total Contributed (at 7%)</th></tr>
                </thead>
                <tbody>
                  <tr><td>₹10,000 / mo</td><td>45 months</td><td>40 months</td><td>₹4,50,000</td></tr>
                  <tr><td>₹15,000 / mo</td><td>30 months</td><td>28 months</td><td>₹4,70,000</td></tr>
                  <tr><td>₹25,000 / mo</td><td>18 months</td><td>17 months</td><td>₹4,75,000</td></tr>
                </tbody>
              </table>
            </div>
            <div className="example-box"><span>WORKED EXAMPLE</span><p>With ₹1,00,000 already saved toward a ₹6,00,000 emergency fund and ₹20,000/month contributions at 6% p.a., you reach the target in about 24 months.</p></div>
            <p><strong>How to reach your savings goal faster:</strong> Every rupee already saved reduces the remaining gap and compounds over time. Increasing your monthly contribution by even 10–15% or parking your emergency fund in a high-yield savings account, recurring deposit, or liquid mutual fund can shave several months off your timeline. Use this planner to test different monthly contribution amounts before committing to a budget for a home down payment, vehicle purchase, wedding, or international trip.</p>
          </section>
          <section className="content-card" aria-labelledby="howto-heading">
            <h2 id="howto-heading">How to use this savings goal calculator</h2>
            <ol className="howto-list">
              <li><span>1</span><p>Enter your target amount and what you have saved so far.</p></li>
              <li><span>2</span><p>Enter a monthly contribution. Optionally enable an expected annual interest rate.</p></li>
              <li><span>3</span><p>Review remaining amount, progress percentage and estimated time.</p></li>
              <li><span>4</span><p>Copy or reset the results. Nothing is persisted after you leave the page.</p></li>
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
