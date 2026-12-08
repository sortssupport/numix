"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeftRight, Check, ChevronDown, Copy, RotateCcw, ShieldCheck } from "lucide-react";
import {
  LENGTH_UNITS,
  convertLength,
  formatLengthNumber,
  type LengthUnit,
} from "@/lib/length-converter";
import { markToolUsed } from "@/lib/recent-tools";

const defaults = {
  amount: "1",
  from: "m" as LengthUnit,
  to: "ft" as LengthUnit,
};

function toNumber(value: string) {
  return value.trim() === "" ? Number.NaN : Number(value);
}

export function LengthConverter() {
  const [amount, setAmount] = useState(defaults.amount);
  const [from, setFrom] = useState<LengthUnit>(defaults.from);
  const [to, setTo] = useState<LengthUnit>(defaults.to);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const amountNumber = toNumber(amount);

  const conversion = useMemo(() => {
    if (!Number.isFinite(amountNumber)) return null;
    return convertLength({ amount: amountNumber, from, to });
  }, [amountNumber, from, to]);

  useEffect(() => {
    markToolUsed("length-converter");
  }, []);

  useEffect(() => {
    if (copyState === "idle") return;
    const timeout = window.setTimeout(() => setCopyState("idle"), 2200);
    return () => window.clearTimeout(timeout);
  }, [copyState]);

  const swap = () => {
    setFrom(to);
    setTo(from);
    setCopyState("idle");
  };

  const reset = () => {
    setAmount(defaults.amount);
    setFrom(defaults.from);
    setTo(defaults.to);
    setCopyState("idle");
  };

  const resultText = useMemo(() => {
    if (!conversion) return "";
    return [
      `${conversion.formattedAmount} = ${conversion.formattedResult}`,
      `Formula: ${conversion.formula}`,
      `1 ${conversion.fromShort} = ${formatLengthNumber(conversion.factor)} ${conversion.toShort}`,
      `1 ${conversion.toShort} = ${formatLengthNumber(conversion.inverseFactor)} ${conversion.fromShort}`,
      "",
      "All units:",
      ...conversion.comparison.map((row) => `  ${row.display} ${row.short}`),
    ].join("\n");
  }, [conversion]);

  const copyResult = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(`Length Converter\n${resultText}`);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  const invalidHint = !Number.isFinite(amountNumber)
    ? "Enter a numeric length amount."
    : "Check the entered values.";

  return (
    <section className="calculator-panel length-converter-panel" aria-label="Length converter">
      <div className="calculator-panel-heading">
        <div>
          <h2>Convert a length</h2>
        </div>
      </div>

      <div className="length-layout">
        <div className="length-form">
          <label className="calculator-field">
            <span className="field-label">Amount</span>
            <span className="field-control has-unit">
              <input
                type="number"
                inputMode="decimal"
                step="any"
                value={amount}
                onChange={(event) => {
                  setAmount(event.target.value);
                  setCopyState("idle");
                }}
                placeholder="e.g. 1"
                aria-label="Amount to convert"
              />
              <span className="field-unit">{from}</span>
            </span>
          </label>

          <div className="length-pair-row">
            <label className="calculator-field" htmlFor="length-from">
              <span className="field-label">From</span>
              <span className="length-select-wrap">
                <select
                  id="length-from"
                  value={from}
                  aria-label="From unit"
                  onChange={(event) => {
                    setFrom(event.target.value as LengthUnit);
                    setCopyState("idle");
                  }}
                >
                  {LENGTH_UNITS.map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {unit.short} — {unit.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </span>
            </label>

            <button type="button" className="length-swap" onClick={swap} aria-label="Swap units">
              <ArrowLeftRight size={16} />
              <span>Swap</span>
            </button>

            <label className="calculator-field" htmlFor="length-to">
              <span className="field-label">To</span>
              <span className="length-select-wrap">
                <select
                  id="length-to"
                  value={to}
                  aria-label="To unit"
                  onChange={(event) => {
                    setTo(event.target.value as LengthUnit);
                    setCopyState("idle");
                  }}
                >
                  {LENGTH_UNITS.map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {unit.short} — {unit.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </span>
            </label>
          </div>
        </div>

        <div className="length-summary">
          <div className="length-summary-top">
            <span className="length-summary-icon"><Check size={17} /></span>
            <span>Converted length</span>
          </div>
          {conversion ? (
            <>
              <strong className="length-main-amount">{conversion.formattedResult}</strong>
              <span className="length-summary-caption">
                {conversion.formattedAmount} → {conversion.toShort}
              </span>
              <div className="length-summary-divider" />
              <dl className="length-summary-list">
                <div>
                  <dt>1 {conversion.fromShort}</dt>
                  <dd>{formatLengthNumber(conversion.factor)} {conversion.toShort}</dd>
                </div>
                <div>
                  <dt>1 {conversion.toShort}</dt>
                  <dd>{formatLengthNumber(conversion.inverseFactor)} {conversion.fromShort}</dd>
                </div>
                <div>
                  <dt>In metres</dt>
                  <dd>{formatLengthNumber(conversion.meters)} m</dd>
                </div>
              </dl>
            </>
          ) : (
            <p className="length-invalid">{invalidHint}</p>
          )}
        </div>
      </div>

      <div className="calculator-actions length-actions">
        <button type="button" className="reset-button" onClick={reset}>
          <RotateCcw size={15} /> Reset
        </button>
        <button type="button" className="primary-button" disabled={!conversion} onClick={copyResult}>
          <Copy size={15} /> {copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : "Copy result"}
        </button>
      </div>
      {copyState === "error" && (
        <p className="copy-error" role="status">
          Clipboard access is unavailable. You can select and copy the result manually.
        </p>
      )}

      {conversion && (
        <div className="length-details">
          <section className="length-detail-card" aria-labelledby="length-formula-heading">
            <div className="length-detail-heading">
              <div>
                <h3 id="length-formula-heading">Conversion formula</h3>
              </div>
              <span className="length-formula-pill">via metres</span>
            </div>
            <ol className="length-steps">
              {conversion.steps.map((step, index) => (
                <li key={`${step.label}-${index}`}>
                  <span>{index + 1}</span>
                  <div>
                    <strong>{step.label}</strong>
                    <code>{step.detail}</code>
                  </div>
                </li>
              ))}
            </ol>
            <p className="length-formula-line">
              <strong>Combined:</strong> {conversion.formula}
            </p>
          </section>

          <section className="length-detail-card" aria-labelledby="length-table-heading">
            <div className="length-detail-heading">
              <div>
                <h3 id="length-table-heading">Comparison table</h3>
              </div>
              <span className="length-table-count">{conversion.comparison.length} units</span>
            </div>
            <div className="length-table-wrap">
              <table className="length-table">
                <thead>
                  <tr>
                    <th scope="col">Unit</th>
                    <th scope="col">Symbol</th>
                    <th scope="col">Value</th>
                  </tr>
                </thead>
                <tbody>
                  {conversion.comparison.map((row) => (
                    <tr
                      key={row.unit}
                      className={row.isTarget ? "is-target" : row.isSource ? "is-source" : undefined}
                    >
                      <td>
                        {row.label}
                        {row.isSource && <span className="length-row-tag">From</span>}
                        {row.isTarget && <span className="length-row-tag is-to">To</span>}
                      </td>
                      <td>{row.short}</td>
                      <td>{row.display}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {conversion && (
        <div className="length-assumptions" role="note">
          <strong>Constants</strong>
          <ul>
            {conversion.notes.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      )}

      <div className="calculator-privacy">
        <ShieldCheck size={16} /> Your values stay in this browser. No API calls and nothing is stored.
      </div>
    </section>
  );
}
