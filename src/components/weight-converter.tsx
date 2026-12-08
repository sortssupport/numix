"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeftRight, Check, ChevronDown, Copy, RotateCcw, ShieldCheck } from "lucide-react";
import {
  WEIGHT_UNITS,
  convertWeight,
  formatWeightNumber,
  type WeightUnit,
} from "@/lib/weight-converter";
import { markToolUsed } from "@/lib/recent-tools";

const defaults = {
  amount: "1",
  from: "kg" as WeightUnit,
  to: "lb" as WeightUnit,
};

function toNumber(value: string) {
  return value.trim() === "" ? Number.NaN : Number(value);
}

export function WeightConverter() {
  const [amount, setAmount] = useState(defaults.amount);
  const [from, setFrom] = useState<WeightUnit>(defaults.from);
  const [to, setTo] = useState<WeightUnit>(defaults.to);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const amountNumber = toNumber(amount);

  const conversion = useMemo(() => {
    if (!Number.isFinite(amountNumber)) return null;
    return convertWeight({ amount: amountNumber, from, to });
  }, [amountNumber, from, to]);

  useEffect(() => {
    markToolUsed("weight-converter");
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
      `1 ${conversion.fromShort} = ${formatWeightNumber(conversion.factor)} ${conversion.toShort}`,
      `1 ${conversion.toShort} = ${formatWeightNumber(conversion.inverseFactor)} ${conversion.fromShort}`,
      "",
      "All units:",
      ...conversion.comparison.map((row) => `  ${row.display} ${row.short}`),
    ].join("\n");
  }, [conversion]);

  const copyResult = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(`Weight Converter\n${resultText}`);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  const invalidHint = !Number.isFinite(amountNumber)
    ? "Enter a numeric mass amount."
    : "Check the entered values.";

  return (
    <section className="calculator-panel weight-converter-panel" aria-label="Weight and mass converter">
      <div className="calculator-panel-heading">
        <div>
          <h2>Convert a mass</h2>
        </div>
      </div>

      <div className="weight-layout">
        <div className="weight-form">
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
              <span className="field-unit">{from === "ug" ? "µg" : from === "tonne" ? "t" : from}</span>
            </span>
          </label>

          <div className="weight-pair-row">
            <label className="calculator-field" htmlFor="weight-from">
              <span className="field-label">From</span>
              <span className="weight-select-wrap">
                <select
                  id="weight-from"
                  value={from}
                  aria-label="From unit"
                  onChange={(event) => {
                    setFrom(event.target.value as WeightUnit);
                    setCopyState("idle");
                  }}
                >
                  {WEIGHT_UNITS.map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {unit.short} — {unit.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </span>
            </label>

            <button type="button" className="weight-swap" onClick={swap} aria-label="Swap units">
              <ArrowLeftRight size={16} />
              <span>Swap</span>
            </button>

            <label className="calculator-field" htmlFor="weight-to">
              <span className="field-label">To</span>
              <span className="weight-select-wrap">
                <select
                  id="weight-to"
                  value={to}
                  aria-label="To unit"
                  onChange={(event) => {
                    setTo(event.target.value as WeightUnit);
                    setCopyState("idle");
                  }}
                >
                  {WEIGHT_UNITS.map((unit) => (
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

        <div className="weight-summary">
          <div className="weight-summary-top">
            <span className="weight-summary-icon"><Check size={17} /></span>
            <span>Converted mass</span>
          </div>
          {conversion ? (
            <>
              <strong className="weight-main-amount">{conversion.formattedResult}</strong>
              <span className="weight-summary-caption">
                {conversion.formattedAmount} → {conversion.toShort}
              </span>
              <div className="weight-summary-divider" />
              <dl className="weight-summary-list">
                <div>
                  <dt>1 {conversion.fromShort}</dt>
                  <dd>{formatWeightNumber(conversion.factor)} {conversion.toShort}</dd>
                </div>
                <div>
                  <dt>1 {conversion.toShort}</dt>
                  <dd>{formatWeightNumber(conversion.inverseFactor)} {conversion.fromShort}</dd>
                </div>
                <div>
                  <dt>In kilograms</dt>
                  <dd>{formatWeightNumber(conversion.kilograms)} kg</dd>
                </div>
              </dl>
            </>
          ) : (
            <p className="weight-invalid">{invalidHint}</p>
          )}
        </div>
      </div>

      <div className="calculator-actions weight-actions">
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
        <div className="weight-details">
          <section className="weight-detail-card" aria-labelledby="weight-formula-heading">
            <div className="weight-detail-heading">
              <div>
                <h3 id="weight-formula-heading">Conversion formula</h3>
              </div>
              <span className="weight-formula-pill">via kilograms</span>
            </div>
            <ol className="weight-steps">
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
            <p className="weight-formula-line">
              <strong>Combined:</strong> {conversion.formula}
            </p>
          </section>

          <section className="weight-detail-card" aria-labelledby="weight-table-heading">
            <div className="weight-detail-heading">
              <div>
                <h3 id="weight-table-heading">Conversion table</h3>
              </div>
              <span className="weight-table-count">{conversion.comparison.length} units</span>
            </div>
            <div className="weight-table-wrap">
              <table className="weight-table">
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
                        {row.isSource && <span className="weight-row-tag">From</span>}
                        {row.isTarget && <span className="weight-row-tag is-to">To</span>}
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
        <div className="weight-assumptions" role="note">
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
