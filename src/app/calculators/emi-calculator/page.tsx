import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, ShieldCheck } from "lucide-react";
import { EmiCalculator } from "@/components/emi-calculator";
import { getTool, getToolHref } from "@/lib/tools";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const tool = getTool("emi-calculator")!;
const canonicalPath = "/calculators/emi-calculator";

export const metadata: Metadata = {
  title: "EMI Calculator",
  description: "Calculate your monthly loan EMI, total interest, repayment amount and monthly amortization schedule in rupees. Free, instant and private.",
  alternates: { canonical: canonicalPath },
  openGraph: {
    title: "EMI Calculator | NUMIX",
    description: "Estimate your loan EMI, interest and repayment schedule with instant Indian rupee calculations.",
    url: `${SITE_URL}${canonicalPath}`,
    siteName: SITE_NAME,
    type: "website",
  },
};

const faqs = [
  {
    question: "How is EMI calculated?",
    answer: "EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1), where P is the loan principal, r is the monthly interest rate (annual rate ÷ 12 ÷ 100), and n is the total number of monthly installments.",
  },
  {
    question: "How does the calculator handle a zero-interest loan?",
    answer: "When the annual interest rate is 0%, the monthly EMI is the loan amount divided by the number of installments. No interest is added to the schedule.",
  },
  {
    question: "Is the processing fee included in the EMI?",
    answer: "No. The processing fee is displayed separately and added to total outflow, but it does not increase the principal or monthly EMI.",
  },
  {
    question: "Why may the final installment differ slightly?",
    answer: "Installments and monthly interest are rounded to the nearest paise for the amortization schedule. The last installment is adjusted for rounding so the loan balance reaches zero.",
  },
  {
    question: "Are my loan details stored?",
    answer: "No. The EMI calculation runs locally in your browser. We do not store loan details or calculation history.",
  },
];

function safeJson(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function EmiCalculatorPage() {
  const relatedTools = ["loan-calculator", "interest-calculator", "compound-interest-calculator"]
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
        <Link href="/">Home</Link><ChevronRight size={14} /><Link href="/#tools">Tools</Link><ChevronRight size={14} /><span aria-current="page">EMI Calculator</span>
      </nav>
      <Link href="/#tools" className="back-link"><ArrowLeft size={15} /> All tools</Link>
      <div className="tool-page-intro">
        <span className="tool-page-category">Financial</span>
        <h1>EMI Calculator</h1>
        <p>Plan your loan with an instant monthly EMI, interest breakdown and month-by-month repayment schedule.</p>
      </div>

      <div className="tool-page-layout">
        <div className="tool-main-column">
          <EmiCalculator />
          <section className="content-card" aria-labelledby="formula-heading">
            <h2 id="formula-heading">EMI formula explained</h2>
            <p>EMI = P × r × (1 + r)<sup>n</sup> ÷ ((1 + r)<sup>n</sup> − 1). Here, P is the principal, r is the monthly interest rate (annual percentage rate divided by 12 and 100), and n is the total number of monthly installments. For a zero-interest loan, EMI = P ÷ n.</p>
            <div className="example-box"><span>EXAMPLE</span><p>A ₹10,00,000 loan at 8.5% annual interest for 10 years has an estimated EMI of approximately ₹12,398. At 0% interest, a ₹1,20,000 loan over 12 months has an EMI of ₹10,000.</p></div>
          </section>
          <section className="content-card" aria-labelledby="howto-heading">
            <h2 id="howto-heading">How to use this EMI calculator</h2>
            <ol className="howto-list">
              <li><span>1</span><p>Enter a loan amount in rupees and adjust it with the slider if helpful.</p></li>
              <li><span>2</span><p>Set the annual interest rate and loan tenure in months or years.</p></li>
              <li><span>3</span><p>Optionally enter the processing fee. It is included in total outflow, not the EMI.</p></li>
              <li><span>4</span><p>Review the EMI, principal-interest split, chart and monthly amortization schedule. Copy or reset the calculation as needed.</p></li>
            </ol>
          </section>
          <section className="content-card faq-section" aria-labelledby="faq-heading">
            <h2 id="faq-heading">Frequently asked questions</h2>
            {faqs.map((faq) => <details className="faq-item" key={faq.question}><summary>{faq.question}<ChevronRight size={17} /></summary><p>{faq.answer}</p></details>)}
          </section>
        </div>
        <aside className="tool-aside">
          <div className="aside-privacy"><span className="aside-check"><ShieldCheck size={18} /></span><strong>Private by design</strong><p>Your calculations are processed locally in your browser. We do not store your entered values or calculation history.</p></div>
          <div className="aside-links"><h2>Related tools</h2>
            {relatedTools.map((related) => <Link href={getToolHref(related.slug)} key={related.slug}><span>{related.name}</span><ArrowRight size={15} /></Link>)}
          </div>
        </aside>
      </div>
    </main>
  );
}
