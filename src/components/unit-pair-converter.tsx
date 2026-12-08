"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowLeftRight, Check, ChevronDown, Copy, RotateCcw, ShieldCheck } from "lucide-react";
import { formatUnitNumber } from "@/lib/unit-format";
import { markToolUsed } from "@/lib/recent-tools";

export type UnitOption = {
  id: string;
  label: string;
  short: string;
  hint?: string;
};

export type UnitConversionView = {
  formattedAmount: string;
  formattedResult: string;
  fromShort: string;
  toShort: string;
  factor: number;
  inverseFactor: number;
  baseLabel: string;
  baseDisplay: string;
  formula: string;
  steps: Array<{ label: string; detail: string }>;
  comparison: Array<{
    unit: string;
    label: string;
    short: string;
    display: string;
    isTarget: boolean;
    isSource: boolean;
    badge?: string;
  }>;
  notes: string[];
};

type Props = {
  toolSlug: string;
  title: string;
  resultLabel: string;
  formulaPill: string;
  tableTitle: string;
  amountLabel?: string;
  defaults: { amount: string; from: string; to: string };
  units: UnitOption[];
  convert: (amount: number, from: string, to: string) => UnitConversionView | null;
  toolbar?: ReactNode;
  privacyNote?: string;
};

function toNumber(value: string) {
  return value.trim() === "" ? Number.NaN : Number(value);
}

export function UnitPairConverter({
  toolSlug,
  title,
  resultLabel,
  formulaPill,
  tableTitle,
  amountLabel = "Amount",
  defaults,
  units,
  convert,
  toolbar,
  privacyNote = "Your values stay in this browser. No API calls and nothing is stored.",
}: Props) {
  const [amount, setAmount] = useState(defaults.amount);
  const [from, setFrom] = useState(defaults.from);
  const [to, setTo] = useState(defaults.to);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const amountNumber = toNumber(amount);
  const fromMeta = units.find((unit) => unit.id === from);
  const conversion = useMemo(() => {
    if (!Number.isFinite(amountNumber)) return null;
    return convert(amountNumber, from, to);
  }, [amountNumber, convert, from, to]);

  useEffect(() => {
    markToolUsed(toolSlug);
  }, [toolSlug]);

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
      `1 ${conversion.fromShort} = ${formatUnitNumber(conversion.factor)} ${conversion.toShort}`,
      `1 ${conversion.toShort} = ${formatUnitNumber(conversion.inverseFactor)} ${conversion.fromShort}`,
      "",
      "All units:",
      ...conversion.comparison.map((row) => `  ${row.display} ${row.short}`),
    ].join("\n");
  }, [conversion]);

  const copyResult = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(`${title}\n${resultText}`);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  return (
    <section className="calculator-panel unit-conv-panel" aria-label={title}>
      <div className="calculator-panel-heading">
        <div>
          <h2>{title}</h2>
        </div>
      </div>

      {toolbar}

      <div className="unit-conv-layout">
        <div className="unit-conv-form">
          <label className="calculator-field">
            <span className="field-label">{amountLabel}</span>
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
              <span className="field-unit">{fromMeta?.short ?? from}</span>
            </span>
          </label>

          <div className="unit-conv-pair-row">
            <label className="calculator-field" htmlFor={`${toolSlug}-from`}>
              <span className="field-label">From</span>
              <span className="unit-conv-select-wrap">
                <select
                  id={`${toolSlug}-from`}
                  value={from}
                  aria-label="From unit"
                  onChange={(event) => {
                    setFrom(event.target.value);
                    setCopyState("idle");
                  }}
                >
                  {units.map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {unit.short} — {unit.label}{unit.hint ? ` (${unit.hint})` : ""}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </span>
            </label>

            <button type="button" className="unit-conv-swap" onClick={swap} aria-label="Swap units">
              <ArrowLeftRight size={16} />
              <span>Swap</span>
            </button>

            <label className="calculator-field" htmlFor={`${toolSlug}-to`}>
              <span className="field-label">To</span>
              <span className="unit-conv-select-wrap">
                <select
                  id={`${toolSlug}-to`}
                  value={to}
                  aria-label="To unit"
                  onChange={(event) => {
                    setTo(event.target.value);
                    setCopyState("idle");
                  }}
                >
                  {units.map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {unit.short} — {unit.label}{unit.hint ? ` (${unit.hint})` : ""}
                    </option>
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
            <span>{resultLabel}</span>
          </div>
          {conversion ? (
            <>
              <strong className="unit-conv-main-amount">{conversion.formattedResult}</strong>
              <span className="unit-conv-summary-caption">
                {conversion.formattedAmount} → {conversion.toShort}
              </span>
              <div className="unit-conv-summary-divider" />
              <dl className="unit-conv-summary-list">
                <div>
                  <dt>1 {conversion.fromShort}</dt>
                  <dd>{formatUnitNumber(conversion.factor)} {conversion.toShort}</dd>
                </div>
                <div>
                  <dt>1 {conversion.toShort}</dt>
                  <dd>{formatUnitNumber(conversion.inverseFactor)} {conversion.fromShort}</dd>
                </div>
                <div>
                  <dt>{conversion.baseLabel}</dt>
                  <dd>{conversion.baseDisplay}</dd>
                </div>
              </dl>
            </>
          ) : (
            <p className="unit-conv-invalid">Enter a numeric amount.</p>
          )}
        </div>
      </div>

      <div className="calculator-actions unit-conv-actions">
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
        <div className="unit-conv-details">
          <section className="unit-conv-detail-card" aria-labelledby={`${toolSlug}-formula-heading`}>
            <div className="unit-conv-detail-heading">
              <div>
                <h3 id={`${toolSlug}-formula-heading`}>Conversion formula</h3>
              </div>
              <span className="unit-conv-pill">{formulaPill}</span>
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
            <p className="unit-conv-formula-line">
              <strong>Combined:</strong> {conversion.formula}
            </p>
          </section>

          <section className="unit-conv-detail-card" aria-labelledby={`${toolSlug}-table-heading`}>
            <div className="unit-conv-detail-heading">
              <div>
                <h3 id={`${toolSlug}-table-heading`}>{tableTitle}</h3>
              </div>
              <span className="unit-conv-pill">{conversion.comparison.length} units</span>
            </div>
            <div className="unit-conv-table-wrap">
              <table className="unit-conv-table">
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
                        {row.badge && <span className="unit-conv-row-tag">{row.badge}</span>}
                        {row.isSource && <span className="unit-conv-row-tag">From</span>}
                        {row.isTarget && <span className="unit-conv-row-tag is-to">To</span>}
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
        <div className="unit-conv-assumptions" role="note">
          <strong>Constants</strong>
          <ul>
            {conversion.notes.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      )}

      <div className="calculator-privacy">
        <ShieldCheck size={16} /> {privacyNote}
      </div>
    </section>
  );
}
