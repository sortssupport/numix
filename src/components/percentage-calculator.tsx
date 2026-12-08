"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Copy, RotateCcw, ShieldCheck } from "lucide-react";
import { calculatePercentage, type PercentageMode } from "@/lib/percentage-calculator";
import { markToolUsed } from "@/lib/recent-tools";

const modes: Array<{ id: PercentageMode; label: string; short: string }> = [
  { id: "percent-of", label: "What is X% of Y?", short: "Find a percentage" },
  { id: "what-percent", label: "X is what % of Y?", short: "Find the percent" },
  { id: "increase", label: "Percentage increase", short: "Compare an increase" },
  { id: "decrease", label: "Percentage decrease", short: "Compare a decrease" },
  { id: "difference", label: "Percentage difference", short: "Compare two values" },
  { id: "original-value", label: "Find original value", short: "Reverse a percentage" },
  { id: "add-percent", label: "Add percentage", short: "Increase a number" },
  { id: "subtract-percent", label: "Subtract percentage", short: "Reduce a number" },
];

const modeDefaults: Record<PercentageMode, Record<string, string>> = {
  "percent-of": { percent: "15", base: "200" },
  "what-percent": { part: "30", whole: "200" },
  increase: { original: "80", newValue: "100" },
  decrease: { original: "100", newValue: "80" },
  difference: { valueA: "80", valueB: "100" },
  "original-value": { percent: "15", resultValue: "30" },
  "add-percent": { base: "200", percent: "15" },
  "subtract-percent": { base: "200", percent: "15" },
};

const initialValues: Record<string, string> = {
  percent: "15",
  base: "200",
  part: "30",
  whole: "200",
  original: "80",
  newValue: "100",
  valueA: "80",
  valueB: "100",
  resultValue: "30",
};

const fieldSets: Record<PercentageMode, Array<{ id: string; label: string; placeholder: string; unit?: string }>> = {
  "percent-of": [
    { id: "percent", label: "Percentage (X)", placeholder: "e.g. 15", unit: "%" },
    { id: "base", label: "Number (Y)", placeholder: "e.g. 200" },
  ],
  "what-percent": [
    { id: "part", label: "Part (X)", placeholder: "e.g. 30" },
    { id: "whole", label: "Whole (Y)", placeholder: "e.g. 200" },
  ],
  increase: [
    { id: "original", label: "Original value", placeholder: "e.g. 80" },
    { id: "newValue", label: "New value", placeholder: "e.g. 100" },
  ],
  decrease: [
    { id: "original", label: "Original value", placeholder: "e.g. 100" },
    { id: "newValue", label: "New value", placeholder: "e.g. 80" },
  ],
  difference: [
    { id: "valueA", label: "First value (A)", placeholder: "e.g. 80" },
    { id: "valueB", label: "Second value (B)", placeholder: "e.g. 100" },
  ],
  "original-value": [
    { id: "percent", label: "Known percentage", placeholder: "e.g. 15", unit: "%" },
    { id: "resultValue", label: "Value that represents this percentage", placeholder: "e.g. 30" },
  ],
  "add-percent": [
    { id: "base", label: "Number", placeholder: "e.g. 200" },
    { id: "percent", label: "Percentage to add", placeholder: "e.g. 15", unit: "%" },
  ],
  "subtract-percent": [
    { id: "base", label: "Number", placeholder: "e.g. 200" },
    { id: "percent", label: "Percentage to subtract", placeholder: "e.g. 15", unit: "%" },
  ],
};

const examples: Record<PercentageMode, string> = {
  "percent-of": "What is 15% of 200? 15 ÷ 100 × 200 = 30.",
  "what-percent": "30 is what percentage of 200? (30 ÷ 200) × 100 = 15%.",
  increase: "A value rises from 80 to 100. ((100 − 80) ÷ 80) × 100 = 25% increase.",
  decrease: "A value falls from 100 to 80. ((100 − 80) ÷ 100) × 100 = 20% decrease.",
  difference: "The difference between 80 and 100 is 20. Their average is 90, so (20 ÷ 90) × 100 ≈ 22.2222%.",
  "original-value": "30 is 15% of what? 30 ÷ (15 ÷ 100) = 200.",
  "add-percent": "Add 15% to 200: 200 + (200 × 15 ÷ 100) = 230.",
  "subtract-percent": "Subtract 15% from 200: 200 − (200 × 15 ÷ 100) = 170.",
};

