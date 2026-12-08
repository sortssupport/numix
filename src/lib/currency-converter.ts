import {
  type ApiCurrency,
  type RateBundle,
  getCurrency,
  getFallbackRateBundle,
} from "@/lib/currency-rates";

export type CurrencyConversion = {
  amount: number;
  from: string;
  to: string;
  rate: number;
  inverseRate: number;
  result: number;
  fromSymbol: string;
  toSymbol: string;
  formattedResult: string;
  formattedAmount: string;
  source: RateBundle["source"];
  sourceLabel: string;
  asOf: string;
  indicative: boolean;
  formula: string;
};

function roundTo(value: number, decimals: number) {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function formatCurrencyAmount(value: number, code: string, currencies?: ApiCurrency[]) {
  const meta = getCurrency(code, currencies);
  const decimals = meta?.decimals ?? 2;
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: code.toUpperCase(),
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value);
  } catch {
    const symbol = meta?.symbol ?? code;
    return `${symbol}${roundTo(value, decimals).toLocaleString("en-IN", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}`;
  }
}

export function getBaseRate(bundle: RateBundle, code: string) {
  if (code.toUpperCase() === bundle.base.toUpperCase()) return 1;
  const rate = bundle.rates[code.toUpperCase()];
  return rate !== undefined && Number.isFinite(rate) && rate > 0 ? rate : null;
}

/**
 * Convert locally. Amount never leaves this function to any API.
 * Uses USD- (or bundle.base-) denominated rates: result = amount × (toRate ÷ fromRate).
 */
export function convertCurrency(inputs: {
  amount: number;
  from: string;
  to: string;
  bundle?: RateBundle;
  currencies?: ApiCurrency[];
  /** Optional direct pair rate (1 from = rate to). */
  pairRate?: number | null;
}): CurrencyConversion | null {
  if (!Number.isFinite(inputs.amount) || inputs.amount < 0) return null;
  const from = inputs.from.toUpperCase();
  const to = inputs.to.toUpperCase();
  if (!from || !to) return null;

  const bundle = inputs.bundle ?? getFallbackRateBundle();
  let rate: number;
  let inverseRate: number;

  if (inputs.pairRate !== undefined && inputs.pairRate !== null && Number.isFinite(inputs.pairRate) && inputs.pairRate > 0) {
    rate = inputs.pairRate;
    inverseRate = 1 / rate;
  } else {
    const fromRate = getBaseRate(bundle, from);
    const toRate = getBaseRate(bundle, to);
    if (fromRate === null || toRate === null) return null;
    rate = toRate / fromRate;
    inverseRate = fromRate / toRate;
  }

  const result = inputs.amount * rate;
  const fromMeta = getCurrency(from, inputs.currencies);
  const toMeta = getCurrency(to, inputs.currencies);
  const toDecimals = toMeta?.decimals ?? 2;

  return {
    amount: inputs.amount,
    from,
    to,
    rate,
    inverseRate,
    result: roundTo(result, toDecimals),
    fromSymbol: fromMeta?.symbol ?? from,
    toSymbol: toMeta?.symbol ?? to,
    formattedResult: formatCurrencyAmount(result, to, inputs.currencies),
    formattedAmount: formatCurrencyAmount(inputs.amount, from, inputs.currencies),
    source: bundle.source,
    sourceLabel: bundle.sourceLabel,
    asOf: bundle.asOf,
    indicative: bundle.indicative,
    formula: `${inputs.amount} ${from} × ${rate} = ${roundTo(result, Math.max(toDecimals, 4))} ${to}`,
  };
}

export function formatRateTimestamp(asOf: string, source: RateBundle["source"]) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(asOf)) {
    const [year, month, day] = asOf.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    const formatted = new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(date);
    return source === "fallback" ? `${formatted} (UTC snapshot date)` : `${formatted} (publication date)`;
  }

  const parsed = new Date(asOf);
  if (Number.isNaN(parsed.getTime())) return asOf;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(parsed);
}
