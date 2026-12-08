import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, ShieldCheck } from "lucide-react";
import { WeightConverter } from "@/components/weight-converter";
import { getTool, getToolHref } from "@/lib/tools";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const tool = getTool("weight-converter")!;
const canonicalPath = "/converters/weight-converter";

export const metadata: Metadata = {
  title: "Weight Converter",
  description: "Convert micrograms, milligrams, grams, kilograms, metric tonnes, ounces, pounds and stone with exact SI-based factors, formula steps and a full conversion table. Free and private.",
  alternates: { canonical: canonicalPath },
  openGraph: {
    title: "Weight Converter | NUMIX",
    description: "Swap metric and imperial mass units, see the conversion formula and compare every supported unit in one table.",
    url: `${SITE_URL}${canonicalPath}`,
    siteName: SITE_NAME,
    type: "website",
  },
};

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
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link><ChevronRight size={14} /><Link href="/#tools">Tools</Link><ChevronRight size={14} /><span aria-current="page">Weight Converter</span>
      </nav>
      <Link href="/#tools" className="back-link"><ArrowLeft size={15} /> All tools</Link>
      <div className="tool-page-intro">
        <span className="tool-page-category">Converters & Utilities</span>
        <h1>Weight Converter</h1>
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
        </aside>
      </div>
    </main>
  );
}
