"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  Binary,
  Cake,
  CalendarDays,
  ChartNoAxesCombined,
  Check,
  Clock3,
  Coins,
  FlaskConical,
  Globe2,
  HardDrive,
  Landmark,
  PanelsTopLeft,
  Percent,
  ReceiptText,
  Ruler,
  Scale,
  Search,
  Tag,
  Target,
  Thermometer,
  Wallet,
  X,
  Zap,
  Calculator as CalculatorIcon,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { subscribeToSections, takePendingSection } from "@/lib/section-nav";
import { categories, countForFilter, getTool, getToolHref, matchesFilter, tools, type ToolFilter } from "@/lib/tools";
import { getRecentSlugs, subscribeToRecentTools } from "@/lib/recent-tools";
import { AdSlot } from "@/components/ads/AdSlot";

const iconMap: Record<string, LucideIcon> = {
  calculator: CalculatorIcon,
  receipt: ReceiptText,
  wallet: Wallet,
  landmark: Landmark,
  percent: Percent,
  chart: ChartNoAxesCombined,
  bank: Landmark,
  cake: Cake,
  tag: Tag,
  activity: Activity,
  calendar: CalendarDays,
  clock: Clock3,
  zap: Zap,
  coins: Coins,
  ruler: Ruler,
  scale: Scale,
  thermometer: Thermometer,
  panels: PanelsTopLeft,
  flask: FlaskConical,
  "hard-drive": HardDrive,
  globe: Globe2,
  binary: Binary,
  target: Target,
};

const popularSlugs = [
  "emi-calculator",
  "bmi-calculator",
  "age-calculator",
  "currency-converter",
  "percentage-calculator",
  "discount-calculator",
];

const categoryColors: Record<string, string> = {
  Financial: "blue",
  Everyday: "violet",
  "Converters & Utilities": "green",
};

function ToolCard({ slug }: { slug: string }) {
  const tool = getTool(slug);
  if (!tool) return null;
  const Icon = iconMap[tool.icon] ?? CalculatorIcon;
  return (
    <Link className="tool-card" href={getToolHref(tool.slug)}>
      <div className={`tool-icon ${categoryColors[tool.category]}`}>
        <Icon size={20} strokeWidth={1.9} />
      </div>
      <span className="tool-category">{tool.category}</span>
      <h3>{tool.name}</h3>
      <p>{tool.description}</p>
      <span className="tool-card-link">Open tool <ArrowRight size={15} /></span>
    </Link>
  );
}

const HASH_FILTERS: Record<string, ToolFilter> = {
  calculators: "Calculators",
  converters: "Converters & Utilities",
};

