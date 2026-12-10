"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { HashLink } from "@/components/hash-link";
import { SITE_NAME } from "@/lib/site";

const links = [
  { label: "Home", href: "/" },
  { label: "Calculators", href: "/#calculators" },
  { label: "Converters", href: "/#converters" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" href="/" aria-label={`${SITE_NAME} home`} onClick={() => setMenuOpen(false)}>
          <Image className="brand-mark" src="/logo.png" alt="" width={34} height={34} loading="eager" />
          <Image className="brand-wordmark" src="/wordmark.png" alt="" width={90} height={20} loading="eager" />
        </Link>
        <nav className={`main-nav${menuOpen ? " is-open" : ""}`} aria-label="Main navigation">
          {links.map((link) => (
            <HashLink key={link.label} href={link.href} onClick={() => setMenuOpen(false)}>
              {link.label}
            </HashLink>
          ))}
        </nav>
        <HashLink className="header-search" href="/#tool-search" onClick={() => setMenuOpen(false)}>
          <span>Search tools</span>
          <kbd>/</kbd>
        </HashLink>
        <button
          className="mobile-menu-button"
          type="button"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
    </header>
  );
}
