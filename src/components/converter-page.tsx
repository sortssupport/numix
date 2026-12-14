import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, ShieldCheck } from "lucide-react";
import { getTool, getToolHref } from "@/lib/tools";
import { SITE_URL } from "@/lib/site";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-json-ld";
import { AdSlot } from "@/components/ads/AdSlot";

export type ConverterFaq = { question: string; answer: string };

function safeJson(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function ConverterToolPage({
  slug,
  heading,
  canonicalPath,
  intro,
  category = "Converters & Utilities",
  applicationCategory = "UtilitiesApplication",
  relatedSlugs,
  faqs,
  formulaHeading,
  formulaBody,
  example,
  howToHeading,
  howTo,
  children,
}: {
  slug: string;
  heading?: string;
  canonicalPath: string;
  intro: string;
  category?: string;
  applicationCategory?: string;
  relatedSlugs: string[];
  faqs: ConverterFaq[];
  formulaHeading: string;
  formulaBody: ReactNode;
  example: string;
  howToHeading: string;
  howTo: string[];
  children: ReactNode;
}) {
  const tool = getTool(slug)!;
  const relatedTools = relatedSlugs
    .map((relatedSlug) => getTool(relatedSlug))
    .filter((related) => related !== undefined);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    applicationCategory,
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
        <Link href="/">Home</Link><ChevronRight size={14} /><Link href="/#tools">Tools</Link><ChevronRight size={14} /><span aria-current="page">{tool.name}</span>
      </nav>
      <Link href="/#tools" className="back-link"><ArrowLeft size={15} /> All tools</Link>
      <div className="tool-page-intro">
        <span className="tool-page-category">{category}</span>
        <h1>{heading ?? tool.name}</h1>
        <p>{intro}</p>
      </div>

      <div className="tool-page-layout">
        <div className="tool-main-column">
          {children}
          <section className="content-card" aria-labelledby="formula-heading">
            <h2 id="formula-heading">{formulaHeading}</h2>
            {formulaBody}
            <div className="example-box">
              <span>EXAMPLE</span>
              <p>{example}</p>
            </div>
          </section>
          <section className="content-card" aria-labelledby="howto-heading">
            <h2 id="howto-heading">{howToHeading}</h2>
            <ol className="howto-list">
              {howTo.map((step, index) => (
                <li key={step}><span>{index + 1}</span><p>{step}</p></li>
              ))}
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
