import type { Metadata } from "next";
import { createRouteMetadata } from "@/lib/seo";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { AdSlot } from "@/components/ads/AdSlot";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, ShieldCheck } from "lucide-react";
import { BmiCalculator } from "@/components/bmi-calculator";
import { getTool, getToolHref } from "@/lib/tools";
import { SITE_URL } from "@/lib/site";

const tool = getTool("bmi-calculator")!;
const canonicalPath = "/calculators/bmi-calculator";

export const metadata: Metadata = createRouteMetadata({
  title: "BMI Calculator",
  description: "Calculate body mass index from height and weight in metric or imperial units, with adult WHO categories, healthy-weight range and a clear child-mode disclaimer. Private and free.",
  path: canonicalPath,
});

const faqs = [
  {
    question: "How is BMI calculated?",
    answer: "BMI = weight in kilograms ÷ (height in metres)². Height and weight entered in feet/inches or pounds are converted before the formula is applied.",
  },
  {
    question: "Which adult categories are used?",
    answer: "Adult results use commonly recognized WHO screening thresholds: underweight below 18.5, healthy weight 18.5–24.9, overweight 25.0–29.9, and obesity classes from 30.0 upward.",
  },
  {
    question: "Is BMI a diagnosis?",
    answer: "No. BMI is a screening measure based only on height and weight. It does not diagnose health conditions and should not replace professional medical advice.",
  },
  {
    question: "Why doesn’t child mode show a category?",
    answer: "Children and teenagers need age- and sex-specific BMI-for-age percentiles. This calculator does not include those growth references, so it shows the numeric BMI only and does not apply adult labels.",
  },
  {
    question: "Are my measurements stored?",
    answer: "No. Calculations run locally in your browser. We do not store entered values or call an external API.",
  },
];

function safeJson(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function BmiCalculatorPage() {
  const relatedTools = ["age-calculator", "percentage-calculator", "discount-calculator"]
    .map((slug) => getTool(slug))
    .filter((related) => related !== undefined);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    applicationCategory: "HealthApplication",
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
        <Link href="/">Home</Link><ChevronRight size={14} /><Link href="/#tools">Tools</Link><ChevronRight size={14} /><span aria-current="page">BMI Calculator</span>
      </nav>
      <Link href="/#tools" className="back-link"><ArrowLeft size={15} /> All tools</Link>
      <div className="tool-page-intro">
        <span className="tool-page-category">Everyday</span>
        <h1>BMI Calculator</h1>
        <p>Convert height and weight into body mass index, with adult screening categories and clear limits for child assessment.</p>
      </div>

      <div className="tool-page-layout">
        <div className="tool-main-column">
          <BmiCalculator />
          <section className="content-card" aria-labelledby="formula-heading">
            <h2 id="formula-heading">BMI formula</h2>
            <p><strong>BMI</strong> = weight (kg) ÷ height (m)<sup>2</sup>.</p>
            <p>Imperial inputs are converted first: 1 lb = 0.45359237 kg, and height in feet/inches is converted to centimetres (1 in = 2.54 cm) then metres.</p>
            <div className="example-box">
              <span>EXAMPLE</span>
              <p>At 70 kg and 175 cm, BMI = 70 ÷ (1.75)<sup>2</sup> ≈ 22.9, which sits in the adult healthy-weight band (18.5–24.9).</p>
            </div>
          </section>
          <section className="content-card" aria-labelledby="bmi-table-heading">
            <h2 id="bmi-table-heading">WHO Adult BMI Categories Reference Table</h2>
            <p>Standard World Health Organization (WHO) Body Mass Index classifications for adults aged 20 and above:</p>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr><th>BMI Range (kg/m²)</th><th>WHO Category</th><th>Healthy Weight (170 cm / 5&apos;7&quot;)</th></tr>
                </thead>
                <tbody>
                  <tr><td>Below 18.5</td><td>Underweight</td><td>Under 53.5 kg</td></tr>
                  <tr><td>18.5 – 24.9</td><td>Normal weight</td><td>53.5 – 72.0 kg</td></tr>
                  <tr><td>25.0 – 29.9</td><td>Overweight</td><td>72.3 – 86.4 kg</td></tr>
                  <tr><td>30.0 and above</td><td>Obesity</td><td>86.7 kg and above</td></tr>
                </tbody>
              </table>
            </div>
            <div className="example-box"><span>WORKED EXAMPLE</span><p>For a person weighing 68 kg at 1.72 m (172 cm) height: BMI = 68 ÷ (1.72 × 1.72) = 68 ÷ 2.9584 = 22.99 kg/m² (Normal weight).</p></div>
            <p><strong>Limitations of BMI:</strong> BMI is a fast screening metric, not a direct measure of body fat or muscle mass. Athletes with high muscle mass may score in the overweight range despite low body fat.</p>
          </section>
          <section className="content-card" aria-labelledby="howto-heading">
            <h2 id="howto-heading">How to use this BMI calculator</h2>
            <ol className="howto-list">
              <li><span>1</span><p>Choose adult or child/teen mode. Child mode requires age (2–19).</p></li>
              <li><span>2</span><p>Enter height in cm or feet/inches, and weight in kg or pounds.</p></li>
              <li><span>3</span><p>Review BMI, the visual scale, and—for adults—category, healthy-weight range and weight difference.</p></li>
              <li><span>4</span><p>Treat the result as a screening reference, not a diagnosis.</p></li>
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
