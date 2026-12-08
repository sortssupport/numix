import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, ShieldCheck } from "lucide-react";
import { GstCalculator } from "@/components/gst-calculator";
import { getTool, getToolHref } from "@/lib/tools";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const tool = getTool("gst-calculator")!;
const canonicalPath = "/calculators/gst-calculator";

export const metadata: Metadata = {
  title: "GST Calculator India",
  description: "Add or remove GST with an itemized CGST, SGST or IGST breakdown. Includes selectable example rates, accurate reverse GST, and Indian rupee formatting.",
  alternates: { canonical: canonicalPath },
  openGraph: {
    title: "GST Calculator India | NUMIX",
    description: "Calculate GST-inclusive or pre-tax amounts with an itemized CGST, SGST or IGST breakdown in Indian rupees.",
    url: `${SITE_URL}${canonicalPath}`,
    siteName: SITE_NAME,
    type: "website",
  },
};

const faqs = [
  {
    question: "How do I add GST to an amount?",
    answer: "GST amount = taxable value × GST rate ÷ 100. The final amount is the taxable value plus the calculated GST.",
  },
  {
    question: "How does reverse GST work?",
    answer: "For an amount that already includes GST, taxable value = inclusive amount ÷ (1 + GST rate ÷ 100). GST is the difference between the inclusive amount and the taxable value. This removes tax from the gross total rather than incorrectly applying the rate to the gross amount.",
  },
  {
    question: "How are CGST, SGST and IGST shown?",
    answer: "For an intra-state transaction, the GST total is split equally into CGST and SGST. For an inter-state transaction, the total is shown as IGST. The combined tax remains the same.",
  },
  {
    question: "Which GST rate should I use?",
    answer: "The rates shown are selectable examples only. Applicable GST rates vary by product, service and transaction details. Verify the current rate for your specific supply with official guidance or a qualified tax professional.",
  },
  {
    question: "Are the rates looked up online or are my amounts stored?",
    answer: "No. Rates are selected or entered by you, and calculations run locally in your browser. The tool does not call an API or store your amounts.",
  },
];

function safeJson(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function GstCalculatorPage() {
  const relatedTools = ["emi-calculator", "income-tax-calculator", "interest-calculator"]
    .map((slug) => getTool(slug))
    .filter((related) => related !== undefined);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "GST Calculator India",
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
        <Link href="/">Home</Link><ChevronRight size={14} /><Link href="/#tools">Tools</Link><ChevronRight size={14} /><span aria-current="page">GST Calculator</span>
      </nav>
      <Link href="/#tools" className="back-link"><ArrowLeft size={15} /> All tools</Link>
      <div className="tool-page-intro">
        <span className="tool-page-category">Financial</span>
        <h1>GST Calculator</h1>
        <p>Calculate GST in rupees with an itemized CGST, SGST or IGST breakdown. Add tax to a price or accurately remove GST from an inclusive total.</p>
      </div>

      <div className="tool-page-layout">
        <div className="tool-main-column">
          <GstCalculator />
          <div className="gst-disclaimer" role="note">
            <strong>Rates are examples, not tax advice.</strong>
            <p>GST rates vary by product and service. Select or enter the rate that applies to your transaction and verify it with official guidance before relying on the result.</p>
          </div>
          <section className="content-card" aria-labelledby="formula-heading">
            <h2 id="formula-heading">GST formula explained</h2>
            <p><strong>Add GST:</strong> GST amount = taxable value × rate ÷ 100; final amount = taxable value + GST.</p>
            <p><strong>Remove GST:</strong> taxable value = GST-inclusive amount ÷ (1 + rate ÷ 100); GST amount = inclusive amount − taxable value. This reverse formula correctly extracts tax from an inclusive amount.</p>
            <p><strong>Tax components:</strong> intra-state GST is divided into equal CGST and SGST components; inter-state GST is shown as IGST.</p>
            <div className="example-box"><span>EXAMPLE</span><p>At an 18% example rate, ₹1,000 before tax becomes ₹1,180. If ₹1,180 already includes 18% GST, the taxable value is ₹1,000 and the included GST is ₹180.</p></div>
          </section>
          <section className="content-card" aria-labelledby="howto-heading">
            <h2 id="howto-heading">How to use this GST calculator</h2>
            <ol className="howto-list">
              <li><span>1</span><p>Enter the original pre-tax amount when adding GST, or the tax-inclusive amount when removing GST.</p></li>
              <li><span>2</span><p>Choose one of the selectable example rates, or enter a custom percentage.</p></li>
              <li><span>3</span><p>Select Add GST or Remove GST, then choose intra-state or inter-state.</p></li>
              <li><span>4</span><p>Review and copy the itemized taxable value, tax components and final total. Confirm the applicable rate for your transaction.</p></li>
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
