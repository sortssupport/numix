import type { Metadata } from "next";
import { createRouteMetadata } from "@/lib/seo";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { AdSlot } from "@/components/ads/AdSlot";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, ShieldCheck } from "lucide-react";
import { AgeCalculator } from "@/components/age-calculator";
import { getTool, getToolHref } from "@/lib/tools";
import { SITE_URL } from "@/lib/site";

const tool = getTool("age-calculator")!;
const canonicalPath = "/calculators/age-calculator";

export const metadata: Metadata = createRouteMetadata({
  title: "Age Calculator",
  description: "Calculate your exact age in years, months, days, total weeks and days until your next birthday. Includes leap-year birthdays and custom dates.",
  path: canonicalPath,
});

const faqs = [
  {
    question: "How is my age calculated?",
    answer: "The calculator compares calendar years, months and days, then calculates total elapsed days using calendar dates. It does not estimate age by dividing by 365.",
  },
  {
    question: "How are February 29 birthdays handled?",
    answer: "In a non-leap year, a February 29 birthday is treated as February 28. In leap years, the birthday remains February 29.",
  },
  {
    question: "What does total months lived mean?",
    answer: "It is the number of complete calendar months since your date of birth. Weeks are complete seven-day periods, and days are the exact elapsed calendar days.",
  },
  {
    question: "Can I calculate my age on a date in the past or future?",
    answer: "Yes. Choose any valid custom date on or after your birth date to see your age on that date. Your current age and next birthday are still calculated for today.",
  },
  {
    question: "Are my dates stored?",
    answer: "No. The calculation runs locally in your browser. We do not store entered dates or calculation history.",
  },
];

function safeJson(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function AgeCalculatorPage() {
  const relatedTools = ["date-difference-calculator", "bmi-calculator", "time-calculator"]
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
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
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
        <Link href="/">Home</Link><ChevronRight size={14} /><Link href="/#tools">Tools</Link><ChevronRight size={14} /><span aria-current="page">Age Calculator</span>
      </nav>
      <Link href="/#tools" className="back-link"><ArrowLeft size={15} /> All tools</Link>
      <div className="tool-page-intro">
        <span className="tool-page-category">Everyday</span>
        <h1>Age Calculator</h1>
        <p>Find your exact age, time lived and next birthday with accurate calendar calculations.</p>
      </div>

      <div className="tool-page-layout">
        <div className="tool-main-column">
          <AgeCalculator />
          <section className="content-card" aria-labelledby="formula-heading">
            <h2 id="formula-heading">Formula explained</h2>
            <p>Age is found by counting complete calendar years, then complete calendar months and remaining days from the last calendar anniversary. Total days are the exact difference between the two dates; total weeks are completed seven-day periods. No 365-day approximation is used.</p>
            <div className="example-box"><span>EXAMPLE</span><p>A person born on 29 February 2000 is 21 years old on 28 February 2021 under the non-leap-year birthday convention used here.</p></div>
          </section>
          <section className="content-card" aria-labelledby="age-table-heading">
            <h2 id="age-table-heading">Age Milestones &amp; Exact Duration Reference</h2>
            <p>Common age milestones expressed in approximate days, weeks, and months (accounting for leap years every 4 years):</p>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr><th>Age Milestone</th><th>Total Months</th><th>Approx. Weeks</th><th>Approx. Days</th></tr>
                </thead>
                <tbody>
                  <tr><td>1 Year</td><td>12 months</td><td>52 weeks</td><td>365–366 days</td></tr>
                  <tr><td>5 Years</td><td>60 months</td><td>260 weeks</td><td>1,826 days</td></tr>
                  <tr><td>18 Years (Legal Adult)</td><td>216 months</td><td>939 weeks</td><td>6,574 days</td></tr>
                  <tr><td>25 Years</td><td>300 months</td><td>1,304 weeks</td><td>9,131 days</td></tr>
                  <tr><td>60 Years (Senior Citizen)</td><td>720 months</td><td>3,130 weeks</td><td>21,915 days</td></tr>
                </tbody>
              </table>
            </div>
            <div className="example-box"><span>WORKED EXAMPLE</span><p>Born on 15 August 1998 and checked on 14 December 2026: Exact age is 28 years, 3 months, and 29 days (over 10,348 days lived). If born on 29 February in a leap year, non-leap-year birthdays are celebrated on 28 February or 1 March depending on local convention.</p></div>
            <p><strong>Practical uses for exact age calculation:</strong> Exact age in years, months, and days is frequently required for Indian government exam eligibility cutoffs (UPSC, SSC, banking), school admissions, passport and visa applications, retirement planning, and insurance underwriting. Unlike rough 365-day division, this calculator accounts for actual month lengths (28, 29, 30, or 31 days) and leap years between your date of birth and the target date. You can also set a custom future or past target date to check your exact age on an upcoming exam date or historical milestone.</p>
          </section>
          <section className="content-card" aria-labelledby="howto-heading">
            <h2 id="howto-heading">How to use this tool</h2>
            <ol className="howto-list">
              <li><span>1</span><p>Enter your date of birth. Future birth dates are rejected.</p></li>
              <li><span>2</span><p>Read your age today, completed months, weeks and total days, plus your next birthday countdown.</p></li>
              <li><span>3</span><p>Optionally choose a custom date to calculate your age on that day.</p></li>
              <li><span>4</span><p>Copy your results or reset the form to start over.</p></li>
            </ol>
          </section>
          <section className="content-card faq-section" aria-labelledby="faq-heading">
            <h2 id="faq-heading">Frequently asked questions</h2>
            {faqs.map((faq) => <details className="faq-item" key={faq.question}><summary>{faq.question}<ChevronRight size={17} /></summary><p>{faq.answer}</p></details>)}
          </section>
        </div>
        <aside className="tool-aside">
          <div className="aside-privacy"><span className="aside-check"><ShieldCheck size={18} /></span><strong>Private by design</strong><p>Your calculations are processed locally in your browser. We do not store your entered values or calculation history.</p></div>
          <div className="aside-links"><h2>Related tools</h2>
            {relatedTools.map((related) => <Link href={getToolHref(related.slug)} key={related.slug}><span>{related.name}</span><ArrowRight size={15} /></Link>)}
          </div>
          <AdSlot slot="sidebar" />
        </aside>
      </div>
    </main>
  );
}