export function PercentageCalculator() {
  const [mode, setMode] = useState<PercentageMode>("percent-of");
  const [values, setValues] = useState(initialValues);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const result = useMemo(() => calculatePercentage(mode, values), [mode, values]);
  const activeMode = modes.find((item) => item.id === mode);

  useEffect(() => {
    markToolUsed("percentage-calculator");
  }, []);

  useEffect(() => {
    if (copyState === "idle") return;
    const timeout = window.setTimeout(() => setCopyState("idle"), 2200);
    return () => window.clearTimeout(timeout);
  }, [copyState]);

  const setField = (field: string, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setCopyState("idle");
  };

  const selectMode = (nextMode: PercentageMode) => {
    setMode(nextMode);
    setValues((current) => ({ ...current, ...modeDefaults[nextMode] }));
    setCopyState("idle");
  };

  const reset = () => {
    setMode("percent-of");
    setValues({ ...initialValues });
    setCopyState("idle");
  };

  const copyResult = async () => {
    if (!result?.formula) return;
    const content = [
      activeMode?.label,
      `Formula: ${result.formula}`,
      "Steps:",
      ...result.steps.map((step, index) => `${index + 1}. ${step}`),
      `Answer: ${result.answer}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(content);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  return (
    <section className="calculator-panel percentage-calculator-panel" aria-label="Percentage calculator">
      <div className="calculator-panel-heading">
        <div>
          <h2>What would you like to find?</h2>
        </div>
      </div>

      <div className="percentage-mode-grid" role="group" aria-label="Percentage calculation mode">
        {modes.map((item, index) => (
          <button
            type="button"
            className={`percentage-mode${mode === item.id ? " active" : ""}`}
            aria-pressed={mode === item.id}
            key={item.id}
            onClick={() => selectMode(item.id)}
          >
            <span className="percentage-mode-number">{String(index + 1).padStart(2, "0")}</span>
            <span className="percentage-mode-copy">
              <strong>{item.label}</strong>
              <small>{item.short}</small>
            </span>
            {mode === item.id && <Check size={15} aria-hidden="true" />}
          </button>
        ))}
      </div>

      <div className="percentage-input-section">
        <div className="percentage-input-heading">
          <div>
            <h3>{activeMode?.label}</h3>
          </div>
          <span className="percentage-live-hint">Results update as you type</span>
        </div>
        <div className="calculator-fields percentage-fields">
          {fieldSets[mode].map((field) => (
            <label className="calculator-field" key={`${mode}-${field.id}`}>
              <span className="field-label">{field.label}</span>
              <span className={`field-control${field.unit ? " has-unit" : ""}`}>
                <input
                  type="number"
                  inputMode="decimal"
                  step="any"
                  value={values[field.id]}
                  onChange={(event) => setField(field.id, event.target.value)}
                  placeholder={field.placeholder}
                  aria-label={field.label}
                />
                {field.unit && <span className="field-unit">{field.unit}</span>}
              </span>
            </label>
          ))}
        </div>
        <div className="percentage-example">
          <span>EXAMPLE</span>
          <p>{examples[mode]}</p>
        </div>
      </div>

      <div className="calculator-actions percentage-actions">
        <button type="button" className="reset-button" onClick={reset}>
          <RotateCcw size={15} /> Reset
        </button>
        <button type="button" className="primary-button" disabled={!result?.formula} onClick={copyResult}>
          <Copy size={15} /> {copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : "Copy calculation"}
        </button>
      </div>

      <section
        className={`percentage-result${result?.formula ? " has-result" : ""}`}
        aria-label="Calculation result"
        aria-live="polite"
        aria-atomic="true"
      >
        {result?.formula ? (
          <>
            <div className="percentage-result-top">
              <div>
                <span className="result-icon"><Check size={17} /></span>
                <span className="result-title">Calculation breakdown</span>
              </div>
            </div>
            <div className="percentage-formula">
              <span>FORMULA</span>
              <code>{result.formula}</code>
            </div>
            <div className="percentage-steps">
              <span className="percentage-steps-label">CALCULATION STEPS</span>
              <ol>
                {result.steps.map((step, index) => (
                  <li key={`${step}-${index}`}>
                    <span>{index + 1}</span>
                    <code>{step}</code>
                  </li>
                ))}
              </ol>
            </div>
            <div className="percentage-answer">
              <span>FINAL ANSWER</span>
              <strong>{result.answer}</strong>
            </div>
          </>
        ) : (
          <div className="percentage-error" role="alert">
            <p>{result?.answer ?? "Enter valid numbers to see the formula and result."}</p>
          </div>
        )}
        {copyState === "error" && (
          <p className="copy-error" role="status">
            Clipboard access is unavailable. You can select and copy the calculation manually.
          </p>
        )}
      </section>
      <div className="calculator-privacy">
        <ShieldCheck size={16} /> Your values are processed here and are never saved.
      </div>
    </section>
  );
}
