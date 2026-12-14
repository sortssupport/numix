import type { Metadata } from "next";
import { createRouteMetadata } from "@/lib/seo";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { AdSlot } from "@/components/ads/AdSlot";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, ShieldCheck } from "lucide-react";
import { WeightConverter } from "@/components/weight-converter";
import { getTool, getToolHref } from "@/lib/tools";
import { SITE_URL } from "@/lib/site";

const tool = getTool("weight-converter")!;
const canonicalPath = "/converters/weight-converter";

export const metadata: Metadata = createRouteMetadata({
  title: "Weight Converter Online (kg to lbs, g to oz) | NUMIX",
  description: "Convert kg to lbs, grams to ounces, mg, metric tonnes, quintals, and stone instantly with exact SI factors, worked formulas, and a quick lookup table.",
  path: canonicalPath,
});

const faqs = [
  {
    question: "Which weight and mass units are supported?",
    answer: "Microgram, milligram, gram, kilogram, metric tonne, ounce, pound and stone.",
  },
  {
    question: "How accurate are the conversions?",
    answer: "Conversions use exact SI and international avoirdupois factors: 1 lb = 0.45359237 kg, 1 oz = lb ÷ 16, 1 st = 14 lb, and metric units as powers of ten relative to the kilogram.",
  },
  {
    question: "How is the conversion calculated?",
    answer: "The amount is converted to kilograms using the source unit factor, then from kilograms to the destination unit. The same path fills the conversion table.",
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

export default function WeightConverterPage() {
  const relatedTools = ["length-converter", "bmi-calculator", "percentage-calculator"]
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
        <Link href="/">Home</Link><ChevronRight size={14} /><Link href="/#tools">Tools</Link><ChevronRight size={14} /><span aria-current="page">Weight Converter</span>
      </nav>
      <Link href="/#tools" className="back-link"><ArrowLeft size={15} /> All tools</Link>
      <div className="tool-page-intro">
        <span className="tool-page-category">Converters & Utilities</span>
        <h1>Weight &amp; Mass Converter (kg to lbs)</h1>
        <p>Convert mass between metric and imperial units with exact SI-based factors, a clear formula and a full conversion table.</p>
      </div>

      <div className="tool-page-layout">
        <div className="tool-main-column">
          <WeightConverter />
          <section className="content-card" aria-labelledby="formula-heading">
            <h2 id="formula-heading">How mass conversion works</h2>
            <p>Converted mass = amount × (kilograms per source unit ÷ kilograms per destination unit).</p>
            <p>Every unit is defined exactly in kilograms, so results stay consistent across the conversion table.</p>
            <div className="example-box">
              <span>EXAMPLE</span>
              <p>1 kilogram = 2.20462 pounds. The same kilogram is also 1000 g, 1,000,000 mg and about 0.157473 st.</p>
            </div>
          </section>
          <section className="content-card" aria-labelledby="weight-table-heading">
            <h2 id="weight-table-heading">Quick Weight Conversion Table (kg to lbs, g to oz, Quintal)</h2>
            <p>Reference values for everyday weight and mass conversions using exact SI and avoirdupois factors (1 kg = 2.20462 lbs, 1 oz = 28.3495 g, 1 quintal = 100 kg):</p>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr><th>Metric Weight</th><th>Pounds (lbs)</th><th>Ounces (oz)</th><th>Grams (g)</th></tr>
                </thead>
                <tbody>
                  <tr><td>100 g</td><td>0.2205 lbs</td><td>3.5274 oz</td><td>100 g</td></tr>
                  <tr><td>1 kg</td><td>2.2046 lbs</td><td>35.2740 oz</td><td>1,000 g</td></tr>
                  <tr><td>5 kg</td><td>11.0231 lbs</td><td>176.3698 oz</td><td>5,000 g</td></tr>
                  <tr><td>10 kg</td><td>22.0462 lbs</td><td>352.7396 oz</td><td>10,000 g</td></tr>
                  <tr><td>50 kg</td><td>110.2311 lbs</td><td>1,763.6981 oz</td><td>50,000 g</td></tr>
                  <tr><td>100 kg (1 Quintal)</td><td>220.4623 lbs</td><td>3,527.3962 oz</td><td>100,000 g</td></tr>
                  <tr><td>1,000 kg (1 Metric Tonne)</td><td>2,204.6226 lbs</td><td>35,273.9619 oz</td><td>1,000,000 g</td></tr>
                </tbody>
              </table>
            </div>
            <div className="example-box"><span>WORKED EXAMPLES</span><p><strong>kg to lbs:</strong> 70 kg × 2.2046226 = 154.32 lbs. <strong>Grams to ounces:</strong> 250 g ÷ 28.349523 = 8.82 oz.</p></div>
          </section>
          <section className="content-card" aria-labelledby="howto-heading">
            <h2 id="howto-heading">How to use this weight converter</h2>
            <ol className="howto-list">
              <li><span>1</span><p>Enter an amount and choose the from and to units. Use Swap to reverse the pair.</p></li>
              <li><span>2</span><p>Read the converted mass, unit factors and kilograms intermediate instantly.</p></li>
              <li><span>3</span><p>Review the formula steps and the all-unit conversion table.</p></li>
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
