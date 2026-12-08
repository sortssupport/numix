"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeftRight, Check, ChevronDown, Copy, RotateCcw, ShieldCheck } from "lucide-react";
import {
  TEMPERATURE_UNITS,
  convertTemperature,
  type TemperatureUnit,
} from "@/lib/temperature-converter";
import { formatUnitNumber } from "@/lib/unit-format";
import { markToolUsed } from "@/lib/recent-tools";

const defaults = {
  amount: "0",
  from: "C" as TemperatureUnit,
  to: "F" as TemperatureUnit,
};

function toNumber(value: string) {
  return value.trim() === "" ? Number.NaN : Number(value);
}

export function TemperatureConverter() {
  const [amount, setAmount] = useState(defaults.amount);
  const [from, setFrom] = useState<TemperatureUnit>(defaults.from);
  const [to, setTo] = useState<TemperatureUnit>(defaults.to);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const amountNumber = toNumber(amount);
  const conversion = useMemo(() => {
    if (!Number.isFinite(amountNumber)) return { error: "Enter a numeric temperature." } as const;
    return convertTemperature({ amount: amountNumber, from, to });
  }, [amountNumber, from, to]);

  useEffect(() => {
    markToolUsed("temperature-converter");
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
    if ("error" in conversion) return "";
    return [
      `${conversion.formattedAmount} = ${conversion.formattedResult}`,
      `Formula: ${conversion.formula}`,
      "",
      "All scales:",
      ...conversion.comparison.map((row) => `  ${row.display} ${row.short}`),
    ].join("\n");
  }, [conversion]);

  const copyResult = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(`Temperature Converter\n${resultText}`);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  return (
    <section className="calculator-panel unit-conv-panel" aria-label="Temperature converter">
      <div className="calculator-panel-heading">
        <div>
          <h2>Convert a temperature</h2>
        </div>
      </div>

      <div className="unit-conv-layout">
        <div className="unit-conv-form">
          <label className="calculator-field">
            <span className="field-label">Temperature</span>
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
                placeholder="e.g. 0"
                aria-label="Temperature amount"
              />
              <span className="field-unit">{TEMPERATURE_UNITS.find((unit) => unit.id === from)?.short}</span>
            </span>
          </label>

          <div className="unit-conv-pair-row">
            <label className="calculator-field" htmlFor="temp-from">
              <span className="field-label">From</span>
              <span className="unit-conv-select-wrap">
                <select
                  id="temp-from"
                  value={from}
                  aria-label="From scale"
                  onChange={(event) => {
                    setFrom(event.target.value as TemperatureUnit);
                    setCopyState("idle");
                  }}
                >
                  {TEMPERATURE_UNITS.map((unit) => (
                    <option key={unit.id} value={unit.id}>{unit.short} — {unit.label}</option>
                  ))}
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </span>
            </label>

            <button type="button" className="unit-conv-swap" onClick={swap} aria-label="Swap scales">
              <ArrowLeftRight size={16} />
              <span>Swap</span>
            </button>

            <label className="calculator-field" htmlFor="temp-to">
              <span className="field-label">To</span>
              <span className="unit-conv-select-wrap">
                <select
                  id="temp-to"
                  value={to}
                  aria-label="To scale"
                  onChange={(event) => {
                    setTo(event.target.value as TemperatureUnit);
                    setCopyState("idle");
                  }}
                >
                  {TEMPERATURE_UNITS.map((unit) => (
                    <option key={unit.id} value={unit.id}>{unit.short} — {unit.label}</option>
                  ))}
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </span>
            </label>
          </div>
        </div>

        <div className="unit-conv-summary">
          <div className="unit-conv-summary-top">
            <span className="unit-conv-summary-icon"><Check size={17} /></span>
            <span>{"error" in conversion ? "Validation" : "Converted temperature"}</span>
          </div>
          {"error" in conversion ? (
            <p className="unit-conv-invalid">{conversion.error}</p>
          ) : (
            <>
              <strong className="unit-conv-main-amount">{conversion.formattedResult}</strong>
              <span className="unit-conv-summary-caption">{conversion.formattedAmount} → {conversion.toShort}</span>
              <div className="unit-conv-summary-divider" />
              <dl className="unit-conv-summary-list">
                <div><dt>Celsius</dt><dd>{formatUnitNumber(conversion.celsius)} °C</dd></div>
                {conversion.comparison.map((row) => (
                  <div key={row.unit}><dt>{row.label}</dt><dd>{row.display} {row.short}</dd></div>
                ))}
              </dl>
            </>
          )}
        </div>
      </div>

      <div className="calculator-actions unit-conv-actions">
        <button type="button" className="reset-button" onClick={reset}>
          <RotateCcw size={15} /> Reset
        </button>
        <button type="button" className="primary-button" disabled={"error" in conversion} onClick={copyResult}>
          <Copy size={15} /> {copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : "Copy result"}
        </button>
      </div>

      {!("error" in conversion) && (
        <div className="unit-conv-details">
          <section className="unit-conv-detail-card" aria-labelledby="temp-formula-heading">
            <div className="unit-conv-detail-heading">
              <div>
                <h3 id="temp-formula-heading">Conversion formula</h3>
              </div>
              <span className="unit-conv-pill">via °C</span>
            </div>
            <ol className="unit-conv-steps">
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
          </section>
        </div>
      )}

      {!("error" in conversion) && (
        <div className="unit-conv-assumptions" role="note">
          <strong>Notes</strong>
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
