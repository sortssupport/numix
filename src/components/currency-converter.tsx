"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftRight,
  Check,
  ChevronDown,
  Copy,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
} from "lucide-react";
import {
  convertCurrency,
  formatRateTimestamp,
} from "@/lib/currency-converter";
import {
  FRANKFURTER_PROVIDER_LABEL,
  type ApiCurrency,
  type RateBundle,
  clearRateMemoryCache,
  currencyFlagEmoji,
  fetchFrankfurterCurrencies,
  fetchFrankfurterRates,
  getFallbackCurrencies,
  getFallbackRateBundle,
} from "@/lib/currency-rates";
import { markToolUsed } from "@/lib/recent-tools";

const PRIORITY = ["INR", "USD", "EUR", "GBP", "AED", "SAR", "JPY", "AUD", "CAD", "SGD"];

const defaults = {
  amount: "100",
  from: "USD",
  to: "INR",
};

function toNumber(value: string) {
  return value.trim() === "" ? Number.NaN : Number(value);
}

function sortCurrencies(list: ApiCurrency[]) {
  return [...list].sort((a, b) => {
    const ai = PRIORITY.indexOf(a.code);
    const bi = PRIORITY.indexOf(b.code);
    if (ai !== -1 || bi !== -1) {
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    }
    return a.code.localeCompare(b.code);
  });
}

function CurrencyPicker({
  id,
  label,
  value,
  currencies,
  search,
  onSearchChange,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  currencies: ApiCurrency[];
  search: string;
  onSearchChange: (value: string) => void;
  onChange: (code: string) => void;
}) {
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return currencies;
    return currencies.filter((c) =>
      c.code.toLowerCase().includes(q)
      || c.name.toLowerCase().includes(q)
      || c.symbol.toLowerCase().includes(q),
    );
  }, [currencies, search]);

  const selected = currencies.find((c) => c.code === value);

  return (
    <label className="calculator-field fx-picker" htmlFor={id}>
      <span className="field-label">{label}</span>
      <span className="fx-search-wrap">
        <Search size={13} aria-hidden="true" />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search currency"
          aria-label={`${label} currency search`}
          autoComplete="off"
        />
      </span>
      <span className="fx-select-wrap">
        <span className="fx-flag" aria-hidden="true">{currencyFlagEmoji(value)}</span>
        <select
          id={id}
          value={value}
          aria-label={label}
          onChange={(event) => onChange(event.target.value)}
        >
          {filtered.length === 0 && (
            <option value={value} disabled>
              No matches — clear search
            </option>
          )}
          {filtered.map((currency) => (
            <option key={currency.code} value={currency.code}>
              {currencyFlagEmoji(currency.code)} {currency.code} — {currency.name} ({currency.symbol})
            </option>
          ))}
        </select>
        <ChevronDown size={14} aria-hidden="true" />
      </span>
      {selected && (
        <span className="fx-picker-hint">
          {currencyFlagEmoji(selected.code)} {selected.code} · {selected.symbol}
        </span>
      )}
    </label>
  );
}

type LoadedRates = {
  currencies: ApiCurrency[];
  bundle: RateBundle;
  liveOk: boolean;
  statusMessage: string;
  errorNotice: string | null;
};

/** Fetches currencies and USD rates; never throws — falls back to the bundled snapshot. */
async function fetchRates(force: boolean, signal: AbortSignal): Promise<LoadedRates> {
  if (force) clearRateMemoryCache();
  try {
    const [currencyResult, rateResult] = await Promise.all([
      fetchFrankfurterCurrencies({ force, signal }),
      fetchFrankfurterRates({ base: "USD", force, signal }),
    ]);
    return {
      currencies: currencyResult.currencies,
      bundle: {
        base: rateResult.base,
        rates: rateResult.rates,
        asOf: rateResult.asOf,
        source: rateResult.source,
        sourceLabel: rateResult.sourceLabel,
        indicative: rateResult.indicative,
      },
      liveOk: !rateResult.liveFailed && rateResult.source === "live",
      statusMessage: rateResult.message,
      errorNotice: rateResult.liveFailed ? rateResult.message : null,
    };
  } catch {
    const fallback = getFallbackRateBundle();
    return {
      currencies: getFallbackCurrencies(),
      bundle: fallback,
      liveOk: false,
      statusMessage: `Could not reach Frankfurter. Showing indicative fallback rates dated ${fallback.asOf}.`,
      errorNotice: "Exchange rate unavailable. Retry when you are online.",
    };
  }
}

