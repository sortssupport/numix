"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, Copy, RotateCcw, ShieldCheck } from "lucide-react";
import {
  DAY_COUNT_CONVENTION,
  calculateSimpleInterest,
  formatInterestRupees,
  type InterestPurpose,
  type InterestTimeUnit,
} from "@/lib/interest-calculator";
import { markToolUsed } from "@/lib/recent-tools";

const defaults = {
  purpose: "investment" as InterestPurpose,
  principal: "100000",
  annualRate: "7.5",
  timeValue: "2",
  timeUnit: "years" as InterestTimeUnit,
};

const examples: Record<InterestPurpose, { label: string; principal: string; annualRate: string; timeValue: string; timeUnit: InterestTimeUnit; blurb: string }> = {
  investment: {
    label: "Investment example",
    principal: "100000",
    annualRate: "7.5",
    timeValue: "2",
    timeUnit: "years",
    blurb: "₹1,00,000 deposited at 7.5% simple interest for 2 years.",
  },
  borrowing: {
    label: "Borrowing example",
    principal: "50000",
    annualRate: "12",
    timeValue: "18",
    timeUnit: "months",
    blurb: "₹50,000 borrowed at 12% simple interest for 18 months.",
  },
};

export function InterestCalculator() {
  const [purpose, setPurpose] = useState<InterestPurpose>(defaults.purpose);
  const [principal, setPrincipal] = useState(defaults.principal);
  const [annualRate, setAnnualRate] = useState(defaults.annualRate);
  const [timeValue, setTimeValue] = useState(defaults.timeValue);
  const [timeUnit, setTimeUnit] = useState<InterestTimeUnit>(defaults.timeUnit);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const principalNumber = Number(principal);
  const rateNumber = Number(annualRate);
  const timeNumber = Number(timeValue);

  const calculation = useMemo(() => {
    if (![principalNumber, rateNumber, timeNumber].every(Number.isFinite)) return null;
    return calculateSimpleInterest({
      principal: principalNumber,
      annualRate: rateNumber,
      timeValue: timeNumber,
      timeUnit,
      purpose,
    });
  }, [principalNumber, purpose, rateNumber, timeNumber, timeUnit]);

  useEffect(() => {
    markToolUsed("interest-calculator");
  }, []);

  useEffect(() => {
    if (copyState === "idle") return;
    const timeout = window.setTimeout(() => setCopyState("idle"), 2200);
    return () => window.clearTimeout(timeout);
  }, [copyState]);

  const touch = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    setCopyState("idle");
  };

  const applyExample = (nextPurpose: InterestPurpose) => {
    const example = examples[nextPurpose];
    setPurpose(nextPurpose);
    setPrincipal(example.principal);
    setAnnualRate(example.annualRate);
    setTimeValue(example.timeValue);
    setTimeUnit(example.timeUnit);
    setCopyState("idle");
  };

  const reset = () => {
    setPurpose(defaults.purpose);
    setPrincipal(defaults.principal);
    setAnnualRate(defaults.annualRate);
    setTimeValue(defaults.timeValue);
    setTimeUnit(defaults.timeUnit);
    setCopyState("idle");
  };

  const interestLabel = purpose === "investment" ? "Interest earned" : "Interest payable";

  const resultText = useMemo(() => {
    if (!calculation) return "";
    return [
      `Purpose: ${purpose === "investment" ? "Investment" : "Borrowing"}`,
      `Principal: ${formatInterestRupees(calculation.principal)}`,
      `Annual rate: ${calculation.annualRate}%`,
      `Effective period: ${calculation.effectivePeriodLabel}`,
      `${interestLabel}: ${formatInterestRupees(calculation.interest)}`,
      `Total amount: ${formatInterestRupees(calculation.totalAmount)}`,
      `Day-count: ${calculation.dayCountConvention.label}`,
      `Formula: ${calculation.formula}`,
      ...calculation.steps.map((step, index) => `${index + 1}. ${step}`),
    ].join("\n");
  }, [calculation, interestLabel, purpose]);

  const copyResult = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(`Simple Interest Calculator\n${resultText}`);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  return (
    <section className="calculator-panel interest-calculator-panel" aria-label="Simple interest calculator">
      <div className="calculator-panel-heading">
        <div>
          <h2>Enter principal, rate and time</h2>
        </div>
      </div>

      <div className="interest-purpose-toggle" role="group" aria-label="Calculation purpose">
        <button
          type="button"
          className={purpose === "investment" ? "active" : ""}
          aria-pressed={purpose === "investment"}
          onClick={() => applyExample("investment")}
        >
          Investment
        </button>
        <button
          type="button"
          className={purpose === "borrowing" ? "active" : ""}
          aria-pressed={purpose === "borrowing"}
          onClick={() => applyExample("borrowing")}
        >
          Borrowing
        </button>
      </div>
      <p className="interest-purpose-note">{examples[purpose].blurb} Compounding is not included.</p>

      <div className="interest-layout">
        <div className="interest-form">
          <label className="calculator-field">
            <span className="field-label">Principal amount</span>
            <span className="field-control has-unit">
              <span className="interest-currency" aria-hidden="true">₹</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={principal}
                onChange={(event) => touch(setPrincipal)(event.target.value)}
                placeholder="e.g. 100000"
                aria-label="Principal amount"
              />
              <span className="field-unit">INR</span>
            </span>
          </label>

          <label className="calculator-field">
            <span className="field-label">Annual interest rate</span>
            <span className="field-control has-unit">
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={annualRate}
                onChange={(event) => touch(setAnnualRate)(event.target.value)}
                placeholder="e.g. 7.5"
                aria-label="Annual interest rate"
              />
              <span className="field-unit">% p.a.</span>
            </span>
          </label>

          <div className="interest-time-row">
            <label className="calculator-field">
              <span className="field-label">Time period</span>
              <span className="field-control">
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  value={timeValue}
                  onChange={(event) => touch(setTimeValue)(event.target.value)}
                  placeholder="e.g. 2"
                  aria-label="Time period"
                />
              </span>
            </label>
            <label className="calculator-field">
              <span className="field-label">Time unit</span>
              <span className="interest-select-wrap">
                <select
                  value={timeUnit}
                  aria-label="Time unit"
                  onChange={(event) => {
                    setTimeUnit(event.target.value as InterestTimeUnit);
                    setCopyState("idle");
                  }}
                >
                  <option value="years">Years</option>
                  <option value="months">Months</option>
                  <option value="days">Days</option>
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </span>
            </label>
          </div>

          <div className="interest-convention">
            <strong>{DAY_COUNT_CONVENTION.label}</strong>
            <p>{DAY_COUNT_CONVENTION.description}</p>
          </div>
        </div>

        <div className="interest-summary">
          <div className="interest-summary-top">
            <span className="interest-summary-icon"><Check size={17} /></span>
            <span>{interestLabel}</span>
          </div>
          {calculation ? (
            <>
              <strong className="interest-main-amount">{formatInterestRupees(calculation.interest)}</strong>
              <span className="interest-summary-caption">
                Total amount {formatInterestRupees(calculation.totalAmount)}
              </span>
              <div className="interest-summary-divider" />
              <dl className="interest-summary-list">
                <div><dt>Principal</dt><dd>{formatInterestRupees(calculation.principal)}</dd></div>
                <div><dt>Annual rate</dt><dd>{calculation.annualRate}% p.a.</dd></div>
                <div><dt>Effective period</dt><dd>{calculation.effectivePeriodLabel}</dd></div>
                <div><dt>{interestLabel}</dt><dd>{formatInterestRupees(calculation.interest)}</dd></div>
              </dl>
            </>
          ) : (
            <p className="interest-invalid">Enter a non-negative principal, rate and time period to see the result.</p>
          )}
        </div>
      </div>

      <div className="calculator-actions interest-actions">
        <button type="button" className="reset-button" onClick={reset}>
          <RotateCcw size={15} /> Reset
        </button>
        <button type="button" className="primary-button" disabled={!calculation} onClick={copyResult}>
          <Copy size={15} /> {copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : "Copy calculation"}
        </button>
      </div>
      {copyState === "error" && (
        <p className="copy-error" role="status">
          Clipboard access is unavailable. You can select and copy the calculation manually.
        </p>
      )}

      {calculation && (
        <section className="interest-steps-card" aria-labelledby="steps-heading">
          <div className="interest-steps-heading">
            <div>
              <h3 id="steps-heading">Calculation steps</h3>
            </div>
            <span className="interest-formula-pill">{calculation.formula}</span>
          </div>
          <ol className="interest-steps">
            {calculation.steps.map((step, index) => (
              <li key={`${step}-${index}`}>
                <span>{index + 1}</span>
                <code>{step}</code>
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="interest-example-row">
        <button type="button" className="interest-example-chip" onClick={() => applyExample("investment")}>
          Load investment example
        </button>
        <button type="button" className="interest-example-chip" onClick={() => applyExample("borrowing")}>
          Load borrowing example
        </button>
      </div>

      <div className="calculator-privacy">
        <ShieldCheck size={16} /> Your figures stay in this browser and are never saved.
      </div>
    </section>
  );
}
