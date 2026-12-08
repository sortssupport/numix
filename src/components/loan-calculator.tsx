"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, Copy, Download, RotateCcw, ShieldCheck } from "lucide-react";
import {
  LOAN_FREQUENCY_OPTIONS,
  buildLoanCsv,
  calculateLoan,
  formatLoanDate,
  formatLoanRupees,
  todayIsoDate,
  type LoanRepaymentFrequency,
} from "@/lib/loan-calculator";
import { markToolUsed } from "@/lib/recent-tools";

type TenureUnit = "years" | "months";

const defaults = {
  principal: "1000000",
  annualRate: "9",
  tenure: "5",
  tenureUnit: "years" as TenureUnit,
  frequency: "monthly" as LoanRepaymentFrequency,
  useExtra: false,
  additionalMonthly: "5000",
  startDate: todayIsoDate(),
};

const shortRupees = (value: number) => `₹${new Intl.NumberFormat("en-IN", {
  notation: "compact",
  maximumFractionDigits: 1,
}).format(value)}`;

function monthsPerPeriod(frequency: LoanRepaymentFrequency) {
  return LOAN_FREQUENCY_OPTIONS.find((item) => item.id === frequency)?.monthsPerPeriod ?? 1;
}

function alignTenureMonths(months: number, frequency: LoanRepaymentFrequency) {
  const step = monthsPerPeriod(frequency);
  const safe = Math.max(step, Math.round(months));
  return Math.ceil(safe / step) * step;
}

