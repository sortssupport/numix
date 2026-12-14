import type { Metadata } from "next";
import { createRouteMetadata } from "@/lib/seo";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { AdSlot } from "@/components/ads/AdSlot";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, ShieldCheck } from "lucide-react";
import { LengthConverter } from "@/components/length-converter";
import { getTool, getToolHref } from "@/lib/tools";
import { SITE_URL } from "@/lib/site";

const tool = getTool("length-converter")!;
const canonicalPath = "/converters/length-converter";

export const metadata: Metadata = createRouteMetadata({
  title: "Length Converter Online (cm to inches, ft to m) | NUMIX",
  description: "Convert cm to inches, feet to meters, km to miles, mm to cm, yards, and nautical miles instantly with exact conversion formulas and a reference table.",
  path: canonicalPath,
});

const faqs = [
  {
    question: "Which length units are supported?",
    answer: "Millimetre, centimetre, metre, kilometre, inch, foot, yard, mile and nautical mile.",
  },
  {
    question: "How accurate are the conversions?",
    answer: "Conversions use exact international constants: 1 in = 0.0254 m, 1 ft = 0.3048 m, 1 yd = 0.9144 m, 1 mi = 1609.344 m and 1 nmi = 1852 m. Metric units use powers of ten.",
  },
  {
    question: "How is the conversion calculated?",
    answer: "The amount is converted to metres using the source unit factor, then from metres to the destination unit. The same path produces the all-unit comparison table.",
  },
  {
    question: "Can I swap the from and to units?",
    answer: "Yes. Use Swap to reverse the pair while keeping the same amount.",
  },
  {
    question: "Are my values stored?",
    answer: "No. Conversions run locally in your browser. There is no API, account or saved history.",
  },
];

function safeJson(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function LengthConverterPage() {
  const relatedTools = ["speed-calculator", "currency-converter", "percentage-calculator"]
    .map((slug) => getTool(slug))
    .filter((related) => related !== undefined);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    applicationCategory: "UtilitiesApplication",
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
        <Link href="/">Home</Link><ChevronRight size={14} /><Link href="/#tools">Tools</Link><ChevronRight size={14} /><span aria-current="page">Length Converter</span>
      </nav>
      <Link href="/#tools" className="back-link"><ArrowLeft size={15} /> All tools</Link>
      <div className="tool-page-intro">
        <span className="tool-page-category">Converters & Utilities</span>
        <h1>Length &amp; Distance Converter (cm to inches)</h1>
        <p>Convert between metric and imperial lengths with exact constants, a clear formula and a full unit comparison table.</p>
      </div>

      <div className="tool-page-layout">
        <div className="tool-main-column">
          <LengthConverter />
          <section className="content-card" aria-labelledby="formula-heading">
            <h2 id="formula-heading">How length conversion works</h2>
            <p>Converted length = amount × (metres per source unit ÷ metres per destination unit).</p>
            <p>Every unit is defined exactly in metres, so results stay consistent across the comparison table.</p>
            <div className="example-box">
              <span>EXAMPLE</span>
              <p>1 metre = 3.28084 feet. The same metre is also 100 cm, 1000 mm, 39.3701 in and about 0.00054 nmi.</p>
            </div>
          </section>
          <section className="content-card" aria-labelledby="length-table-heading">
            <h2 id="length-table-heading">Quick Length Conversion Table (cm to inches, ft to m, km to miles)</h2>
            <p>Exact international length equivalents (1 inch = 2.54 cm, 1 foot = 0.3048 m, 1 mile = 1.609344 km, 1 cm = 10 mm):</p>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr><th>Unit</th><th>Equivalent Value</th><th>Common Use</th></tr>
                </thead>
                <tbody>
                  <tr><td>10 mm</td><td>1 cm (0.3937 inches)</td><td>Ruler &amp; hardware sizing</td></tr>
                  <tr><td>1 cm</td><td>0.3937 inches</td><td>Height &amp; product dimensions</td></tr>
                  <tr><td>12 inches</td><td>1 foot (30.48 cm)</td><td>Height &amp; room measurements</td></tr>
                  <tr><td>1 foot</td><td>0.3048 meters</td><td>Real estate &amp; construction</td></tr>
                  <tr><td>1 meter</td><td>3.2808 feet (39.37 inches)</td><td>Metric standard length</td></tr>
                  <tr><td>1 km</td><td>0.6214 miles (1,000 m)</td><td>Road &amp; running distances</td></tr>
                </tbody>
              </table>
            </div>
            <div className="example-box"><span>WORKED EXAMPLES</span><p><strong>cm to inches:</strong> 175 cm ÷ 2.54 = 68.90 inches (5 ft 8.9 in). <strong>km to miles:</strong> 10 km × 0.621371 = 6.21 miles.</p></div>
          </section>
          <section className="content-card" aria-labelledby="howto-heading">
            <h2 id="howto-heading">How to use this length converter</h2>
            <ol className="howto-list">
              <li><span>1</span><p>Enter an amount and choose the from and to units. Use Swap to reverse the pair.</p></li>
              <li><span>2</span><p>Read the converted length, unit factors and metres intermediate instantly.</p></li>
              <li><span>3</span><p>Review the formula steps and the all-unit comparison table.</p></li>
              <li><span>4</span><p>Copy the result if needed. Nothing is stored online.</p></li>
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
