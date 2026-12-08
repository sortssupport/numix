import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, ShieldCheck } from "lucide-react";
import { DiscountCalculator } from "@/components/discount-calculator";
import { getTool, getToolHref } from "@/lib/tools";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const tool = getTool("discount-calculator")!;
const canonicalPath = "/calculators/discount-calculator";

export const metadata: Metadata = {
  title: "Discount Calculator",
  description: "Calculate successive percentage or fixed discounts, total savings, effective discount percentage and optional GST on the sale price in Indian rupees.",
  alternates: { canonical: canonicalPath },
  openGraph: {
    title: "Discount Calculator | NUMIX",
    description: "Find discounted prices, successive offers, savings and optional GST with Indian rupee formatting.",
    url: `${SITE_URL}${canonicalPath}`,
    siteName: SITE_NAME,
    type: "website",
  },
};

const faqs = [
  {
    question: "How are successive discounts calculated?",
    answer: "Each discount is applied to the price that remains after the previous discount. A 20% discount followed by 5% is not the same as 25% off. After 20% off ₹4,999 the price is ₹3,999.20; then 5% off that amount saves another ₹199.96.",
  },
  {
    question: "Can I use a fixed rupee discount instead of a percentage?",
    answer: "Yes. Switch the primary or additional discount to ₹ to enter a fixed amount. Fixed discounts are capped so they cannot exceed the remaining price.",
  },
  {
    question: "What is the effective discount percentage?",
    answer: "It is total savings divided by the original price, multiplied by 100. This shows the combined impact of successive discounts as a single equivalent percentage.",
  },
  {
    question: "How is optional GST handled?",
    answer: "When enabled, GST is calculated on the discounted price and added to produce the final payable amount. GST rates vary by product; enter a rate only when it applies.",
  },
  {
    question: "Are my prices stored?",
    answer: "No. Calculations run locally in your browser. We do not store entered prices or calculation history.",
  },
];

function safeJson(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function DiscountCalculatorPage() {
  const relatedTools = ["percentage-calculator", "gst-calculator", "emi-calculator"]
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
        <Link href="/">Home</Link><ChevronRight size={14} /><Link href="/#tools">Tools</Link><ChevronRight size={14} /><span aria-current="page">Discount Calculator</span>
      </nav>
      <Link href="/#tools" className="back-link"><ArrowLeft size={15} /> All tools</Link>
      <div className="tool-page-intro">
        <span className="tool-page-category">Everyday</span>
        <h1>Discount Calculator</h1>
        <p>Work out successive offers, total savings and the final price in rupees — with optional GST.</p>
      </div>

      <div className="tool-page-layout">
        <div className="tool-main-column">
          <DiscountCalculator />
          <section className="content-card" aria-labelledby="formula-heading">
            <h2 id="formula-heading">How discounts are calculated</h2>
            <p><strong>Percentage discount:</strong> discount amount = price × rate ÷ 100; sale price = price − discount amount.</p>
            <p><strong>Fixed discount:</strong> discount amount = the rupee amount (capped at the remaining price).</p>
            <p><strong>Successive discounts:</strong> the second discount is applied to the price after the first discount, not to the original price.</p>
            <p><strong>Effective discount %:</strong> (total savings ÷ original price) × 100.</p>
            <p><strong>Optional GST:</strong> GST = discounted price × GST rate ÷ 100; final payable = discounted price + GST.</p>
            <div className="example-box">
              <span>EXAMPLE</span>
              <p>₹4,999 with 20% off then an extra 5% becomes ₹3,799.24. That is ₹1,199.76 saved — an effective discount of about 24%. Adding 18% GST on the sale price brings the payable amount to ₹4,483.10.</p>
            </div>
          </section>
          <section className="content-card" aria-labelledby="howto-heading">
            <h2 id="howto-heading">How to use this discount calculator</h2>
            <ol className="howto-list">
              <li><span>1</span><p>Enter the original product price in rupees.</p></li>
              <li><span>2</span><p>Set the primary discount as a percentage or fixed amount.</p></li>
              <li><span>3</span><p>Optionally add a second successive discount and a GST percentage.</p></li>
              <li><span>4</span><p>Review savings, effective discount, the visual comparison, then copy or reset.</p></li>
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
