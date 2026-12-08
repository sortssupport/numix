/** Frankfurter v2 — https://api.frankfurter.dev/v2 (no API key). */

export const FRANKFURTER_V2_BASE = "https://api.frankfurter.dev/v2";
export const FRANKFURTER_PROVIDER_LABEL = "Frankfurter (frankfurter.dev) — reference rates";
export const RATE_CACHE_TTL_MS = 60 * 60 * 1000;
export const API_TIMEOUT_MS = 12_000;

/**
 * Static USD-based fallback (units per 1 USD). Dated snapshot — not live.
 * Copied from Frankfurter /v2/rates?base=USD on FALLBACK_RATES_DATE; when refreshing
 * the numbers, update the date in the same edit so the label stays truthful.
 */
export const FALLBACK_RATES_USD: Record<string, number> = {
  USD: 1,
  INR: 92.55,
  EUR: 0.92152,
  GBP: 0.76931,
  AED: 3.6725,
  JPY: 160.61,
  CAD: 1.4246,
  AUD: 1.519,
  CHF: 0.85256,
  CNY: 6.6617,
  SGD: 1.2935,
  HKD: 7.8394,
  NZD: 1.852,
  SAR: 3.75,
  KRW: 1316.44,
  THB: 33.888,
  MYR: 4.1593,
  ZAR: 17.374,
  SEK: 10.3406,
  NOK: 9.8899,
  DKK: 6.8854,
  PLN: 4.0875,
  BRL: 5.7005,
  MXN: 19.8293,
  PHP: 64.155,
  IDR: 18386,
};

export const FALLBACK_RATES_DATE = "2026-12-08";
export const FALLBACK_RATES_LABEL = "NUMIX static fallback dataset";

export type ApiCurrency = {
  code: string;
  name: string;
  symbol: string;
  type: string;
  decimals: number;
};

export type RateBundle = {
  base: string;
  rates: Record<string, number>;
  asOf: string;
  source: "fallback" | "live";
  sourceLabel: string;
  indicative: boolean;
};

type CacheEntry<T> = { at: number; data: T };

const memory = {
  currencies: null as CacheEntry<ApiCurrency[]> | null,
  ratesByBase: new Map<string, CacheEntry<{ asOf: string; rates: Record<string, number> }>>(),
  pairs: new Map<string, CacheEntry<{ rate: number; date: string; base: string; quote: string }>>(),
};

function isFresh(at: number) {
  return Date.now() - at < RATE_CACHE_TTL_MS;
}

function pairKey(base: string, quote: string) {
  return `${base.toUpperCase()}|${quote.toUpperCase()}`;
}

/** Regional-indicator flag emoji from ISO country code (best-effort). */
const FLAG_REGION: Record<string, string> = {
  USD: "US", EUR: "EU", GBP: "GB", AUD: "AU", CAD: "CA", CHF: "CH", CNY: "CN",
  JPY: "JP", INR: "IN", AED: "AE", SAR: "SA", SGD: "SG", HKD: "HK", NZD: "NZ",
  KRW: "KR", THB: "TH", MYR: "MY", ZAR: "ZA", SEK: "SE", NOK: "NO", DKK: "DK",
  PLN: "PL", BRL: "BR", MXN: "MX", PHP: "PH", IDR: "ID", TRY: "TR", RUB: "RU",
  ILS: "IL", EGP: "EG", NGN: "NG", PKR: "PK", BDT: "BD", VND: "VN", TWD: "TW",
  CZK: "CZ", HUF: "HU", RON: "RO", BGN: "BG", HRK: "HR", ISK: "IS", UAH: "UA",
  CLP: "CL", COP: "CO", PEN: "PE", ARS: "AR", QAR: "QA", KWD: "KW", BHD: "BH",
  OMR: "OM", JOD: "JO", LKR: "LK", NPR: "NP", MMK: "MM", KES: "KE", GHS: "GH",
};

export function currencyFlagEmoji(code: string) {
  const region = FLAG_REGION[code.toUpperCase()] ?? (code.length === 3 ? code.slice(0, 2) : "");
  if (!/^[A-Z]{2}$/.test(region)) return "💱";
  return [...region.toUpperCase()].map((ch) => String.fromCodePoint(0x1f1e6 - 65 + ch.charCodeAt(0))).join("");
}

function guessDecimals(code: string, type: string) {
  if (["JPY", "KRW", "VND", "IDR", "CLP", "ISK"].includes(code)) return 0;
  if (type === "crypto") return 6;
  return 2;
}

