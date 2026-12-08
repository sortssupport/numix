"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, Copy, RotateCcw, ShieldCheck } from "lucide-react";
import {
  COMPOUND_FREQUENCY_OPTIONS,
  calculateCompoundInterest,
  formatCompoundRupees,
  type CompoundFrequency,
  type ContributionTiming,
} from "@/lib/compound-interest-calculator";
import { markToolUsed } from "@/lib/recent-tools";

const defaults = {
  principal: "100000",
  annualRate: "8",
  years: "10",
  compoundingFrequency: "monthly" as CompoundFrequency,
  useContribution: true,
  contribution: "5000",
  contributionFrequency: "monthly" as CompoundFrequency,
  contributionTiming: "end" as ContributionTiming,
};

const shortRupees = (value: number) => `₹${new Intl.NumberFormat("en-IN", {
  notation: "compact",
  maximumFractionDigits: 1,
}).format(value)}`;

function FrequencySelect({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: CompoundFrequency;
  onChange: (value: CompoundFrequency) => void;
}) {
  return (
    <label className="calculator-field" htmlFor={id}>
      <span className="field-label">{label}</span>
      <span className="ci-select-wrap">
        <select
          id={id}
          value={value}
          aria-label={label}
          onChange={(event) => onChange(event.target.value as CompoundFrequency)}
        >
          {COMPOUND_FREQUENCY_OPTIONS.map((option) => (
            <option key={option.id} value={option.id}>{option.label}</option>
          ))}
        </select>
        <ChevronDown size={14} aria-hidden="true" />
      </span>
    </label>
  );
}

