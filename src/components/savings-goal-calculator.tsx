"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Copy, RotateCcw, ShieldCheck, Target } from "lucide-react";
import {
  calculateSavingsGoal,
  formatMoneyPlain,
} from "@/lib/savings-goal-calculator";
import { markToolUsed } from "@/lib/recent-tools";

const defaults = {
  target: "240000",
  current: "40000",
  monthlyContribution: "10000",
  annualRatePercent: "6",
  useInterest: true,
};

export function SavingsGoalCalculator() {
  const [target, setTarget] = useState(defaults.target);
  const [current, setCurrent] = useState(defaults.current);
  const [monthlyContribution, setMonthlyContribution] = useState(defaults.monthlyContribution);
  const [annualRatePercent, setAnnualRatePercent] = useState(defaults.annualRatePercent);
  const [useInterest, setUseInterest] = useState(defaults.useInterest);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const targetNumber = Number(target);
  const currentNumber = Number(current);
  const contributionNumber = Number(monthlyContribution);
  const rateNumber = useInterest
    ? (annualRatePercent.trim() === "" ? Number.NaN : Number(annualRatePercent))
    : 0;

  const calculation = useMemo(() => {
    if (![targetNumber, currentNumber, contributionNumber].every(Number.isFinite)) return null;
    if (useInterest && !Number.isFinite(rateNumber)) return null;
    return calculateSavingsGoal({
      target: targetNumber,
      current: currentNumber,
      monthlyContribution: contributionNumber,
      annualRatePercent: useInterest ? rateNumber : 0,
    });
  }, [contributionNumber, currentNumber, rateNumber, targetNumber, useInterest]);

  useEffect(() => {
    markToolUsed("savings-goal-calculator");
  }, []);

  useEffect(() => {
    if (copyState === "idle") return;
    const timeout = window.setTimeout(() => setCopyState("idle"), 2200);
    return () => window.clearTimeout(timeout);
  }, [copyState]);

  const reset = () => {
    setTarget(defaults.target);
    setCurrent(defaults.current);
    setMonthlyContribution(defaults.monthlyContribution);
    setAnnualRatePercent(defaults.annualRatePercent);
    setUseInterest(defaults.useInterest);
    setCopyState("idle");
  };

  const resultText = !calculation ? "" : [
    `Target: ${formatMoneyPlain(calculation.target)}`,
    `Current: ${formatMoneyPlain(calculation.current)}`,
    `Monthly contribution: ${formatMoneyPlain(calculation.monthlyContribution)}`,
    `Annual interest: ${calculation.annualRatePercent}%`,
    `Remaining: ${formatMoneyPlain(calculation.remaining)}`,
    `Progress: ${calculation.progressPercent}%`,
    `Estimated time: ${calculation.yearsLabel}`,
    `Projected balance: ${formatMoneyPlain(calculation.projectedBalance)}`,
  ].join("\n");

  const copyResult = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(`Savings Goal Calculator\n${resultText}`);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  const invalidHint = (() => {
    if (target.trim() === "" || current.trim() === "" || monthlyContribution.trim() === "") {
      return "Enter target, current savings and monthly contribution.";
    }
    if (![targetNumber, currentNumber, contributionNumber].every(Number.isFinite)) {
      return "Use valid numbers for all required fields.";
    }
    if (targetNumber <= 0) return "Target amount must be greater than zero.";
    if (currentNumber < 0 || contributionNumber < 0) return "Current savings and contribution cannot be negative.";
    if (useInterest && (!Number.isFinite(rateNumber) || rateNumber < 0)) {
      return "Enter a non-negative annual interest rate, or turn interest off.";
    }
    if (!calculation && contributionNumber === 0 && (!useInterest || rateNumber === 0) && currentNumber < targetNumber) {
      return "With zero contribution and no interest, the goal cannot be reached.";
    }
    if (!calculation) return "These values do not reach the goal within a reasonable horizon.";
    return null;
  })();

  return (
    <section className="calculator-panel savings-panel" aria-label="Savings goal calculator">
      <div className="calculator-panel-heading">
        <div>
          <h2>Estimate time to target</h2>
        </div>
      </div>

      <div className="savings-layout">
        <div className="savings-form">
          <label className="calculator-field">
            <span className="field-label">Target amount</span>
            <span className="field-control has-unit">
              <span className="savings-currency" aria-hidden="true">₹</span>
              <input
                type="number"
                inputMode="decimal"
                min="0.01"
                step="any"
                value={target}
                onChange={(event) => {
                  setTarget(event.target.value);
                  setCopyState("idle");
                }}
                placeholder="e.g. 240000"
                aria-label="Target amount"
              />
            </span>
          </label>

          <label className="calculator-field">
            <span className="field-label">Current savings</span>
            <span className="field-control has-unit">
              <span className="savings-currency" aria-hidden="true">₹</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={current}
                onChange={(event) => {
                  setCurrent(event.target.value);
                  setCopyState("idle");
                }}
                placeholder="e.g. 40000"
                aria-label="Current savings"
              />
            </span>
          </label>

          <label className="calculator-field">
            <span className="field-label">Monthly contribution</span>
            <span className="field-control has-unit">
              <span className="savings-currency" aria-hidden="true">₹</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={monthlyContribution}
                onChange={(event) => {
                  setMonthlyContribution(event.target.value);
                  setCopyState("idle");
                }}
                placeholder="e.g. 10000"
                aria-label="Monthly contribution"
              />
            </span>
          </label>

          <div className="savings-interest-row">
            <label className="savings-toggle">
              <input
                type="checkbox"
                checked={useInterest}
                onChange={(event) => {
                  setUseInterest(event.target.checked);
                  setCopyState("idle");
                }}
              />
              <span>Include expected annual interest (optional)</span>
            </label>
            {useInterest && (
              <label className="calculator-field">
                <span className="field-label">Expected annual interest rate</span>
                <span className="field-control has-unit">
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    value={annualRatePercent}
                    onChange={(event) => {
                      setAnnualRatePercent(event.target.value);
                      setCopyState("idle");
                    }}
                    placeholder="e.g. 6"
                    aria-label="Expected annual interest rate"
                  />
                  <span className="field-unit">%</span>
                </span>
              </label>
            )}
          </div>
        </div>

        <div className="savings-summary">
          <div className="savings-summary-top">
            <span className="savings-summary-icon"><Target size={17} /></span>
            <span>Goal estimate</span>
          </div>
          {calculation ? (
            <>
              <strong className="savings-main-value">{calculation.yearsLabel}</strong>
              <span className="savings-summary-caption">
                {calculation.alreadyReached
                  ? "You already meet this target."
                  : `Projected balance ${formatMoneyPlain(calculation.projectedBalance)}`}
              </span>

              <div
                className="savings-progress"
                role="progressbar"
                aria-valuenow={calculation.progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Savings progress"
              >
                <div className="savings-progress-track">
                  <div
                    className="savings-progress-fill"
                    style={{ width: `${Math.min(100, calculation.progressPercent)}%` }}
                  />
                </div>
                <span>{calculation.progressPercent}% funded</span>
              </div>

              <div className="savings-summary-divider" />
              <dl className="savings-summary-list">
                <div><dt>Remaining</dt><dd>{formatMoneyPlain(calculation.remaining)}</dd></div>
                <div><dt>Progress</dt><dd>{calculation.progressPercent}%</dd></div>
                <div><dt>Months</dt><dd>{calculation.months}</dd></div>
                <div>
                  <dt>Interest</dt>
                  <dd>{useInterest ? `${calculation.annualRatePercent}% p.a.` : "None"}</dd>
                </div>
              </dl>
            </>
          ) : (
            <p className="savings-invalid">{invalidHint}</p>
          )}
        </div>
      </div>

      <div className="calculator-actions savings-actions">
        <button type="button" className="reset-button" onClick={reset}>
          <RotateCcw size={15} /> Reset
        </button>
        <button type="button" className="primary-button" disabled={!calculation} onClick={copyResult}>
          <Copy size={15} /> {copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : "Copy results"}
        </button>
      </div>
      {copyState === "error" && (
        <p className="copy-error" role="status">
          Clipboard access is unavailable. You can select and copy the summary manually.
        </p>
      )}

      {calculation && (
        <section className="savings-detail-card" aria-labelledby="savings-steps-heading">
          <div className="savings-detail-heading">
            <div>
              <h3 id="savings-steps-heading">How this estimate was built</h3>
            </div>
            <span className="savings-ok-pill"><Check size={12} /> In memory only</span>
          </div>
          <ol className="savings-steps">
            {calculation.steps.map((step) => (
              <li key={step.label}>
                <strong>{step.label}</strong>
                <span>{step.detail}</span>
              </li>
            ))}
          </ol>
          <ul className="savings-notes">
            {calculation.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </section>
      )}

      <div className="calculator-privacy">
        <ShieldCheck size={16} /> Goal figures stay in browser memory. Nothing is saved or sent to a server.
      </div>
    </section>
  );
}