export function getFallbackCurrencies(): ApiCurrency[] {
  const names: Record<string, string> = {
    USD: "US Dollar", INR: "Indian Rupee", EUR: "Euro", GBP: "British Pound",
    AED: "UAE Dirham", JPY: "Japanese Yen", CAD: "Canadian Dollar", AUD: "Australian Dollar",
    CHF: "Swiss Franc", CNY: "Chinese Yuan", SGD: "Singapore Dollar", HKD: "Hong Kong Dollar",
    NZD: "New Zealand Dollar", SAR: "Saudi Riyal", KRW: "South Korean Won", THB: "Thai Baht",
    MYR: "Malaysian Ringgit", ZAR: "South African Rand", SEK: "Swedish Krona", NOK: "Norwegian Krone",
    DKK: "Danish Krone", PLN: "Polish Zloty", BRL: "Brazilian Real", MXN: "Mexican Peso",
    PHP: "Philippine Peso", IDR: "Indonesian Rupiah",
  };
  const symbols: Record<string, string> = {
    USD: "$", INR: "₹", EUR: "€", GBP: "£", AED: "د.إ", JPY: "¥", CAD: "C$", AUD: "A$",
    CHF: "CHF", CNY: "¥", SGD: "S$", HKD: "HK$", NZD: "NZ$", SAR: "﷼", KRW: "₩", THB: "฿",
    MYR: "RM", ZAR: "R", SEK: "kr", NOK: "kr", DKK: "kr", PLN: "zł", BRL: "R$", MXN: "MX$",
    PHP: "₱", IDR: "Rp",
  };
  return Object.keys(FALLBACK_RATES_USD).map((code) => ({
    code,
    name: names[code] ?? code,
    symbol: symbols[code] ?? code,
    type: "currency",
    decimals: guessDecimals(code, "currency"),
  }));
}

export function getFallbackRateBundle(): RateBundle {
  return {
    base: "USD",
    rates: { ...FALLBACK_RATES_USD },
    asOf: FALLBACK_RATES_DATE,
    source: "fallback",
    sourceLabel: FALLBACK_RATES_LABEL,
    indicative: true,
  };
}