export function CompoundInterestCalculator() {
  const [principal, setPrincipal] = useState(defaults.principal);
  const [annualRate, setAnnualRate] = useState(defaults.annualRate);
  const [years, setYears] = useState(defaults.years);
  const [compoundingFrequency, setCompoundingFrequency] = useState<CompoundFrequency>(defaults.compoundingFrequency);
  const [useContribution, setUseContribution] = useState(defaults.useContribution);
  const [contribution, setContribution] = useState(defaults.contribution);
  const [contributionFrequency, setContributionFrequency] = useState<CompoundFrequency>(defaults.contributionFrequency);
  const [contributionTiming, setContributionTiming] = useState<ContributionTiming>(defaults.contributionTiming);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const principalNumber = Number(principal);
  const rateNumber = Number(annualRate);
  const yearsNumber = Number(years);
  const contributionNumber = useContribution
    ? (contribution.trim() === "" ? Number.NaN : Number(contribution))
    : null;

  const calculation = useMemo(() => {
    if (![principalNumber, rateNumber, yearsNumber].every(Number.isFinite)) return null;
    if (contributionNumber !== null && Number.isNaN(contributionNumber)) return null;
    return calculateCompoundInterest({
      principal: principalNumber,
      annualRate: rateNumber,
      years: yearsNumber,
      compoundingFrequency,
      contribution: contributionNumber,
      contributionFrequency,
      contributionTiming,
    });
  }, [
    compoundingFrequency,
    contributionFrequency,
    contributionNumber,
    contributionTiming,
    principalNumber,
    rateNumber,
    yearsNumber,
  ]);

  useEffect(() => {
    markToolUsed("compound-interest-calculator");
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

  const reset = () => {
    setPrincipal(defaults.principal);
    setAnnualRate(defaults.annualRate);
    setYears(defaults.years);
    setCompoundingFrequency(defaults.compoundingFrequency);
    setUseContribution(defaults.useContribution);
    setContribution(defaults.contribution);
    setContributionFrequency(defaults.contributionFrequency);
    setContributionTiming(defaults.contributionTiming);
    setCopyState("idle");
  };

  const resultText = useMemo(() => {
    if (!calculation) return "";
    return [
      `Initial principal: ${formatCompoundRupees(calculation.principal)}`,
      `Annual rate: ${calculation.annualRate}%`,
      `Duration: ${calculation.years} years`,
      `Compounding: ${calculation.compoundingFrequency}`,
      calculation.hasContributions
        ? `Contribution: ${formatCompoundRupees(calculation.contribution)} (${calculation.contributionFrequency}, ${calculation.contributionTiming})`
        : "Contribution: none",
      `Total invested: ${formatCompoundRupees(calculation.totalInvested)}`,
      `Interest earned: ${formatCompoundRupees(calculation.interestEarned)}`,
      `Final value: ${formatCompoundRupees(calculation.finalValue)}`,
      `Growth: ${calculation.growthPercent}%`,
    ].join("\n");
  }, [calculation]);

  const copyResult = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(`Compound Interest Calculator\n${resultText}`);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  const investedShare = calculation && calculation.finalValue > 0
    ? calculation.totalInvested / calculation.finalValue
    : 1;
  const chartMax = calculation
    ? Math.max(...calculation.yearTable.map((row) => row.balance), 1)
    : 1;

  return (
    <section className="calculator-panel ci-calculator-panel" aria-label="Compound interest calculator">
      <div className="calculator-panel-heading">
        <div>
          <h2>Enter investment details</h2>
        </div>
      </div>

      <div className="ci-layout">
        <div className="ci-form">
          <label className="calculator-field">
            <span className="field-label">Initial principal</span>
            <span className="field-control has-unit">
              <span className="ci-currency" aria-hidden="true">₹</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={principal}
                onChange={(event) => touch(setPrincipal)(event.target.value)}
                placeholder="e.g. 100000"
                aria-label="Initial principal"
              />
              <span className="field-unit">INR</span>
            </span>
          </label>

          <div className="ci-fields-grid">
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
                  placeholder="e.g. 8"
                  aria-label="Annual interest rate"
                />
                <span className="field-unit">% p.a.</span>
              </span>
            </label>
            <label className="calculator-field">
              <span className="field-label">Investment duration</span>
              <span className="field-control has-unit">
                <input
                  type="number"
                  inputMode="decimal"
                  min="0.01"
                  step="0.25"
                  value={years}
                  onChange={(event) => touch(setYears)(event.target.value)}
                  placeholder="e.g. 10"
                  aria-label="Investment duration in years"
                />
                <span className="field-unit">years</span>
              </span>
            </label>
          </div>

          <FrequencySelect
            id="ci-compounding"
            label="Compounding frequency"
            value={compoundingFrequency}
            onChange={(value) => {
              setCompoundingFrequency(value);
              setCopyState("idle");
            }}
          />

          <div className="ci-optional-block">
            <label className="ci-optional-toggle">
              <input
                type="checkbox"
                checked={useContribution}
                onChange={(event) => {
                  setUseContribution(event.target.checked);
                  setCopyState("idle");
                }}
              />
              <span>Recurring contribution <span className="optional-label">Optional</span></span>
            </label>
            {useContribution && (
              <>
                <label className="calculator-field">
                  <span className="field-label">Contribution amount</span>
                  <span className="field-control has-unit">
                    <span className="ci-currency" aria-hidden="true">₹</span>
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.01"
                      value={contribution}
                      onChange={(event) => touch(setContribution)(event.target.value)}
                      placeholder="e.g. 5000"
                      aria-label="Recurring contribution amount"
                    />
                    <span className="field-unit">INR</span>
                  </span>
                </label>
                <FrequencySelect
                  id="ci-contribution-frequency"
                  label="Contribution frequency"
                  value={contributionFrequency}
                  onChange={(value) => {
                    setContributionFrequency(value);
                    setCopyState("idle");
                  }}
                />
                <div className="ci-timing-toggle" role="group" aria-label="Contribution timing">
                  <button
                    type="button"
                    className={contributionTiming === "beginning" ? "active" : ""}
                    aria-pressed={contributionTiming === "beginning"}
                    onClick={() => {
                      setContributionTiming("beginning");
                      setCopyState("idle");
                    }}
                  >
                    Beginning of period
                  </button>
                  <button
                    type="button"
                    className={contributionTiming === "end" ? "active" : ""}
                    aria-pressed={contributionTiming === "end"}
                    onClick={() => {
                      setContributionTiming("end");
                      setCopyState("idle");
                    }}
                  >
                    End of period
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="ci-summary">
          <div className="ci-summary-top">
            <span className="ci-summary-icon"><Check size={17} /></span>
            <span>Final investment value</span>
          </div>
          {calculation ? (
            <>
              <strong className="ci-main-amount">{formatCompoundRupees(calculation.finalValue)}</strong>
              <span className="ci-summary-caption">
                Growth {calculation.growthPercent}% over {calculation.years} year{calculation.years === 1 ? "" : "s"}
              </span>
              <div className="ci-summary-divider" />
              <dl className="ci-summary-list">
                <div><dt>Total invested principal</dt><dd>{formatCompoundRupees(calculation.totalInvested)}</dd></div>
                <div><dt>Interest earned</dt><dd>{formatCompoundRupees(calculation.interestEarned)}</dd></div>
                <div><dt>Final investment value</dt><dd>{formatCompoundRupees(calculation.finalValue)}</dd></div>
                <div><dt>Growth percentage</dt><dd>{calculation.growthPercent}%</dd></div>
              </dl>
            </>
          ) : (
            <p className="ci-invalid">Enter a non-negative principal and rate, and a positive duration.</p>
          )}
        </div>
      </div>

      <div className="calculator-actions ci-actions">
        <button type="button" className="reset-button" onClick={reset}>
          <RotateCcw size={15} /> Reset
        </button>
        <button type="button" className="primary-button" disabled={!calculation} onClick={copyResult}>
          <Copy size={15} /> {copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : "Copy summary"}
        </button>
      </div>
      {copyState === "error" && (
        <p className="copy-error" role="status">
          Clipboard access is unavailable. You can select and copy the summary manually.
        </p>
      )}

      {calculation && (
        <div className="ci-details">
          <section className="ci-detail-card" aria-labelledby="mix-heading">
            <div className="ci-detail-heading">
              <div>
                <h3 id="mix-heading">Principal versus interest</h3>
              </div>
            </div>
            <div className="ci-breakdown">
              <div className="ci-donut-wrap">
                <svg
                  className="ci-donut"
                  viewBox="0 0 120 120"
                  role="img"
                  aria-label={`Final value mix: invested ${formatCompoundRupees(calculation.totalInvested)}, interest ${formatCompoundRupees(calculation.interestEarned)}`}
                >
                  <circle className="ci-donut-track" cx="60" cy="60" r="46" />
                  <circle
                    className="ci-donut-principal"
                    cx="60"
                    cy="60"
                    r="46"
                    strokeDasharray={`${investedShare * 289.03} 289.03`}
                  />
                </svg>
                <div className="ci-donut-label">
                  <strong>{Math.round(investedShare * 100)}%</strong>
                  <span>invested</span>
                </div>
              </div>
              <div className="ci-breakdown-legend">
                <div><span className="ci-legend-dot principal-dot" /><span>Total invested</span><strong>{formatCompoundRupees(calculation.totalInvested)}</strong></div>
                <div><span className="ci-legend-dot interest-dot" /><span>Interest earned</span><strong>{formatCompoundRupees(calculation.interestEarned)}</strong></div>
                <div className="ci-legend-total"><span>Final value</span><strong>{formatCompoundRupees(calculation.finalValue)}</strong></div>
              </div>
            </div>
            <div className="ci-stacked-bar" aria-hidden="true">
              <span className="principal-bar" style={{ width: `${investedShare * 100}%` }} />
              <span className="interest-bar" />
            </div>
          </section>

          <section className="ci-detail-card" aria-labelledby="chart-heading">
            <div className="ci-detail-heading">
              <div>
                <h3 id="chart-heading">Principal versus interest chart</h3>
              </div>
            </div>
            <div className="ci-chart-legend">
              <span><i className="ci-chart-balance-dot" />Balance</span>
              <span><i className="ci-chart-invested-dot" />Invested principal</span>
            </div>
            <div className="ci-chart-scroll">
              <svg className="ci-chart" viewBox="0 0 620 230" role="img" aria-label="Chart of invested principal and balance over time">
                <line x1="52" y1="20" x2="52" y2="188" className="chart-axis" />
                <line x1="52" y1="188" x2="603" y2="188" className="chart-axis" />
                {[0, 1, 2, 3].map((index) => {
                  const y = 20 + index * 56;
                  const value = chartMax * (1 - index / 3);
                  return (
                    <g key={index}>
                      <line x1="52" y1={y} x2="603" y2={y} className="chart-gridline" />
                      <text x="45" y={y + 4} textAnchor="end" className="chart-tick">{shortRupees(value)}</text>
                    </g>
                  );
                })}
                <polyline
                  className="ci-chart-invested-line"
                  points={calculation.yearTable.map((row, index) => {
                    const x = 56 + (index / Math.max(calculation.yearTable.length - 1, 1)) * 542;
                    const y = 188 - (row.totalInvested / chartMax) * 168;
                    return `${x},${y}`;
                  }).join(" ")}
                />
                <polyline
                  className="ci-chart-balance-line"
                  points={calculation.yearTable.map((row, index) => {
                    const x = 56 + (index / Math.max(calculation.yearTable.length - 1, 1)) * 542;
                    const y = 188 - (row.balance / chartMax) * 168;
                    return `${x},${y}`;
                  }).join(" ")}
                />
                <text x="56" y="210" className="chart-tick">Year {calculation.yearTable[0]?.year ?? 1}</text>
                <text x="598" y="210" textAnchor="end" className="chart-tick">
                  Year {calculation.yearTable[calculation.yearTable.length - 1]?.year ?? calculation.years}
                </text>
              </svg>
            </div>
          </section>

          <section className="ci-detail-card ci-table-card" aria-labelledby="table-heading">
            <div className="ci-detail-heading">
              <div>
                <h3 id="table-heading">Growth table</h3>
              </div>
              <span className="ci-table-count">{calculation.yearTable.length} rows</span>
            </div>
            <div className="ci-table-scroll" role="region" aria-label="Scrollable year-wise growth table" tabIndex={0}>
              <table className="ci-growth-table">
                <thead>
                  <tr>
                    <th>Year</th>
                    <th>Total invested</th>
                    <th>Interest earned</th>
                    <th>Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {calculation.yearTable.map((row) => (
                    <tr key={row.year}>
                      <td>{row.year}</td>
                      <td>{formatCompoundRupees(row.totalInvested)}</td>
                      <td>{formatCompoundRupees(row.interestEarned)}</td>
                      <td>{formatCompoundRupees(row.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {calculation && (
        <div className="ci-assumptions" role="note">
          <strong>Calculation assumptions</strong>
          <p>{calculation.formulaSummary}</p>
          <ul>
            {calculation.assumptions.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      )}

      <div className="calculator-privacy">
        <ShieldCheck size={16} /> Your figures stay in this browser and are never saved.
      </div>
    </section>
  );
}