export function Dashboard() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ToolFilter>("All tools");
  const recentSlugs = useSyncExternalStore(subscribeToRecentTools, getRecentSlugs, getRecentSlugs);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.isContentEditable || ["INPUT", "SELECT", "TEXTAREA"].includes(target?.tagName ?? "")) return;
      event.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  // Header/footer links point at /#calculators, /#converters, /#tools, /#about, /#contact and
  // /#tool-search. Requests arrive through section-nav (clicks, including from other pages) or
  // the URL hash (direct loads, back/forward, in-page anchors).
  useEffect(() => {
    let frame = 0;
    let focusTimer = 0;
    const showSection = (sectionId: string) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const filter = HASH_FILTERS[sectionId];
        if (filter) {
          setCategory(filter);
          setQuery("");
        }
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
        if (sectionId === "tool-search") {
          const focusSearch = () => searchRef.current?.focus({ preventScroll: true });
          focusSearch();
          // A route change can move focus after this frame; take it back once.
          focusTimer = window.setTimeout(() => {
            if (document.activeElement !== searchRef.current) focusSearch();
          }, 400);
        }
      });
    };
    const showHash = () => {
      const sectionId = decodeURIComponent(window.location.hash.slice(1));
      if (sectionId) showSection(sectionId);
    };

    const pending = takePendingSection();
    if (pending) showSection(pending);
    else showHash();

    const unsubscribe = subscribeToSections(showSection);
    window.addEventListener("hashchange", showHash);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(focusTimer);
      unsubscribe();
      window.removeEventListener("hashchange", showHash);
    };
  }, []);

  const filteredTools = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return tools.filter((tool) => {
      const matchesCategory = matchesFilter(tool, category);
      const matchesSearch = !normalizedQuery
        || `${tool.name} ${tool.description} ${tool.category}`.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesSearch;
    });
  }, [category, query]);

  const recent = recentSlugs.map((slug) => getTool(slug)).filter((tool) => tool !== undefined);

  return (
    <main>
      <section className="hero">
        <div className="hero-content">
          <h1>Everyday Calculators<br /><span>&amp; Converters</span></h1>
          <p>Fast, accurate and free online calculators for everyday life. No sign-up and no clutter. Type in your numbers and get an answer.</p>
          <a className="hero-cta" href="#tools">Explore all tools <ArrowDownRight size={17} /></a>
          <div className="hero-trust">
            <span><Check size={15} /> {tools.length} useful tools</span>
            <span><Check size={15} /> Free, always</span>
            <span><Check size={15} /> Private by design</span>
          </div>
        </div>
        <div className="hero-card">
          <div className="hero-card-top"><span className="hero-card-icon"><Check size={18} /></span><span>Privacy comes standard</span></div>
          <div className="hero-card-message">Your numbers<br /><span>never leave</span> this page.</div>
          <div className="hero-card-divider" />
          <div className="hero-card-bottom"><span>Local calculations</span><span className="hero-card-trend"><Check size={15} /> No storage</span></div>
        </div>
      </section>

      <div className="page-width"><AdSlot slot="top" /></div>

      <section className="popular-section page-width" aria-labelledby="popular-heading">
        <div className="section-heading compact-heading">
          <div><h2 id="popular-heading">Popular tools</h2></div>
          <a className="text-link" href="#tools">Browse all {tools.length} <ArrowRight size={16} /></a>
        </div>
        <div className="popular-grid">
          {popularSlugs.map((slug, index) => {
            const tool = getTool(slug);
            if (!tool) return null;
            const Icon = iconMap[tool.icon] ?? CalculatorIcon;
            return (
              <Link className="popular-card" href={getToolHref(slug)} key={slug}>
                <span className={`popular-icon popular-icon-${index}`}><Icon size={19} /></span>
                <span className="popular-name">{tool.name}</span>
                <ArrowRight className="popular-arrow" size={16} />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="tools-section page-width" id="tools">
        {/* Targets for /#calculators and /#converters, so the router's own hash scroll lands here too. */}
        <span id="calculators" className="section-anchor" aria-hidden="true" />
        <span id="converters" className="section-anchor" aria-hidden="true" />
        <div className="section-heading tools-heading">
          <div>
            <h2>Find the right tool</h2>
            <p>Purpose-built calculators and converters, ready when you are.</p>
          </div>
          <label className="tool-search" id="tool-search">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              ref={searchRef}
              placeholder="Search any calculator or converter..."
              aria-label="Search any calculator or converter"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query && <button type="button" aria-label="Clear search" onClick={() => setQuery("")}><X size={17} /></button>}
            {!query && <kbd>/</kbd>}
          </label>
        </div>
        <div className="tool-filters" aria-label="Filter tools by category">
          {categories.map((item) => (
            <button
              type="button"
              className={`filter-chip${category === item ? " active" : ""}`}
              key={item}
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
            >
              {item}
              <span>{countForFilter(item)}</span>
            </button>
          ))}
        </div>
        <div className="tool-grid">
          {filteredTools.map((tool) => <ToolCard key={tool.slug} slug={tool.slug} />)}
        </div>
        {filteredTools.length === 0 && (
          <div className="empty-search">
            <Search size={24} />
            <h3>No matching tools</h3>
            <p>Try a different search or choose another category.</p>
            <button type="button" className="secondary-button" onClick={() => { setQuery(""); setCategory("All tools"); }}>Clear filters</button>
          </div>
        )}
        <p className="results-count">Showing {filteredTools.length} of {tools.length} tools</p>
      </section>

      <section className="recent-section page-width" aria-labelledby="recent-heading">
        <div className="section-heading compact-heading">
          <div><h2 id="recent-heading">Recently used</h2></div>
          <span className="session-note">This list stays in this browser session only</span>
        </div>
        {recent.length > 0 ? (
          <div className="recent-list">
            {recent.map((tool) => {
              const Icon = iconMap[tool.icon] ?? CalculatorIcon;
              return <Link key={tool.slug} href={getToolHref(tool.slug)} className="recent-item"><span className="recent-icon"><Icon size={17} /></span><span>{tool.name}</span><ArrowRight size={15} /></Link>;
            })}
          </div>
        ) : (
          <div className="recent-empty"><Clock3 size={18} /><span>Tools you open will appear here while you browse. Nothing is saved.</span></div>
        )}
      </section>

      <section className="privacy-banner page-width" id="about">
        <span className="privacy-icon"><Check size={20} /></span>
        <div><strong>Private by design</strong><p>Your calculations are processed locally in your browser. We do not store your entered values or calculation history.</p></div>
        <span className="privacy-lock">No accounts&nbsp; · &nbsp;No input storage&nbsp; · &nbsp;Local calculations</span>
      </section>

      <section className="bottom-cta page-width" id="contact">
        <div><h2>Make the numbers make sense.</h2><p>Free to use, with your privacy built in. Questions about data handling? See our <Link href="/privacy">privacy policy</Link> or <Link href="/contact">contact us</Link>.</p></div>
        <a className="hero-cta" href="#tools">Browse all tools <ArrowRight size={16} /></a>
      </section>
      <section className="ecosystem-showcase page-width" aria-labelledby="ecosystem-heading">
        <h2 id="ecosystem-heading">More Free Tools from SortsToolStack</h2>
        <p>Explore more useful tools across our product family.</p>
        <div>
          <a href="https://sortstoolstack.in" target="_blank" rel="noopener">SortsToolStack Hub</a>
          <a href="https://devtools.sortstoolstack.in" target="_blank" rel="noopener">DevTools</a>
          <a href="https://imvora.sortstoolstack.in" target="_blank" rel="noopener">IMVORA</a>
          <a href="https://pulsegrid.sortstoolstack.in" target="_blank" rel="noopener">PulseGrid</a>
          <a href="https://pageox.sortstoolstack.in" target="_blank" rel="noopener">PageOx</a>
        </div>
      </section>
    </main>
  );
}