export function CurrencyConverter() {
  const [amount, setAmount] = useState(defaults.amount);
  const [from, setFrom] = useState(defaults.from);
  const [to, setTo] = useState(defaults.to);
  const [fromSearch, setFromSearch] = useState("");
  const [toSearch, setToSearch] = useState("");
  const [currencies, setCurrencies] = useState<ApiCurrency[]>(() => getFallbackCurrencies());
  const [bundle, setBundle] = useState<RateBundle>(getFallbackRateBundle);
  const [statusMessage, setStatusMessage] = useState("Loading Frankfurter reference rates…");
  const [loadingRates, setLoadingRates] = useState(true);
  const [liveOk, setLiveOk] = useState(false);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const abortRef = useRef<AbortController | null>(null);

  const amountNumber = toNumber(amount);
  const sortedCurrencies = useMemo(() => sortCurrencies(currencies), [currencies]);

  const applyRates = useCallback((loaded: LoadedRates) => {
    setCurrencies(loaded.currencies);
    setBundle(loaded.bundle);
    setLiveOk(loaded.liveOk);
    setStatusMessage(loaded.statusMessage);
    setErrorNotice(loaded.errorNotice);
    setLoadingRates(false);
    // Keep selected codes valid if API list differs from fallback.
    const codes = new Set(loaded.currencies.map((c) => c.code));
    setFrom((current) => (codes.has(current) ? current : "USD"));
    setTo((current) => (codes.has(current) ? current : "INR"));
  }, []);

  const loadRates = useCallback((force: boolean) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    void fetchRates(force, controller.signal).then((loaded) => {
      if (!controller.signal.aborted) applyRates(loaded);
    });
  }, [applyRates]);

  // Initial state already shows loading; only a manual refresh needs to reset it.
  const refreshRates = () => {
    setLoadingRates(true);
    setErrorNotice(null);
    loadRates(true);
  };

  useEffect(() => {
    markToolUsed("currency-converter");
    loadRates(false);
    return () => abortRef.current?.abort();
  }, [loadRates]);

  useEffect(() => {
    if (copyState === "idle") return;
    const timeout = window.setTimeout(() => setCopyState("idle"), 2200);
    return () => window.clearTimeout(timeout);
  }, [copyState]);

  const conversion = useMemo(() => {
    if (!Number.isFinite(amountNumber) || amountNumber < 0) return null;
    return convertCurrency({
      amount: amountNumber,
      from,
      to,
      bundle,
      currencies,
    });
  }, [amountNumber, bundle, currencies, from, to]);

  const amountInvalid = amount.trim() !== "" && (!Number.isFinite(amountNumber) || amountNumber < 0);

  const swap = () => {
    setFrom(to);
    setTo(from);
    setFromSearch("");
    setToSearch("");
    setCopyState("idle");
  };

  const reset = () => {
    setAmount(defaults.amount);
    setFrom(defaults.from);
    setTo(defaults.to);
    setFromSearch("");
    setToSearch("");
    setCopyState("idle");
  };

  const resultText = useMemo(() => {
    if (!conversion) return "";
    return [
      `${conversion.formattedAmount} = ${conversion.formattedResult}`,
      `Rate: 1 ${conversion.from} = ${conversion.rate.toPrecision(6)} ${conversion.to}`,
      `Inverse: 1 ${conversion.to} = ${conversion.inverseRate.toPrecision(6)} ${conversion.from}`,
      `Source: ${conversion.sourceLabel}`,
      `As of: ${formatRateTimestamp(conversion.asOf, conversion.source)}`,
      conversion.indicative ? "Label: Indicative fallback rate" : "Label: Live reference rate fetched",
    ].join("\n");
  }, [conversion]);

  const copyResult = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(`Currency Converter\n${resultText}`);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  const fromMeta = currencies.find((item) => item.code === from) ?? getFallbackCurrencies().find((c) => c.code === from);
  const toMeta = currencies.find((item) => item.code === to) ?? getFallbackCurrencies().find((c) => c.code === to);

  return (
    <section className="calculator-panel fx-converter-panel" aria-label="Currency converter">
      <div className="calculator-panel-heading">
        <div>
          <h2>Convert an amount</h2>
        </div>
      </div>

      <div className={`fx-source-banner ${bundle.indicative ? "is-indicative" : "is-live"}`} role="status">
        <div>
          <strong>
            {loadingRates
              ? "Fetching reference rates…"
              : bundle.indicative
                ? "Indicative fallback rate"
                : "Live rate fetched"}
          </strong>
          <p>{statusMessage}</p>
          <p className="fx-source-meta">
            Provider: {liveOk ? FRANKFURTER_PROVIDER_LABEL : bundle.sourceLabel}
            {" · "}
            Last updated: {formatRateTimestamp(bundle.asOf, bundle.source)}
            {" · "}
            {currencies.length} currencies
            {loadingRates ? " · Loading" : liveOk ? " · Browser → Frankfurter v2" : " · Offline fallback"}
          </p>
        </div>
        <button
          type="button"
          className="fx-refresh"
          onClick={refreshRates}
          disabled={loadingRates}
        >
          <RefreshCw size={14} className={loadingRates ? "is-spinning" : undefined} />
          {loadingRates ? "Refreshing" : bundle.indicative ? "Retry live rates" : "Refresh rates"}
        </button>
      </div>

      {loadingRates && (
        <div className="fx-skeleton" aria-hidden="true">
          <div className="fx-skeleton-bar" />
          <div className="fx-skeleton-bar short" />
        </div>
      )}

      {errorNotice && !loadingRates && (
        <div className="fx-error-notice" role="alert">
          <p>{errorNotice}</p>
          <button type="button" className="fx-refresh" onClick={refreshRates}>
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}

      <div className="fx-layout">
        <div className="fx-form">
          <label className="calculator-field">
            <span className="field-label">Amount</span>
            <span className="field-control has-unit">
              <span className="fx-currency-symbol" aria-hidden="true">
                {currencyFlagEmoji(from)} {fromMeta?.symbol ?? from}
              </span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={amount}
                onChange={(event) => {
                  setAmount(event.target.value);
                  setCopyState("idle");
                }}
                placeholder="e.g. 100"
                aria-label="Amount to convert"
                aria-invalid={amountInvalid || undefined}
              />
              <span className="field-unit">{from}</span>
            </span>
            {amountInvalid && (
              <span className="fx-field-error">Enter a non-negative amount. Zero is allowed; negatives are not.</span>
            )}
          </label>

          <div className="fx-pair-row">
            <CurrencyPicker
              id="fx-from"
              label="From"
              value={from}
              currencies={sortedCurrencies}
              search={fromSearch}
              onSearchChange={setFromSearch}
              onChange={(code) => {
                setFrom(code);
                setFromSearch("");
                setCopyState("idle");
              }}
            />

            <button type="button" className="fx-swap" onClick={swap} aria-label="Swap currencies">
              <ArrowLeftRight size={16} />
              <span>Swap</span>
            </button>

            <CurrencyPicker
              id="fx-to"
              label="To"
              value={to}
              currencies={sortedCurrencies}
              search={toSearch}
              onSearchChange={setToSearch}
              onChange={(code) => {
                setTo(code);
                setToSearch("");
                setCopyState("idle");
              }}
            />
          </div>
        </div>

        <div className={`fx-summary${bundle.indicative ? " is-indicative" : ""}`}>
          <div className="fx-summary-top">
            <span className="fx-summary-icon"><Check size={17} /></span>
            <span>{bundle.indicative ? "Indicative result" : "Converted amount"}</span>
          </div>
          {conversion ? (
            <>
              <strong className="fx-main-amount">{conversion.formattedResult}</strong>
              <span className="fx-summary-caption">
                {conversion.formattedAmount} → {toMeta?.code ?? to}
              </span>
              <div className="fx-summary-divider" />
              <dl className="fx-summary-list">
                <div><dt>1 {from}</dt><dd>{conversion.rate.toPrecision(6)} {to}</dd></div>
                <div><dt>1 {to}</dt><dd>{conversion.inverseRate.toPrecision(6)} {from}</dd></div>
                <div>
                  <dt>Symbols</dt>
                  <dd>{fromMeta?.symbol ?? from} → {toMeta?.symbol ?? to}</dd>
                </div>
                <div>
                  <dt>Publication</dt>
                  <dd>{formatRateTimestamp(conversion.asOf, conversion.source)}</dd>
                </div>
              </dl>
            </>
          ) : (
            <p className="fx-invalid">
              {amountInvalid
                ? "Fix the amount to convert."
                : "Enter a non-negative amount to convert."}
            </p>
          )}
        </div>
      </div>

      <div className="calculator-actions fx-actions">
        <button type="button" className="reset-button" onClick={reset}>
          <RotateCcw size={15} /> Reset
        </button>
        <button type="button" className="primary-button" disabled={!conversion} onClick={copyResult}>
          <Copy size={15} /> {copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : "Copy summary"}
        </button>
      </div>
      {copyState === "error" && (
        <p className="copy-error" role="status">
          Clipboard access is unavailable. You can select and copy the summary manually.
        </p>
      )}

      {conversion && (
        <section className="fx-detail-card" aria-labelledby="fx-details-heading">
          <div className="fx-detail-heading">
            <div>
              <h3 id="fx-details-heading">How this conversion was calculated</h3>
            </div>
            {conversion.indicative
              ? <span className="fx-indicative-pill">Indicative fallback</span>
              : <span className="fx-live-pill">Live reference rate</span>}
          </div>
          <dl className="fx-detail-list">
            <div><dt>Original amount</dt><dd>{conversion.formattedAmount}</dd></div>
            <div><dt>Converted amount</dt><dd>{conversion.formattedResult}</dd></div>
            <div><dt>Formula</dt><dd>{conversion.formula}</dd></div>
            <div><dt>Exchange-rate source</dt><dd>{conversion.sourceLabel}</dd></div>
            <div><dt>Last updated</dt><dd>{formatRateTimestamp(conversion.asOf, conversion.source)}</dd></div>
            <div>
              <dt>Rate quality</dt>
              <dd>
                {conversion.indicative
                  ? "Indicative fallback snapshot — not live market rates"
                  : "Frankfurter reference rates fetched in your browser (not tick-by-tick market quotes)"}
              </dd>
            </div>
          </dl>
        </section>
      )}

      <div className="fx-assumptions" role="note">
        <strong>About exchange rates</strong>
        <ul>
          <li>Live reference rates come from Frankfurter v2 (<code>api.frankfurter.dev</code>) via browser fetch — no NUMIX backend and no API key.</li>
          <li>Only currency codes are sent to Frankfurter. Your amount is applied locally in JavaScript.</li>
          <li>Rates are cached in memory for up to 60 minutes. Refresh clears the cache. Nothing is written to localStorage, sessionStorage or IndexedDB.</li>
          <li>If the API is offline, the dated static fallback is used and clearly labelled indicative — never as live.</li>
        </ul>
      </div>

      <div className="calculator-privacy">
        <ShieldCheck size={16} /> Amounts stay in this browser. No account, database or conversion history.
      </div>
    </section>
  );
}
