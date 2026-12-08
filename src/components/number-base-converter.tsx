"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, Copy, RotateCcw, ShieldCheck } from "lucide-react";
import { convertNumberBase, isValidBase } from "@/lib/number-base-converter";
import { markToolUsed } from "@/lib/recent-tools";

const PRESET_BASES = [
  { id: "2", label: "Binary (2)" },
  { id: "8", label: "Octal (8)" },
  { id: "10", label: "Decimal (10)" },
  { id: "16", label: "Hexadecimal (16)" },
  { id: "custom", label: "Custom (2–36)" },
];

const defaults = {
  value: "255",
  fromPreset: "10",
  toPreset: "16",
  customFrom: "10",
  customTo: "16",
};

export function NumberBaseConverter() {
  const [value, setValue] = useState(defaults.value);
  const [fromPreset, setFromPreset] = useState(defaults.fromPreset);
  const [toPreset, setToPreset] = useState(defaults.toPreset);
  const [customFrom, setCustomFrom] = useState(defaults.customFrom);
  const [customTo, setCustomTo] = useState(defaults.customTo);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const fromBase = fromPreset === "custom" ? Number(customFrom) : Number(fromPreset);
  const toBase = toPreset === "custom" ? Number(customTo) : Number(toPreset);

  const conversion = useMemo(
    () => convertNumberBase({ value, fromBase, toBase }),
    [fromBase, toBase, value],
  );

  useEffect(() => {
    markToolUsed("number-base-converter");
  }, []);

  useEffect(() => {
    if (copyState === "idle") return;
    const timeout = window.setTimeout(() => setCopyState("idle"), 2200);
    return () => window.clearTimeout(timeout);
  }, [copyState]);

  const reset = () => {
    setValue(defaults.value);
    setFromPreset(defaults.fromPreset);
    setToPreset(defaults.toPreset);
    setCustomFrom(defaults.customFrom);
    setCustomTo(defaults.customTo);
    setCopyState("idle");
  };

  const resultText = useMemo(() => {
    if ("error" in conversion) return "";
    return [
      `Input: ${conversion.input} (base ${conversion.fromBase})`,
      `Output: ${conversion.output} (base ${conversion.toBase})`,
      `Decimal: ${conversion.decimal.toString(10)}`,
      ...conversion.allBases.map((row) => `${row.label}: ${row.value}`),
    ].join("\n");
  }, [conversion]);

  const copyResult = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(`Number Base Converter\n${resultText}`);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  return (
    <section className="calculator-panel base-converter-panel" aria-label="Number base converter">
      <div className="calculator-panel-heading">
        <div>
          <h2>Convert an integer</h2>
        </div>
      </div>

      <p className="base-mode-note">
        Exact BigInt integer conversion (bases 2–36). Fractional values are not supported — BigInt does not represent decimal fractions.
      </p>

      <div className="base-layout">
        <div className="base-form">
          <label className="calculator-field">
            <span className="field-label">Input number</span>
            <span className="field-control">
              <input
                type="text"
                value={value}
                onChange={(event) => {
                  setValue(event.target.value);
                  setCopyState("idle");
                }}
                placeholder="e.g. 255, FF or 11111111"
                aria-label="Input number"
                spellCheck={false}
                autoCapitalize="characters"
              />
            </span>
          </label>

          <div className="base-pair-row">
            <label className="calculator-field" htmlFor="base-from">
              <span className="field-label">Input base</span>
              <span className="base-select-wrap">
                <select
                  id="base-from"
                  value={fromPreset}
                  onChange={(event) => setFromPreset(event.target.value)}
                >
                  {PRESET_BASES.map((item) => (
                    <option key={item.id} value={item.id}>{item.label}</option>
                  ))}
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </span>
            </label>
            <label className="calculator-field" htmlFor="base-to">
              <span className="field-label">Output base</span>
              <span className="base-select-wrap">
                <select
                  id="base-to"
                  value={toPreset}
                  onChange={(event) => setToPreset(event.target.value)}
                >
                  {PRESET_BASES.map((item) => (
                    <option key={item.id} value={item.id}>{item.label}</option>
                  ))}
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </span>
            </label>
          </div>

          {(fromPreset === "custom" || toPreset === "custom") && (
            <div className="base-pair-row">
              {fromPreset === "custom" && (
                <label className="calculator-field">
                  <span className="field-label">Custom input base</span>
                  <span className="field-control">
                    <input
                      type="number"
                      min={2}
                      max={36}
                      step={1}
                      value={customFrom}
                      onChange={(event) => setCustomFrom(event.target.value)}
                      aria-label="Custom input base"
                    />
                  </span>
                </label>
              )}
              {toPreset === "custom" && (
                <label className="calculator-field">
                  <span className="field-label">Custom output base</span>
                  <span className="field-control">
                    <input
                      type="number"
                      min={2}
                      max={36}
                      step={1}
                      value={customTo}
                      onChange={(event) => setCustomTo(event.target.value)}
                      aria-label="Custom output base"
                    />
                  </span>
                </label>
              )}
            </div>
          )}

          {(!isValidBase(fromBase) || !isValidBase(toBase)) && (
            <p className="base-invalid">Custom bases must be integers from 2 to 36.</p>
          )}
        </div>

        <div className="base-summary">
          <div className="base-summary-top">
            <span className="base-summary-icon"><Check size={17} /></span>
            <span>{"error" in conversion ? "Validation" : `Base ${toBase}`}</span>
          </div>
          {"error" in conversion ? (
            <p className="base-invalid">{conversion.error}</p>
          ) : (
            <>
              <strong className="base-main-amount">{conversion.output}</strong>
              <span className="base-summary-caption">
                {conversion.input}₍{conversion.fromBase}₎ → base {conversion.toBase}
              </span>
              <div className="base-summary-divider" />
              <dl className="base-summary-list">
                <div><dt>Decimal</dt><dd>{conversion.decimal.toString(10)}</dd></div>
                <div><dt>Sign</dt><dd>{conversion.negative ? "Negative" : "Non-negative"}</dd></div>
              </dl>
            </>
          )}
        </div>
      </div>

      <div className="calculator-actions base-actions">
        <button type="button" className="reset-button" onClick={reset}>
          <RotateCcw size={15} /> Reset
        </button>
        <button type="button" className="primary-button" disabled={"error" in conversion} onClick={copyResult}>
          <Copy size={15} /> {copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : "Copy result"}
        </button>
      </div>

      {!("error" in conversion) && (
        <>
          <div className="base-details">
            <section className="base-detail-card" aria-labelledby="base-all-heading">
              <div className="base-detail-heading">
                <div>
                  <h3 id="base-all-heading">Common representations</h3>
                </div>
              </div>
              <div className="unit-conv-table-wrap">
                <table className="unit-conv-table">
                  <thead>
                    <tr>
                      <th scope="col">Base</th>
                      <th scope="col">Label</th>
                      <th scope="col">Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {conversion.allBases.map((row) => (
                      <tr key={row.base} className={row.base === conversion.toBase ? "is-target" : undefined}>
                        <td>{row.base}</td>
                        <td>{row.label}</td>
                        <td><code>{row.value}</code></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="base-detail-card" aria-labelledby="base-steps-heading">
              <div className="base-detail-heading">
                <div>
                  <h3 id="base-steps-heading">Conversion explanation</h3>
                </div>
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

          <div className="base-assumptions" role="note">
            <strong>Notes</strong>
            <ul>
              {conversion.notes.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </>
      )}

      <div className="calculator-privacy">
        <ShieldCheck size={16} /> Exact BigInt math runs in your browser. Nothing is stored.
      </div>
    </section>
  );
}
