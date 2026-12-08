import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { HashLink } from "@/components/hash-link";
import { SiteHeader } from "@/components/site-header";
import { COMPANY_NAME, COPYRIGHT_YEAR, SITE_NAME, SITE_URL, SUPPORT_EMAIL } from "@/lib/site";
import "./globals.css";

const brandSans = Plus_Jakarta_Sans({ subsets: ["latin"], display: "swap", variable: "--font-sans" });

export const viewport: Viewport = { themeColor: "#0a1440" };


export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | Everyday Calculators & Converters`,
    template: `%s | ${SITE_NAME}`,
  },
  description: "Free, fast, private everyday calculators and converters.",
  applicationName: SITE_NAME,
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={brandSans.variable} data-scroll-behavior="smooth">
      <body>
        <SiteHeader />
        {children}
        <footer className="site-footer">
          <div className="footer-inner">
            <Link className="footer-brand" href="/" aria-label={`${SITE_NAME} home`}><Image className="footer-mark" src="/logo.png" alt="" width={22} height={22} /><Image className="footer-wordmark" src="/wordmark.png" alt="" width={63} height={14} /></Link>
            <p>Useful tools for everyday decisions. Built with privacy in mind.</p>
            <div className="footer-links"><HashLink href="/#tools">All tools</HashLink><HashLink href="/#about">Privacy</HashLink><a href={`mailto:${SUPPORT_EMAIL}`}>Contact</a></div>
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
