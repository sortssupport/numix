import type { Metadata } from "next";
import { createRouteMetadata } from "@/lib/seo";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { AdSlot } from "@/components/ads/AdSlot";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, ShieldCheck } from "lucide-react";
import { CurrencyConverter } from "@/components/currency-converter";
import { FALLBACK_RATES_DATE, FALLBACK_RATES_LABEL, FRANKFURTER_PROVIDER_LABEL } from "@/lib/currency-rates";
import { getTool, getToolHref } from "@/lib/tools";
import { SITE_URL } from "@/lib/site";

const tool = getTool("currency-converter")!;
const canonicalPath = "/converters/currency-converter";

export const metadata: Metadata = createRouteMetadata({
  title: "Currency Converter",
  description: "Convert amounts between INR, USD, EUR, GBP, AED, JPY and every Frankfurter currency using browser-fetched reference rates with a dated offline fallback. Free and private.",
  path: canonicalPath,
});

const faqs = [
  {
    question: "Are the rates live?",
    answer: "Your browser fetches Frankfurter v2 reference rates directly (no NUMIX backend). Results are labelled “Live rate fetched”. If that request fails, a dated static fallback is used and labelled “Indicative fallback rate” — never as live. These are reference rates, not tick-by-tick market quotes.",
  },
  {
    question: "Do I need an API key or database?",
    answer: "No. Frankfurter requires no API key. Offline fallback needs no key, database or backend.",
  },
  {
    question: "Which currencies are supported?",
    answer: "All fiat currencies returned by Frankfurter’s /currencies endpoint (type=currency), including INR, USD, EUR, GBP, AED, SAR, JPY, AUD, CAD, SGD and many more. The list is not hardcoded when the API responds.",
  },
  {
    question: "Is my amount sent to the API?",
    answer: "No. Only currency codes are requested. Conversion multiplies your amount by the rate locally in JavaScript.",
  },
  {
    question: "Are my amounts stored?",
    answer: "No. Conversions run in your browser. Rates may be cached in memory for up to 60 minutes. There is no account, localStorage, sessionStorage, IndexedDB or conversion history.",
  },
];

function safeJson(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function CurrencyConverterPage() {
  const relatedTools = ["percentage-calculator", "gst-calculator", "savings-goal-calculator"]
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
        <Link href="/">Home</Link><ChevronRight size={14} /><Link href="/#tools">Tools</Link><ChevronRight size={14} /><span aria-current="page">Currency Converter</span>
      </nav>
      <Link href="/#tools" className="back-link"><ArrowLeft size={15} /> All tools</Link>
      <div className="tool-page-intro">
        <span className="tool-page-category">Converters & Utilities</span>
        <h1>Currency Converter</h1>
        <p>Convert with Frankfurter reference rates in your browser, clear last-updated timestamps, and an offline fallback that never pretends to be live.</p>
      </div>

      <div className="tool-page-layout">
        <div className="tool-main-column">
          <CurrencyConverter />
          <section className="content-card" aria-labelledby="formula-heading">
            <h2 id="formula-heading">How conversion works</h2>
            <p><strong>Converted amount</strong> = amount × (destination rate ÷ source rate), using USD-based Frankfurter quotes when live, or the dated fallback table when offline.</p>
            <p>Provider: <strong>{FRANKFURTER_PROVIDER_LABEL}</strong>. Offline dataset: <strong>{FALLBACK_RATES_LABEL}</strong> dated <strong>{FALLBACK_RATES_DATE}</strong>.</p>
            <div className="example-box">
              <span>EXAMPLE</span>
              <p>100 USD to INR multiplies 100 by the USD→INR rate locally. The amount is never sent to Frankfurter — only the currency pair codes are requested.</p>
            </div>
          </section>
          <section className="content-card" aria-labelledby="currency-table-heading">
            <h2 id="currency-table-heading">Major INR Currency Reference Pairs</h2>
            <p>Indicative reference pairs commonly converted against the Indian Rupee (INR). Live rates update automatically in your browser when online:</p>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr><th>Currency Pair</th><th>Code</th><th>Common Travel / Remittance Amounts</th></tr>
                </thead>
                <tbody>
                  <tr><td>US Dollar to INR</td><td>USD → INR</td><td>$1, $100, $1,000</td></tr>
                  <tr><td>Euro to INR</td><td>EUR → INR</td><td>€1, €100, €1,000</td></tr>
                  <tr><td>British Pound to INR</td><td>GBP → INR</td><td>£1, £100, £1,000</td></tr>
                  <tr><td>UAE Dirham to INR</td><td>AED → INR</td><td>1 AED, 100 AED, 1,000 AED</td></tr>
                  <tr><td>Singapore Dollar to INR</td><td>SGD → INR</td><td>S$1, S$100, S$1,000</td></tr>
                  <tr><td>Japanese Yen to INR</td><td>JPY → INR</td><td>¥100, ¥10,000, ¥100,000</td></tr>
                </tbody>
              </table>
            </div>
          </section>
          <section className="content-card" aria-labelledby="howto-heading">
            <h2 id="howto-heading">How to use this currency converter</h2>
            <ol className="howto-list">
              <li><span>1</span><p>Enter an amount. Search and pick from/to currencies (flags and symbols included). Use Swap to reverse the pair.</p></li>
              <li><span>2</span><p>Read the converted amount, unit rate, inverse rate and publication date.</p></li>
              <li><span>3</span><p>Check Live rate fetched vs Indicative fallback rate. Refresh to clear the in-memory cache.</p></li>
              <li><span>4</span><p>Copy the summary or reset. Nothing is persisted after you leave.</p></li>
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
