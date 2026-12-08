import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, ShieldCheck } from "lucide-react";
import { SpeedCalculator } from "@/components/speed-calculator";
import { getTool, getToolHref } from "@/lib/tools";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const tool = getTool("speed-calculator")!;
const canonicalPath = "/calculators/speed-calculator";

export const metadata: Metadata = {
  title: "Speed Calculator",
  description: "Calculate speed, distance or time with unit conversions for km, metres, miles, hours, minutes, seconds, km/h, m/s and mph. Free, instant and private.",
  alternates: { canonical: canonicalPath },
  openGraph: {
    title: "Speed Calculator | NUMIX",
    description: "Solve Speed = Distance ÷ Time, Distance = Speed × Time, or Time = Distance ÷ Speed with step-by-step explanations.",
    url: `${SITE_URL}${canonicalPath}`,
    siteName: SITE_NAME,
    type: "website",
  },
};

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
        </aside>
      </div>
    </main>
  );
}
