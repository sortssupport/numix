import type { Metadata } from "next";
import { createRouteMetadata } from "@/lib/seo";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { AdSlot } from "@/components/ads/AdSlot";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, ShieldCheck } from "lucide-react";
import { DiscountCalculator } from "@/components/discount-calculator";
import { getTool, getToolHref } from "@/lib/tools";
import { SITE_URL } from "@/lib/site";

const tool = getTool("discount-calculator")!;
const canonicalPath = "/calculators/discount-calculator";

export const metadata: Metadata = createRouteMetadata({
  title: "Discount Calculator in Rupees (MRP & GST) | NUMIX",
  description: "Calculate single or double MRP discounts in Indian rupees (₹), total savings, effective discount percentage, and final price after GST. Free and instant.",
  path: canonicalPath,
});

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
  const relatedTools = ["percentage-calculator", "gst-calculator", "emi-calculator", "electricity-bill-calculator", "savings-goal-calculator"]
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
        <Link href="/">Home</Link><ChevronRight size={14} /><Link href="/#tools">Tools</Link><ChevronRight size={14} /><span aria-current="page">Discount Calculator</span>
      </nav>
      <Link href="/#tools" className="back-link"><ArrowLeft size={15} /> All tools</Link>
      <div className="tool-page-intro">
        <span className="tool-page-category">Everyday</span>
        <h1>Discount Calculator in Rupees (₹)</h1>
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
          <section className="content-card" aria-labelledby="discount-table-heading">
            <h2 id="discount-table-heading">Common MRP Discount Tiers in Rupees (₹)</h2>
            <p>Quick-reference table showing final prices on a ₹1,000 and ₹5,000 MRP item across popular single and double discount rates:</p>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr><th>Discount Offer</th><th>Effective % Off</th><th>Final Price on ₹1,000</th><th>Final Price on ₹5,000</th></tr>
                </thead>
                <tbody>
                  <tr><td>10% off</td><td>10.00%</td><td>₹900</td><td>₹4,500</td></tr>
                  <tr><td>20% off</td><td>20.00%</td><td>₹800</td><td>₹4,000</td></tr>
                  <tr><td>20% + 10% double discount</td><td>28.00%</td><td>₹720</td><td>₹3,600</td></tr>
                  <tr><td>30% off</td><td>30.00%</td><td>₹700</td><td>₹3,500</td></tr>
                  <tr><td>40% + 10% double discount</td><td>46.00%</td><td>₹540</td><td>₹2,700</td></tr>
                  <tr><td>50% off</td><td>50.00%</td><td>₹500</td><td>₹2,500</td></tr>
                  <tr><td>70% off</td><td>70.00%</td><td>₹300</td><td>₹1,500</td></tr>
                </tbody>
              </table>
            </div>
            <div className="example-box"><span>MRP + GST WORKED EXAMPLE</span><p>On a ₹4,000 MRP jacket with a 25% + 10% double discount: first 25% off leaves ₹3,000; next 10% off leaves ₹2,700 (₹1,300 saved, 32.5% effective discount). Adding 12% GST (₹324) makes the final bill ₹3,024.</p></div>
            <p><strong>Why double discounts are smaller than they look:</strong> Retailers often advertise "30% + 20% off", which equals an effective 44% discount rather than 50% because the second discount applies to the already reduced price.</p>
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
          <AdSlot slot="sidebar" />
        </aside>
      </div>
    </main>
  );
}
