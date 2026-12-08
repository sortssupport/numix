# NUMIX — Everyday Calculators & Converters

A responsive collection of 26 everyday calculators and converters built with Next.js 16, React 19, TypeScript, Tailwind CSS 4 and Lucide icons. Calculators live at `/calculators/<slug>` and converters at `/converters/<slug>`; legacy `/tools/<slug>` URLs redirect permanently to those pages.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Run `npm run lint` and `npm run build` to validate the app and create a production build; `npm start` serves that build. `npm test` runs the calculation smoke tests, the live currency API test and the privacy audit.

## Privacy and calculation notes

- Calculations run in the browser. The app has no backend, database, analytics, cookies or browser storage.
- The one network call is the currency converter, which fetches reference rates from Frankfurter (`api.frankfurter.dev`) directly from the browser. Only currency codes are requested; the amount entered is never sent. If the API is unreachable, the converter falls back to a bundled, dated rate snapshot in `src/lib/currency-rates.ts` and labels it as indicative. When refreshing that snapshot, update `FALLBACK_RATES_DATE` in the same change.
- Recently used tools are kept in JavaScript memory only for the current page session; entered values and results are not saved.
- The income tax calculator applies India's new- and old-regime rules (slabs, standard deduction, section 87A rebate, surcharge with marginal relief, 4% cess) for the financial years listed in `src/lib/income-tax-rules.ts`. It estimates tax for resident individuals below 60; special-rate income and age-based old-regime slabs are not modelled.
- The India GST calculator offers selectable example rates and an editable custom rate. GST rates vary by product and service; verify the rate for the transaction.
- The age calculator uses calendar arithmetic for exact age, lived time and next-birthday countdowns; February 29 birthdays are observed on February 28 in non-leap years.
- The time zone converter uses the browser's IANA time zone data. Times that fall in a daylight-saving gap are moved forward by the gap and flagged.
- Results are estimates; review each tool's formula and assumptions before relying on them.

## Deployment

Set `NEXT_PUBLIC_SITE_URL` to the canonical HTTPS origin before deploying. It is used to generate canonical metadata, structured data, `sitemap.xml`, and `robots.txt`; without it they fall back to `http://localhost:3000`. The site name and URL are defined once in `src/lib/site.ts`.

Brand assets: `public/logo.png` (icon) and `public/wordmark.png` (NUMIX wordmark); the favicon and app icons live in `src/app/`.