export function LoanCalculator() {
  const [principal, setPrincipal] = useState(defaults.principal);
  const [annualRate, setAnnualRate] = useState(defaults.annualRate);
  const [tenure, setTenure] = useState(defaults.tenure);
  const [tenureUnit, setTenureUnit] = useState<TenureUnit>(defaults.tenureUnit);
  const [frequency, setFrequency] = useState<LoanRepaymentFrequency>(defaults.frequency);
  const [useExtra, setUseExtra] = useState(defaults.useExtra);
  const [additionalMonthly, setAdditionalMonthly] = useState(defaults.additionalMonthly);
  const [startDate, setStartDate] = useState(defaults.startDate);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const principalNumber = Number(principal);
  const rateNumber = Number(annualRate);
  const tenureNumber = Number(tenure);
  const rawMonths = tenureUnit === "years"
    ? Math.round(tenureNumber * 12)
    : Math.round(tenureNumber);
  const tenureMonths = Number.isFinite(rawMonths)
    ? alignTenureMonths(rawMonths, frequency)
    : NaN;
  const extraNumber = useExtra
    ? (additionalMonthly.trim() === "" ? Number.NaN : Number(additionalMonthly))
    : null;

  const calculation = useMemo(() => {
    if (![principalNumber, rateNumber, tenureMonths].every(Number.isFinite)) return null;
    if (extraNumber !== null && Number.isNaN(extraNumber)) return null;
    return calculateLoan({
      principal: principalNumber,
      annualRate: rateNumber,
      tenureMonths,
      frequency,
      additionalMonthly: extraNumber,
      startDate,
    });
  }, [extraNumber, frequency, principalNumber, rateNumber, startDate, tenureMonths]);

  useEffect(() => {
    markToolUsed("loan-calculator");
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

  const changeTenureUnit = (unit: TenureUnit) => {
    if (!Number.isFinite(tenureMonths)) {
      setTenureUnit(unit);
      return;
    }
    setTenureUnit(unit);
    setTenure(unit === "years"
      ? String(Number((tenureMonths / 12).toFixed(2)))
      : String(tenureMonths));
    setCopyState("idle");
  };

  const changeFrequency = (next: LoanRepaymentFrequency) => {
    setFrequency(next);
    if (Number.isFinite(tenureMonths)) {
      const aligned = alignTenureMonths(tenureMonths, next);
      setTenure(tenureUnit === "years"
        ? String(Number((aligned / 12).toFixed(2)))
        : String(aligned));
    }
    setCopyState("idle");
  };

  const reset = () => {
    setPrincipal(defaults.principal);
    setAnnualRate(defaults.annualRate);
    setTenure(defaults.tenure);
    setTenureUnit(defaults.tenureUnit);
    setFrequency(defaults.frequency);
    setUseExtra(defaults.useExtra);
    setAdditionalMonthly(defaults.additionalMonthly);
    setStartDate(todayIsoDate());
    setCopyState("idle");
  };

  const resultText = useMemo(() => {
    if (!calculation) return "";
    return [
      `Principal: ${formatLoanRupees(calculation.principal)}`,
      `Annual rate: ${calculation.annualRate}%`,
      `Tenure: ${calculation.tenureMonths} months`,
      `Frequency: ${calculation.frequency}`,
      `Periodic repayment: ${formatLoanRupees(calculation.periodicPayment)}`,
      calculation.hasExtraPayments
        ? `Additional per period: ${formatLoanRupees(calculation.additionalPerPeriod)}`
        : "Additional monthly repayment: none",
      `Total interest: ${formatLoanRupees(calculation.totalInterest)}`,
      `Total repayment: ${formatLoanRupees(calculation.totalRepayment)}`,
      `Payoff date: ${formatLoanDate(calculation.payoffDate)}`,
      `Installments: ${calculation.actualPeriods}`,
    ].join("\n");
  }, [calculation]);

  const copyResult = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(`Loan Calculator\n${resultText}`);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  const downloadCsv = () => {
    if (!calculation) return;
    const csv = buildLoanCsv(calculation);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `loan-amortization-${calculation.payoffDate}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const chartMax = calculation
    ? Math.max(...calculation.schedule.map((row) => row.openingBalance), calculation.principal, 1)
    : 1;
  const chartRows = useMemo(() => {
    if (!calculation) return [];
    const rows = calculation.schedule;
    if (rows.length <= 24) return rows;
    const stride = Math.ceil(rows.length / 24);
    const sampled = rows.filter((_, index) => index % stride === 0);
    const last = rows[rows.length - 1];
    if (sampled[sampled.length - 1]?.period !== last.period) sampled.push(last);
    return sampled;
  }, [calculation]);

  const repaymentShare = calculation && calculation.totalRepayment > 0
    ? calculation.principal / calculation.totalRepayment
    : 1;

  const frequencyLabel = LOAN_FREQUENCY_OPTIONS.find((item) => item.id === frequency)?.label ?? frequency;
  const invalidHint = (() => {
    if (!Number.isFinite(principalNumber) || principalNumber <= 0) {
      return "Enter a positive loan principal.";
    }
    if (!Number.isFinite(rateNumber) || rateNumber < 0) {
      return "Enter a non-negative annual interest rate.";
    }
    if (!Number.isFinite(tenureMonths) || tenureMonths < monthsPerPeriod(frequency)) {
      return `Enter a loan duration of at least one ${frequencyLabel.toLowerCase()} repayment period.`;
    }
    if (useExtra && (extraNumber === null || Number.isNaN(extraNumber) || extraNumber < 0)) {
      return "Enter a non-negative additional monthly repayment, or turn the option off.";
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
      return "Choose a valid loan start date.";
    }
    return "Check principal, rate, duration and repayment frequency.";
  })();

  return (
    <section className="calculator-panel loan-calculator-panel" aria-label="Loan calculator">
      <div className="calculator-panel-heading">
        <div>
          <h2>Enter loan details</h2>
        </div>
      </div>

      <div className="loan-layout">
        <div className="loan-form">
          <label className="calculator-field">
            <span className="field-label">Loan principal</span>
            <span className="field-control has-unit">
              <span className="loan-currency" aria-hidden="true">₹</span>
              <input
                type="number"
                inputMode="decimal"
                min="1"
                step="1000"
                value={principal}
                onChange={(event) => touch(setPrincipal)(event.target.value)}
                placeholder="e.g. 1000000"
                aria-label="Loan principal"
              />
              <span className="field-unit">INR</span>
            </span>
          </label>

          <div className="loan-fields-grid">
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
                  placeholder="e.g. 9"
                  aria-label="Annual interest rate"
                />
                <span className="field-unit">% p.a.</span>
              </span>
            </label>
            <div className="calculator-field">
              <span className="field-label">Loan duration</span>
              <div className="loan-tenure-row">
                <span className="field-control">
                  <input
                    type="number"
                    inputMode="decimal"
                    min={tenureUnit === "years" ? 0.25 : 1}
                    step={tenureUnit === "years" ? 0.25 : 1}
                    value={tenure}
                    onChange={(event) => touch(setTenure)(event.target.value)}
                    placeholder={tenureUnit === "years" ? "e.g. 5" : "e.g. 60"}
                    aria-label="Loan duration"
                  />
                </span>
                <span className="loan-select-wrap">
                  <select
                    value={tenureUnit}
                    aria-label="Duration unit"
                    onChange={(event) => changeTenureUnit(event.target.value as TenureUnit)}
                  >
                    <option value="years">Years</option>
                    <option value="months">Months</option>
                  </select>
                  <ChevronDown size={14} aria-hidden="true" />
                </span>
              </div>
            </div>
          </div>

          <label className="calculator-field" htmlFor="loan-frequency">
            <span className="field-label">Repayment frequency</span>
            <span className="loan-select-wrap">
              <select
                id="loan-frequency"
                value={frequency}
                aria-label="Repayment frequency"
                onChange={(event) => changeFrequency(event.target.value as LoanRepaymentFrequency)}
              >
                {LOAN_FREQUENCY_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>{option.label}</option>
                ))}
              </select>
              <ChevronDown size={14} aria-hidden="true" />
            </span>
          </label>

          <label className="calculator-field">
            <span className="field-label">Loan start date</span>
            <span className="field-control">
              <input
                type="date"
                value={startDate}
                onChange={(event) => touch(setStartDate)(event.target.value)}
                aria-label="Loan start date"
              />
            </span>
          </label>

          <div className="loan-optional-block">
            <label className="loan-optional-toggle">
              <input
                type="checkbox"
                checked={useExtra}
                onChange={(event) => {
                  setUseExtra(event.target.checked);
                  setCopyState("idle");
                }}
              />
              <span>Additional monthly repayment <span className="optional-label">Optional</span></span>
            </label>
            {useExtra && (
              <label className="calculator-field">
                <span className="field-label">Extra amount each month</span>
                <span className="field-control has-unit">
                  <span className="loan-currency" aria-hidden="true">₹</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="100"
                    value={additionalMonthly}
                    onChange={(event) => touch(setAdditionalMonthly)(event.target.value)}
                    placeholder="e.g. 5000"
                    aria-label="Additional monthly repayment"
                  />
                  <span className="field-unit">INR</span>
                </span>
              </label>
            )}
            {useExtra && frequency !== "monthly" && (
              <p className="loan-optional-note">
                Extra monthly amounts are bundled into each {frequencyLabel.toLowerCase()} installment
                ({monthsPerPeriod(frequency)} × monthly extra).
              </p>
            )}
          </div>
        </div>

        <div className="loan-summary">
          <div className="loan-summary-top">
            <span className="loan-summary-icon"><Check size={17} /></span>
            <span>Periodic repayment</span>
          </div>
          {calculation ? (
            <>
              <strong className="loan-main-amount">{formatLoanRupees(calculation.periodicPayment)}</strong>
              <span className="loan-summary-caption">
                {frequencyLabel} installment
                {calculation.hasExtraPayments
                  ? ` + ${formatLoanRupees(calculation.additionalPerPeriod)} extra per period`
                  : ""}
              </span>
              <div className="loan-summary-divider" />
              <dl className="loan-summary-list">
                <div><dt>Total interest</dt><dd>{formatLoanRupees(calculation.totalInterest)}</dd></div>
                <div><dt>Total repayment</dt><dd>{formatLoanRupees(calculation.totalRepayment)}</dd></div>
                <div><dt>Payoff date</dt><dd>{formatLoanDate(calculation.payoffDate)}</dd></div>
                <div>
                  <dt>Installments</dt>
                  <dd>
                    {calculation.actualPeriods}
                    {calculation.paidOffEarly ? ` (early vs ${calculation.scheduledPeriods})` : ""}
                  </dd>
                </div>
              </dl>
            </>
          ) : (
            <p className="loan-invalid">{invalidHint}</p>
          )}
        </div>
      </div>

      <div className="calculator-actions loan-actions">
        <button type="button" className="reset-button" onClick={reset}>
          <RotateCcw size={15} /> Reset
        </button>
        <div className="loan-action-group">
          <button type="button" className="reset-button" disabled={!calculation} onClick={downloadCsv}>
            <Download size={15} /> Download CSV
          </button>
          <button type="button" className="primary-button" disabled={!calculation} onClick={copyResult}>
            <Copy size={15} /> {copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : "Copy summary"}
          </button>
        </div>
      </div>
      {copyState === "error" && (
        <p className="copy-error" role="status">
          Clipboard access is unavailable. You can select and copy the summary manually.
        </p>
      )}

      {calculation && (
        <div className="loan-details">
          <section className="loan-detail-card" aria-labelledby="loan-mix-heading">
            <div className="loan-detail-heading">
              <div>
                <h3 id="loan-mix-heading">Principal versus interest</h3>
              </div>
            </div>
            <div className="loan-breakdown">
              <div className="loan-donut-wrap">
                <svg
                  className="loan-donut"
                  viewBox="0 0 120 120"
                  role="img"
                  aria-label={`Repayment mix: principal ${formatLoanRupees(calculation.principal)}, interest ${formatLoanRupees(calculation.totalInterest)}`}
                >
                  <circle className="loan-donut-track" cx="60" cy="60" r="46" />
                  <circle
                    className="loan-donut-principal"
                    cx="60"
                    cy="60"
                    r="46"
                    strokeDasharray={`${repaymentShare * 289.03} 289.03`}
                  />
                </svg>
                <div className="loan-donut-label">
                  <strong>{Math.round(repaymentShare * 100)}%</strong>
                  <span>principal</span>
                </div>
              </div>
              <div className="loan-breakdown-legend">
                <div><span className="loan-legend-dot principal-dot" /><span>Principal</span><strong>{formatLoanRupees(calculation.principal)}</strong></div>
                <div><span className="loan-legend-dot interest-dot" /><span>Total interest</span><strong>{formatLoanRupees(calculation.totalInterest)}</strong></div>
                {calculation.hasExtraPayments && (
                  <div><span className="loan-legend-dot extra-dot" /><span>Extra principal</span><strong>{formatLoanRupees(calculation.totalExtra)}</strong></div>
                )}
                <div className="loan-legend-total"><span>Total repayment</span><strong>{formatLoanRupees(calculation.totalRepayment)}</strong></div>
              </div>
            </div>
            <div className="loan-stacked-bar" aria-hidden="true">
              <span className="principal-bar" style={{ width: `${repaymentShare * 100}%` }} />
              <span className="interest-bar" />
            </div>
          </section>

          <section className="loan-detail-card" aria-labelledby="loan-chart-heading">
            <div className="loan-detail-heading">
              <div>
                <h3 id="loan-chart-heading">Outstanding balance schedule</h3>
              </div>
            </div>
            <div className="loan-chart-legend">
              <span><i className="loan-chart-balance-dot" />Closing balance</span>
              <span><i className="loan-chart-interest-dot" />Interest per installment</span>
            </div>
            <div className="loan-chart-scroll">
              <svg className="loan-chart" viewBox="0 0 620 230" role="img" aria-label="Outstanding loan balance over time">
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
                  className="loan-chart-balance-line"
                  points={`56,20 ${chartRows.map((row) => {
                    const x = 56 + (row.period / Math.max(calculation.actualPeriods, 1)) * 542;
                    const y = 20 + (1 - row.closingBalance / chartMax) * 168;
                    return `${x},${y}`;
                  }).join(" ")}`}
                />
                <polyline
                  className="loan-chart-interest-line"
                  points={chartRows.map((row) => {
                    const x = 56 + (row.period / Math.max(calculation.actualPeriods, 1)) * 542;
                    const maxInterest = Math.max(calculation.schedule[0]?.interest ?? 1, 1);
                    const y = 188 - (row.interest / maxInterest) * 108;
                    return `${x},${y}`;
                  }).join(" ")}
                />
                <text x="56" y="210" className="chart-tick">Start</text>
                <text x="598" y="210" textAnchor="end" className="chart-tick">
                  Period {calculation.actualPeriods}
                </text>
              </svg>
            </div>
          </section>

          <section className="loan-detail-card loan-table-card" aria-labelledby="loan-table-heading">
            <div className="loan-detail-heading">
              <div>
                <h3 id="loan-table-heading">Amortization table</h3>
              </div>
              <span className="loan-table-count">{calculation.schedule.length} rows</span>
            </div>
            <div className="loan-table-scroll" role="region" aria-label="Scrollable amortization table" tabIndex={0}>
              <table className="loan-amortization-table">
                <thead>
                  <tr>
                    <th>Period</th>
                    <th>Payment date</th>
                    <th>Opening</th>
                    <th>Payment</th>
                    <th>Principal</th>
                    <th>Interest</th>
                    {calculation.hasExtraPayments && <th>Extra</th>}
                    <th>Closing</th>
                  </tr>
                </thead>
                <tbody>
                  {calculation.schedule.map((row) => (
                    <tr key={row.period}>
                      <td>{row.period}</td>
                      <td>{formatLoanDate(row.paymentDate)}</td>
                      <td>{formatLoanRupees(row.openingBalance)}</td>
                      <td>{formatLoanRupees(row.payment)}</td>
                      <td>{formatLoanRupees(row.principal)}</td>
                      <td>{formatLoanRupees(row.interest)}</td>
                      {calculation.hasExtraPayments && <td>{formatLoanRupees(row.extra)}</td>}
                      <td>{formatLoanRupees(row.closingBalance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {calculation && (
        <div className="loan-assumptions" role="note">
          <strong>Calculation assumptions</strong>
          <ul>
            {calculation.assumptions.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      )}

      <div className="calculator-privacy">
        <ShieldCheck size={16} /> Your loan details stay in this browser and are never saved. CSV downloads are created locally.
      </div>
    </section>
  );
}
