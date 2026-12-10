import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { HashLink } from "@/components/hash-link";
import { SiteHeader } from "@/components/site-header";
import { AdSenseScript } from "@/components/ads/AdSenseScript";
import { AdSlot } from "@/components/ads/AdSlot";
import { COMPANY_NAME, COPYRIGHT_YEAR, SITE_NAME, SITE_URL, SUPPORT_EMAIL } from "@/lib/site";
import { companyPages, legalPages, siteMapPage } from "@/lib/site-pages";
import { SHARE_IMAGE } from "@/lib/seo";
import "./globals.css";

const brandSans = Plus_Jakarta_Sans({ subsets: ["latin"], display: "swap", variable: "--font-sans" });

export const viewport: Viewport = { themeColor: "#0a1440" };


export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | Free Online Calculators & Converters`,
    template: "%s",
  },
  description: "Explore free, fast and private online calculators and converters for everyday decisions, finance, dates, measurements and more with NUMIX.",
  applicationName: SITE_NAME,
  authors: [{ name: COMPANY_NAME, url: "https://sortstoolstack.in" }],
  creator: COMPANY_NAME,
  publisher: COMPANY_NAME,
  category: "utilities",
  // Stop mobile browsers turning results such as "12,398" into phone-number links.
  formatDetection: { telephone: false, address: false, email: false },
  robots: { index: true, follow: true },
  openGraph: {
    title: `${SITE_NAME} | Free Online Calculators & Converters`,
    description: "Free, fast and private online calculators and converters for everyday decisions.",
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_IN",
    type: "website",
    images: [SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | Free Online Calculators & Converters`,
    description: "Free, fast and private online calculators and converters for everyday decisions.",
    images: [SHARE_IMAGE],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={brandSans.variable} data-scroll-behavior="smooth">
      <body>
        <SiteHeader />
        <AdSenseScript />
        {children}
        <AdSlot slot="below" />
        <footer className="site-footer">
          <div className="footer-inner">
            <Link className="footer-brand" href="/" aria-label={`${SITE_NAME} home`}><Image className="footer-mark" src="/logo.png" alt="" width={22} height={22} /><Image className="footer-wordmark" src="/wordmark.png" alt="" width={63} height={14} /></Link>
            <p>Useful tools for everyday decisions. Built with privacy in mind.</p>
            <nav className="footer-links" aria-label="Footer"><HashLink href="/#tools">All tools</HashLink>{[...companyPages, ...legalPages, siteMapPage].map((page) => <Link key={page.path} href={page.path}>{page.label}</Link>)}</nav>
          </div>
          <div className="ecosystem-links page-width">
            <h2>More Free Tools from SortsToolStack</h2>
            <div>
              <a href="https://sortstoolstack.in" target="_blank" rel="noopener">SortsToolStack Hub</a>
              <a href="https://devtools.sortstoolstack.in" target="_blank" rel="noopener">DevTools</a>
              <a href="https://imvora.sortstoolstack.in" target="_blank" rel="noopener">IMVORA</a>
              <a href="https://pulsegrid.sortstoolstack.in" target="_blank" rel="noopener">PulseGrid</a>
              <a href="https://pageox.sortstoolstack.in" target="_blank" rel="noopener">PageOx</a>
            </div>
          </div>
          <div className="footer-bottom">
            <span className="copyright">© {COPYRIGHT_YEAR} {COMPANY_NAME}. All rights reserved.</span>
            <a className="footer-email" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
          </div>
        </footer>
      </body>
    </html>
  );
}