async function fetchJson(url: string, signal?: AbortSignal) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), API_TIMEOUT_MS);
  const onAbort = () => controller.abort();
  signal?.addEventListener("abort", onAbort);
  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Exchange rate unavailable (${response.status})`);
    }
    return await response.json();
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", onAbort);
  }
}

export function clearRateMemoryCache() {
  memory.currencies = null;
  memory.ratesByBase.clear();
  memory.pairs.clear();
}

export async function fetchFrankfurterCurrencies(options?: {
  force?: boolean;
  signal?: AbortSignal;
}): Promise<{ currencies: ApiCurrency[]; fromCache: boolean; source: "live" | "fallback" }> {
  if (!options?.force && memory.currencies && isFresh(memory.currencies.at)) {
    return { currencies: memory.currencies.data, fromCache: true, source: "live" };
  }

  try {
    const payload = await fetchJson(`${FRANKFURTER_V2_BASE}/currencies`, options?.signal);
    if (!Array.isArray(payload)) throw new Error("Invalid currencies payload");

    const currencies: ApiCurrency[] = payload
      .filter((item) => item && typeof item === "object" && item.type === "currency" && item.iso_code)
      .map((item: { iso_code: string; name?: string; symbol?: string; type?: string }) => {
        const code = String(item.iso_code).toUpperCase();
        return {
          code,
          name: String(item.name ?? code),
          symbol: String(item.symbol ?? code),
          type: String(item.type ?? "currency"),
          decimals: guessDecimals(code, String(item.type ?? "currency")),
        };
      })
      .sort((a: ApiCurrency, b: ApiCurrency) => a.code.localeCompare(b.code));

    if (currencies.length < 2) throw new Error("No currencies returned");

    // Ensure USD exists for base conversions.
    if (!currencies.some((c) => c.code === "USD")) {
      currencies.unshift({ code: "USD", name: "US Dollar", symbol: "$", type: "currency", decimals: 2 });
    }

    memory.currencies = { at: Date.now(), data: currencies };
    return { currencies, fromCache: false, source: "live" };
  } catch {
    const currencies = getFallbackCurrencies();
    return { currencies, fromCache: false, source: "fallback" };
  }
}

export async function fetchFrankfurterRates(options?: {
  base?: string;
  force?: boolean;
  signal?: AbortSignal;
}): Promise<RateBundle & { fromCache: boolean; liveFailed: boolean; message: string }> {
  const base = (options?.base ?? "USD").toUpperCase();
  const cached = memory.ratesByBase.get(base);
  if (!options?.force && cached && isFresh(cached.at)) {
    return {
      base,
      rates: { ...cached.data.rates, [base]: 1 },
      asOf: cached.data.asOf,
      source: "live",
      sourceLabel: FRANKFURTER_PROVIDER_LABEL,
      indicative: false,
      fromCache: true,
      liveFailed: false,
      message: "Using cached Frankfurter reference rates (in-memory, ≤60 minutes).",
    };
  }

  try {
    const payload = await fetchJson(`${FRANKFURTER_V2_BASE}/rates?base=${encodeURIComponent(base)}`, options?.signal);
    if (!Array.isArray(payload) || payload.length === 0) throw new Error("Invalid rates payload");

    const rates: Record<string, number> = { [base]: 1 };
    let asOf = "";
    for (const row of payload) {
      if (!row || typeof row !== "object") continue;
      const quote = String(row.quote ?? "").toUpperCase();
      const rate = Number(row.rate);
      if (!quote || !Number.isFinite(rate) || rate <= 0) continue;
      rates[quote] = rate;
      if (!asOf && row.date) asOf = String(row.date);
    }
    if (Object.keys(rates).length < 2) throw new Error("Too few rates");

    memory.ratesByBase.set(base, { at: Date.now(), data: { asOf: asOf || new Date().toISOString().slice(0, 10), rates } });

    return {
      base,
      rates,
      asOf: asOf || new Date().toISOString().slice(0, 10),
      source: "live",
      sourceLabel: FRANKFURTER_PROVIDER_LABEL,
      indicative: false,
      fromCache: false,
      liveFailed: false,
      message: "Live reference rates fetched from Frankfurter in your browser.",
    };
  } catch (error) {
    const fallback = getFallbackRateBundle();
    const reason = error instanceof Error && error.name === "AbortError"
      ? "Request timed out"
      : "API unavailable or offline";
    return {
      ...fallback,
      fromCache: false,
      liveFailed: true,
      message: `${reason}. Showing indicative fallback rates dated ${FALLBACK_RATES_DATE}.`,
    };
  }
}

/** Fetch a single pair. Only currency codes are sent — never the amount. */
export async function fetchFrankfurterPairRate(
  base: string,
  quote: string,
  options?: { force?: boolean; signal?: AbortSignal },
): Promise<{ rate: number; date: string; base: string; quote: string; fromCache: boolean; source: "live" | "fallback" }> {
  const from = base.toUpperCase();
  const to = quote.toUpperCase();
  if (from === to) {
    return { rate: 1, date: new Date().toISOString().slice(0, 10), base: from, quote: to, fromCache: true, source: "live" };
  }

  const key = pairKey(from, to);
  const cached = memory.pairs.get(key);
  if (!options?.force && cached && isFresh(cached.at)) {
    return { ...cached.data, fromCache: true, source: "live" };
  }

  try {
    const payload = await fetchJson(
      `${FRANKFURTER_V2_BASE}/rate/${encodeURIComponent(from)}/${encodeURIComponent(to)}`,
      options?.signal,
    );
    const rate = Number(payload?.rate);
    const date = String(payload?.date ?? "");
    if (!Number.isFinite(rate) || rate <= 0) throw new Error("Invalid pair rate");
    const data = { rate, date: date || new Date().toISOString().slice(0, 10), base: from, quote: to };
    memory.pairs.set(key, { at: Date.now(), data });
    return { ...data, fromCache: false, source: "live" };
  } catch {
    const fallback = getFallbackRateBundle();
    const fromRate = fallback.rates[from];
    const toRate = fallback.rates[to];
    if (!fromRate || !toRate) throw new Error("Unsupported currency for fallback");
    return {
      rate: toRate / fromRate,
      date: FALLBACK_RATES_DATE,
      base: from,
      quote: to,
      fromCache: false,
      source: "fallback",
    };
  }
}

/** @deprecated Prefer ApiCurrency from Frankfurter. Kept for older helpers. */
export type CurrencyCode = string;
export type CurrencyMeta = ApiCurrency;

export const CURRENCIES = getFallbackCurrencies();

export function getCurrency(code: string, list?: ApiCurrency[]) {
  const source = list ?? memory.currencies?.data ?? getFallbackCurrencies();
  return source.find((item) => item.code === code.toUpperCase());
}

export function isCurrencyCode(value: string, list?: ApiCurrency[]) {
  const source = list ?? memory.currencies?.data ?? getFallbackCurrencies();
  return source.some((item) => item.code === value.toUpperCase()) || value.toUpperCase() in FALLBACK_RATES_USD;
}
