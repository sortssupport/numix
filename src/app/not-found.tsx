import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "NUMIX Page Not Found | Online Calculators & Converters",
  description: "The NUMIX page you requested could not be found. Browse the available free online calculators and converters to continue, or return to the homepage.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "NUMIX Page Not Found | Online Calculators & Converters",
    description: "The NUMIX page you requested could not be found. Browse the available free online calculators and converters to continue, or return to the homepage.",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "NUMIX Page Not Found | Online Calculators & Converters",
    description: "The NUMIX page you requested could not be found. Browse the available free online calculators and converters to continue, or return to the homepage.",
  },
};

export default function NotFound() {
  return (
    <main className="not-found-page page-width">
      <span>404</span>
      <h1>We could not find that page</h1>
      <p>The link may be outdated or the address may have changed. Browse the NUMIX calculators and converters to continue.</p>
      <nav className="not-found-links" aria-label="Tool navigation">
        <Link className="hero-cta" href="/#calculators">Browse calculators</Link>
        <Link className="hero-cta" href="/#converters">Browse converters</Link>
        <Link href="/">Return home</Link>
      </nav>
    </main>
  );
}
