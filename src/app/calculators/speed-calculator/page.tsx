import type { Metadata } from "next";
import { createRouteMetadata } from "@/lib/seo";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { AdSlot } from "@/components/ads/AdSlot";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, ShieldCheck } from "lucide-react";
import { SpeedCalculator } from "@/components/speed-calculator";
import { getTool, getToolHref } from "@/lib/tools";
import { SITE_URL } from "@/lib/site";

const tool = getTool("speed-calculator")!;
const canonicalPath = "/calculators/speed-calculator";

export const metadata: Metadata = createRouteMetadata({
  title: "Speed Calculator",
  description: "Calculate speed, distance or time with unit conversions for km, metres, miles, hours, minutes, seconds, km/h, m/s and mph. Free, instant and private.",
  path: canonicalPath,
});

const faqs = [
  {
    question: "Which formulas does this calculator use?",
    answer: "Speed = Distance ÷ Time, Distance = Speed × Time, and Time = Distance ÷ Speed. Values are converted to metres and seconds internally, then converted to your chosen units.",
  },
  {
    question: "What happens if time is zero?",
    answer: "Speed cannot be calculated with zero time because division by zero is undefined. The calculator shows a validation message instead of a result.",
  },
  {
    question: "What happens if speed is zero when finding time?",
    answer: "Time cannot be calculated with zero speed. Enter a positive speed, or use another mode if you need a different result.",
  },
  {
    question: "Which unit conversions are used?",
    answer: "1 kilometre = 1000 metres, 1 mile = 1609.344 metres, 1 hour = 3600 seconds, and 1 minute = 60 seconds. Speed units are derived from those length and time factors.",
  },
  {
    question: "Are my values stored?",
    answer: "No. Calculations run locally in your browser. We do not store entered values or call an external API.",
  },
];

function safeJson(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function SpeedCalculatorPage() {
  const relatedTools = ["time-calculator", "length-converter", "percentage-calculator"]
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
        <Link href="/">Home</Link><ChevronRight size={14} /><Link href="/#tools">Tools</Link><ChevronRight size={14} /><span aria-current="page">Speed Calculator</span>
      </nav>
      <Link href="/#tools" className="back-link"><ArrowLeft size={15} /> All tools</Link>
      <div className="tool-page-intro">
        <span className="tool-page-category">Everyday</span>
        <h1>Speed Calculator</h1>
        <p>Find speed, distance or time, then see the result converted across common units with clear steps.</p>
      </div>

      <div className="tool-page-layout">
        <div className="tool-main-column">
          <SpeedCalculator />
          <section className="content-card" aria-labelledby="formula-heading">
            <h2 id="formula-heading">Speed formulas</h2>
            <p><strong>Speed</strong> = Distance ÷ Time</p>
            <p><strong>Distance</strong> = Speed × Time</p>
            <p><strong>Time</strong> = Distance ÷ Speed</p>
            <div className="example-box">
              <span>EXAMPLE</span>
              <p>100 km in 2 hours is 50 km/h. That is also 13.8889 m/s and about 31.0686 mph.</p>
            </div>
          </section>
          <section className="content-card" aria-labelledby="speed-table-heading">
            <h2 id="speed-table-heading">Speed Unit Conversion Table (km/h, m/s, mph)</h2>
            <p>Quick-reference equivalents for common road, running, and physics speeds (1 m/s = 3.6 km/h, 1 mph = 1.60934 km/h):</p>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr><th>km/h</th><th>m/s</th><th>mph</th><th>Typical Context</th></tr>
                </thead>
                <tbody>
                  <tr><td>18 km/h</td><td>5.00 m/s</td><td>11.18 mph</td><td>Brisk cycling</td></tr>
                  <tr><td>36 km/h</td><td>10.00 m/s</td><td>22.37 mph</td><td>Sprint / city traffic</td></tr>
                  <tr><td>60 km/h</td><td>16.67 m/s</td><td>37.28 mph</td><td>Urban highway</td></tr>
                  <tr><td>100 km/h</td><td>27.78 m/s</td><td>62.14 mph</td><td>Expressway cruising</td></tr>
                </tbody>
              </table>
            </div>
            <div className="example-box"><span>WORKED EXAMPLE</span><p>Driving 240 km in 3 hours 20 minutes (3.333 hours): Average speed = 240 ÷ 3.333 = 72 km/h (20 m/s or 44.74 mph).</p></div>
            <p><strong>Understanding average speed vs instantaneous speed:</strong> This calculator computes average speed across an entire trip (total distance ÷ total elapsed time). For road trips, remember to include rest stops in your elapsed time if you want realistic arrival estimates. In physics and engineering, converting km/h to m/s (divide by 3.6) is essential before plugging values into kinetic energy or momentum formulas.</p>
          </section>
          <section className="content-card" aria-labelledby="howto-heading">
            <h2 id="howto-heading">How to use this speed calculator</h2>
            <ol className="howto-list">
              <li><span>1</span><p>Choose Find speed, Find distance or Find time.</p></li>
              <li><span>2</span><p>Enter the known values and pick units for distance, time and speed.</p></li>
              <li><span>3</span><p>Read the result, all-unit conversions and step-by-step explanation instantly.</p></li>
              <li><span>4</span><p>Copy the summary if needed. Nothing is stored online.</p></li>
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
