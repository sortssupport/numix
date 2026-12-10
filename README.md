# NUMIX — Everyday Calculators & Converters

A responsive collection of 26 everyday calculators and converters built with Next.js 16, React 19, TypeScript, Tailwind CSS 4 and Lucide icons. Calculators live at `/calculators/<slug>` and converters at `/converters/<slug>`; legacy `/tools/<slug>` URLs redirect permanently to those pages.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Run `npm run typecheck`, `npm run lint`, and `npm run build` to validate the app and create its static export in `out/`. `npm test` runs the calculation smoke tests, the live currency API test and the privacy audit.

## Privacy and calculation notes

- Calculations run in the browser. The app has no backend, database or browser storage for calculator inputs. AdSense scripts load only when `NEXT_PUBLIC_ADSENSE_CLIENT_ID` is configured; comply with applicable consent requirements before enabling ads in regions that require consent.
- The one network call is the currency converter, which fetches reference rates from Frankfurter (`api.frankfurter.dev`) directly from the browser. Only currency codes are requested; the amount entered is never sent. If the API is unreachable, the converter falls back to a bundled, dated rate snapshot in `src/lib/currency-rates.ts` and labels it as indicative. When refreshing that snapshot, update `FALLBACK_RATES_DATE` in the same change.
- Recently used tools are kept in JavaScript memory only for the current page session; entered values and results are not saved.
- The income tax calculator applies India's new- and old-regime rules (slabs, standard deduction, section 87A rebate, surcharge with marginal relief, 4% cess) for the financial years listed in `src/lib/income-tax-rules.ts`. It estimates tax for resident individuals below 60; special-rate income and age-based old-regime slabs are not modelled.
- The India GST calculator offers selectable example rates and an editable custom rate. GST rates vary by product and service; verify the rate for the transaction.
- The age calculator uses calendar arithmetic for exact age, lived time and next-birthday countdowns; February 29 birthdays are observed on February 28 in non-leap years.
- The time zone converter uses the browser's IANA time zone data. Times that fall in a daylight-saving gap are moved forward by the gap and flagged.
- Results are estimates; review each tool's formula and assumptions before relying on them.

## Deployment

The project targets Node.js 22.23.4 (see `.node-version`) and exports static files to `out/` for Cloudflare Pages. Use `npm ci` and `npm run build`; set the Pages build output directory to `out`. Configure `NEXT_PUBLIC_SITE_URL=https://numix.sortstoolstack.in` for canonical metadata, structured data, `sitemap.xml`, and `robots.txt`. `.env.example` documents optional AdSense client and slot IDs; without a client ID, the AdSense script and ad slots render nothing. `public/_headers` and `public/_redirects` provide static-host headers and legacy tool redirects. The site name and URL are defined once in `src/lib/site.ts`.

SEO: page titles, descriptions, canonical links, social cards and structured data are built in `src/lib/seo.ts`. The social share image is `public/og-image.png` (1200x630). `sitemap.xml`, the footer and the `/site-map` page all read the page list from `src/lib/site-pages.ts`; when you change a page's content, update `CONTENT_UPDATED` there so the sitemap's `lastmod` dates stay accurate. The same URLs are also published as a sitemap index, `/sitemap-index.xml`, which points to `/calculators.xml`, `/converters.xml` and `/pages.xml` (built in `src/lib/sitemap-xml.ts`). Submit either `sitemap.xml` or the index in Search Console, not both and not the child files.

Brand assets: `public/logo.png` (icon) and `public/wordmark.png` (NUMIX wordmark); the favicon and app icons live in `src/app/`.
