/**
 * Frankfurter v2 live / failure / offline / privacy checks for Currency Converter.
 * Run: npx tsx scripts/currency-api-test.mjs
 */
import {
  FRANKFURTER_V2_BASE,
  clearRateMemoryCache,
  fetchFrankfurterCurrencies,
  fetchFrankfurterPairRate,
  fetchFrankfurterRates,
  getFallbackRateBundle,
} from "../src/lib/currency-rates.ts";
import { convertCurrency } from "../src/lib/currency-converter.ts";

const results = [];

function record(name, pass, detail = "") {
  results.push({ name, pass, detail: String(detail ?? "") });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

function approx(a, b, eps = 1e-3) {
  return Math.abs(Number(a) - Number(b)) <= eps;
}

clearRateMemoryCache();

// 1) Live currencies
{
  const { currencies, source } = await fetchFrankfurterCurrencies({ force: true });
  record("API success: /currencies", source === "live" && currencies.length > 50, `${currencies.length} currencies, source=${source}`);
  record(
    "API currencies include INR/USD/EUR/GBP/AED/SAR/JPY/AUD/CAD/SGD",
    ["INR", "USD", "EUR", "GBP", "AED", "SAR", "JPY", "AUD", "CAD", "SGD"].every((code) =>
      currencies.some((c) => c.code === code),
    ),
  );
}

// 2) Live rates + pair conversions
{
  const rates = await fetchFrankfurterRates({ base: "USD", force: true });
  record("API success: /rates?base=USD", rates.source === "live" && !rates.liveFailed, rates.message);
  record("Live bundle not indicative", rates.indicative === false);

  const pairs = [
    ["USD", "INR"],
    ["INR", "USD"],
    ["USD", "EUR"],
    ["EUR", "GBP"],
    ["JPY", "INR"],
  ];

  for (const [from, to] of pairs) {
    const pair = await fetchFrankfurterPairRate(from, to, { force: true });
    record(`Pair ${from}→${to} live rate`, pair.source === "live" && pair.rate > 0, `rate=${pair.rate} date=${pair.date}`);
    const converted = convertCurrency({
      amount: 100,
      from,
      to,
      pairRate: pair.rate,
      bundle: {
        base: "USD",
        rates: rates.rates,
        asOf: pair.date,
        source: "live",
        sourceLabel: "Frankfurter",
        indicative: false,
      },
    });
    record(`Local convert 100 ${from}→${to}`, Boolean(converted && converted.result > 0 && !converted.indicative), `result=${converted?.result}`);
  }
}

// 3) Caching — second call should hit memory
{
  clearRateMemoryCache();
  await fetchFrankfurterRates({ base: "USD", force: true });
  const cached = await fetchFrankfurterRates({ base: "USD", force: false });
  record("In-memory cache hit (≤60m)", cached.fromCache === true && cached.source === "live");
}

// 4) API failure → fallback
{
  clearRateMemoryCache();
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    throw new Error("Simulated network failure");
  };
  try {
    const failed = await fetchFrankfurterRates({ base: "USD", force: true });
    record("API failure uses fallback", failed.liveFailed === true && failed.source === "fallback" && failed.indicative === true, failed.message);
    const fx = convertCurrency({ amount: 100, from: "USD", to: "INR", bundle: failed });
    record("Offline fallback conversion still works", approx(fx?.result, 9255, 0.01) && fx?.indicative === true, `got ${fx?.result}`);
  } finally {
    globalThis.fetch = originalFetch;
  }
}

// 5) Privacy — fetch URL must never include amount
{
  clearRateMemoryCache();
  const seenUrls = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : String(input?.url ?? input);
    seenUrls.push(url);
    return originalFetch(input, init);
  };
  try {
    await fetchFrankfurterPairRate("USD", "INR", { force: true });
    await fetchFrankfurterRates({ base: "USD", force: true });
    const amountLeak = seenUrls.some((url) => /amount|100|value|qty/i.test(url) && !url.includes("frankfurter"));
    const onlyCodes = seenUrls.every((url) =>
      url.startsWith(FRANKFURTER_V2_BASE)
      && !/[?&]amount=/i.test(url)
      && !/\/100(?:\/|$|\?)/.test(url),
    );
    record("Privacy: amount not transmitted in FX URLs", !amountLeak && onlyCodes, seenUrls.join(" | "));
  } finally {
    globalThis.fetch = originalFetch;
  }
}

// 6) Fallback dataset sanity
{
  const fallback = getFallbackRateBundle();
  record("Fallback dated snapshot present", Boolean(fallback.asOf) && fallback.indicative === true, fallback.asOf);
}

const failed = results.filter((r) => !r.pass);
console.log("\n=== CURRENCY API SUMMARY ===");
console.log(`Total: ${results.length}  Passed: ${results.length - failed.length}  Failed: ${failed.length}`);
if (failed.length) {
  for (const f of failed) console.log(` - ${f.name}: ${f.detail}`);
}
process.exitCode = failed.length ? 1 : 0;
