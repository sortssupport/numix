import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, ShieldCheck } from "lucide-react";
import { DateDifferenceCalculator } from "@/components/date-difference-calculator";
import { getTool, getToolHref } from "@/lib/tools";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const tool = getTool("date-difference-calculator")!;
const canonicalPath = "/calculators/date-difference-calculator";

export const metadata: Metadata = {
  title: "Date Difference Calculator",
  description: "Calculate days, weeks, months and years between two dates, with weekdays, weekends, optional business days, and date add or subtract modes. Free, instant and private.",
  alternates: { canonical: canonicalPath },
  openGraph: {
    title: "Date Difference Calculator | NUMIX",
    description: "Find the exact span between dates, count business days, or add and subtract durations with leap-year accuracy.",
    url: `${SITE_URL}${canonicalPath}`,
    siteName: SITE_NAME,
    type: "website",
  },
};

const faqs = [
  {
    question: "What does Include end date mean?",
    answer: "When off, the calculator counts the gap between the dates (1 January to 8 January is 7 days). When on, both dates are counted (that same range becomes 8 days).",
  },
  {
    question: "How are business days counted?",
    answer: "Business days are Monday through Friday. Saturdays and Sundays are excluded. Public holidays and local working-day rules are not applied.",
  },
  {
    question: "Are leap years handled?",
    answer: "Yes. Day totals and calendar year/month/day breakdowns use Gregorian calendar month lengths, including 29 February in leap years.",
  },
  {
    question: "What do Add and Subtract modes do?",
    answer: "They shift a base date by whole years, months and days. If a month is shorter than the starting day (for example 31 January plus one month), the result is clamped to the last valid day of the target month.",
  },
  {
    question: "Are my dates stored?",
    answer: "No. Calculations run locally in your browser. We do not store entered values or call an external API.",
  },
];

function safeJson(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function DateDifferenceCalculatorPage() {
  const relatedTools = ["age-calculator", "time-calculator", "bmi-calculator"]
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
        <Link href="/">Home</Link><ChevronRight size={14} /><Link href="/#tools">Tools</Link><ChevronRight size={14} /><span aria-current="page">Date Difference Calculator</span>
      </nav>
      <Link href="/#tools" className="back-link"><ArrowLeft size={15} /> All tools</Link>
      <div className="tool-page-intro">
        <span className="tool-page-category">Everyday</span>
        <h1>Date Difference Calculator</h1>
        <p>Measure the span between dates, or add and subtract years, months and days with calendar accuracy.</p>
      </div>

      <div className="tool-page-layout">
        <div className="tool-main-column">
          <DateDifferenceCalculator />
          <section className="content-card" aria-labelledby="formula-heading">
            <h2 id="formula-heading">How the dates are counted</h2>
            <p><strong>Total days</strong> use exact UTC calendar-day differences. Enabling Include end date adds one day so both endpoints are counted.</p>
            <p><strong>Years / months / days</strong> follow calendar month lengths and leap years, not a fixed 30-day month.</p>
            <p><strong>Business days</strong> count Mondays–Fridays only; holidays are not removed.</p>
            <div className="example-box">
              <span>EXAMPLE</span>
              <p>From 1 January 2024 to 8 January 2024 is 7 days (or 8 with the end date included). From 29 February 2024 plus one year lands on 28 February 2025 because 2025 is not a leap year.</p>
            </div>
          </section>
          <section className="content-card" aria-labelledby="howto-heading">
            <h2 id="howto-heading">How to use this date calculator</h2>
            <ol className="howto-list">
              <li><span>1</span><p>Choose Difference, Add duration or Subtract duration.</p></li>
              <li><span>2</span><p>Enter dates and, for difference mode, optional include-end-date and business-day options.</p></li>
              <li><span>3</span><p>Read total days, weeks, the Y/M/D breakdown, weekdays, weekends and business days instantly.</p></li>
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
