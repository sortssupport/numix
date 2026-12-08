import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, ShieldCheck } from "lucide-react";
import { TimeCalculator } from "@/components/time-calculator";
import { getTool, getToolHref } from "@/lib/tools";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const tool = getTool("time-calculator")!;
const canonicalPath = "/calculators/time-calculator";

export const metadata: Metadata = {
  title: "Time Calculator",
  description: "Add or subtract time, convert seconds, sum durations, find the span between two clock times with midnight crossing, and convert 12-hour and 24-hour formats. Free, instant and private.",
  alternates: { canonical: canonicalPath },
  openGraph: {
    title: "Time Calculator | NUMIX",
    description: "Work with hours, minutes and seconds: add, subtract, convert, sum durations and calculate time between clocks.",
    url: `${SITE_URL}${canonicalPath}`,
    siteName: SITE_NAME,
    type: "website",
  },
};

const faqs = [
  {
    question: "How do clock add and subtract handle midnight?",
    answer: "The calculator converts the start time and duration to seconds, combines them, then wraps the result into a 24-hour clock. A day offset of +1 or −1 shows when the result moves into the next or previous day.",
  },
  {
    question: "What does Allow crossing midnight mean?",
    answer: "In Between times mode, if the end clock is earlier than the start clock, enabling this option treats the end time as falling on the next day (for example 22:00 to 06:00 is 8 hours).",
  },
  {
    question: "Can a duration be negative?",
    answer: "Yes when subtracting durations, or when converting a negative second total. The result is shown with a minus sign and an exact total seconds value.",
  },
  {
    question: "How does 12-hour conversion work?",
    answer: "00:00 is 12:00 AM, 12:00 is 12:00 PM, hours 13–23 map to 1–11 PM, and hours 1–11 stay AM. Minutes and seconds are unchanged.",
  },
  {
    question: "Are my times stored?",
    answer: "No. Calculations run locally in your browser. We do not store entered values or call an external API.",
  },
];

function safeJson(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function TimeCalculatorPage() {
  const relatedTools = ["date-difference-calculator", "age-calculator", "percentage-calculator"]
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
        <Link href="/">Home</Link><ChevronRight size={14} /><Link href="/#tools">Tools</Link><ChevronRight size={14} /><span aria-current="page">Time Calculator</span>
      </nav>
      <Link href="/#tools" className="back-link"><ArrowLeft size={15} /> All tools</Link>
      <div className="tool-page-intro">
        <span className="tool-page-category">Everyday</span>
        <h1>Time Calculator</h1>
        <p>Add, subtract and convert hours, minutes and seconds with clear steps and midnight-aware clock math.</p>
      </div>

      <div className="tool-page-layout">
        <div className="tool-main-column">
          <TimeCalculator />
          <section className="content-card" aria-labelledby="formula-heading">
            <h2 id="formula-heading">How time is calculated</h2>
            <p><strong>Total seconds</strong> = hours × 3600 + minutes × 60 + seconds.</p>
            <p><strong>Clock shifts</strong> convert a time of day to seconds past midnight, add or subtract the duration, then wrap with modulo 86,400.</p>
            <p><strong>Between times</strong> uses end − start, adding 86,400 when midnight crossing is enabled and the end is earlier.</p>
            <div className="example-box">
              <span>EXAMPLE</span>
              <p>09:30:00 plus 2h 45m is 12:15:00. 22:00 to 06:00 with midnight crossing is 8h 0m 0s. 3661 seconds is 1h 1m 1s.</p>
            </div>
          </section>
          <section className="content-card" aria-labelledby="howto-heading">
            <h2 id="howto-heading">How to use this time calculator</h2>
            <ol className="howto-list">
              <li><span>1</span><p>Pick a mode: clock add/subtract, sum or subtract durations, convert seconds, between times, or 12h/24h.</p></li>
              <li><span>2</span><p>Enter times with the hour / minute / second controls. Switch 12-hour or 24-hour when working with clock times.</p></li>
              <li><span>3</span><p>Read the instant result and the worked calculation steps.</p></li>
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
