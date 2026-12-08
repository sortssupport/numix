"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { Check, ChevronDown, Copy, RotateCcw, ShieldCheck } from "lucide-react";
import { calculateEmi, formatIndianRupees } from "@/lib/emi-calculator";
import { markToolUsed } from "@/lib/recent-tools";

type TenureUnit = "months" | "years";

const defaultValues = {
  loanAmount: "2500000",
  annualRate: "8.5",
  tenure: "20",
  tenureUnit: "years" as TenureUnit,
  processingFee: "0",
};

const sliderBounds = {
  loanAmount: { min: 10000, max: 10_000_000, step: 10000 },
  annualRate: { min: 0, max: 20, step: 0.05 },
  tenureMonths: { min: 1, max: 360, step: 1 },
  processingFee: { min: 0, max: 200_000, step: 500 },
};

const shortRupees = (value: number) => `₹${new Intl.NumberFormat("en-IN", {
  notation: "compact",
  maximumFractionDigits: 1,
}).format(value)}`;

function RangeControl({
  label,
  value,
  min,
  max,
  step,
  onChange,
  formatValue = (number) => String(number),
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  formatValue?: (value: number) => string;
}) {
  const progress = ((value - min) / (max - min)) * 100;
  return (
    <div className="emi-range-group">
      <label className="emi-range-heading">
        <span>{label}</span>
        <span className="emi-range-readout">{formatValue(value)}</span>
      </label>
      <input
        className="emi-range"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ "--range-progress": `${progress}%` } as CSSProperties}
        aria-label={`${label} slider`}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <div className="emi-range-limits"><span>{formatValue(min)}</span><span>{formatValue(max)}</span></div>
    </div>
  );
}

export function EmiCalculator() {
  const [values, setValues] = useState(defaultValues);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const tenureMonths = Math.round(Number(values.tenure) * (values.tenureUnit === "years" ? 12 : 1));
  const amount = Number(values.loanAmount);
  const rate = Number(values.annualRate);
  const fee = Number(values.processingFee);
  const validInputs = [amount, rate, Number(values.tenure), fee].every(Number.isFinite)
    && amount > 0
    && amount <= sliderBounds.loanAmount.max
    && values.annualRate.trim() !== ""
    && rate >= 0
    && rate <= sliderBounds.annualRate.max
    && values.tenure.trim() !== ""
    && tenureMonths >= 1
    && tenureMonths <= sliderBounds.tenureMonths.max
    && fee >= 0
    && fee <= sliderBounds.processingFee.max;
  const calculation = useMemo(
    () => validInputs ? calculateEmi({ loanAmount: amount, annualRate: rate, tenureMonths, processingFee: fee }) : null,
    [amount, fee, rate, tenureMonths, validInputs],
  );
  const chartRows = useMemo(() => {
    if (!calculation) return [];
    const annualRows = calculation.schedule.filter((row) => row.month % 12 === 0 || row.month === tenureMonths);
    if (annualRows.length <= 12) return annualRows;
    const stride = Math.ceil(annualRows.length / 12);
    const sampled = annualRows.filter((_, index) => index % stride === 0);
    const last = annualRows[annualRows.length - 1];
    if (sampled[sampled.length - 1]?.month !== last.month) sampled.push(last);
    return sampled;
  }, [calculation, tenureMonths]);

  useEffect(() => {
    markToolUsed("emi-calculator");
  }, []);

  useEffect(() => {
    if (copyState === "idle") return;
    const timeout = window.setTimeout(() => setCopyState("idle"), 2200);
    return () => window.clearTimeout(timeout);
  }, [copyState]);

  const setField = (field: keyof typeof defaultValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setCopyState("idle");
  };

  const setTenureMonths = (months: number) => {
    const safeMonths = Math.min(sliderBounds.tenureMonths.max, Math.max(1, Math.round(months)));
    setValues((current) => ({
      ...current,
      tenure: current.tenureUnit === "years"
        ? String(Number((safeMonths / 12).toFixed(2)))
        : String(safeMonths),
    }));
    setCopyState("idle");
  };

  const changeTenureUnit = (unit: TenureUnit) => {
    const months = tenureMonths;
    setValues((current) => ({
      ...current,
      tenureUnit: unit,
      tenure: unit === "years"
        ? String(Number((months / 12).toFixed(2)))
        : String(months),
    }));
  };

  const reset = () => {
    setValues(defaultValues);
    setCopyState("idle");
  };

  const resultText = useMemo(() => {
    if (!calculation) return "";
    return [
      `Loan amount: ${formatIndianRupees(amount, 2)}`,
      `Monthly EMI: ${formatIndianRupees(calculation.monthlyEmi, 2)}`,
      `Total interest: ${formatIndianRupees(calculation.totalInterest, 2)}`,
      `Total repayment: ${formatIndianRupees(calculation.totalRepayment, 2)}`,
      `Processing fee: ${formatIndianRupees(fee, 2)}`,
      `Total outflow including fee: ${formatIndianRupees(calculation.totalOutflow, 2)}`,
      `Tenure: ${tenureMonths} months`,
    ].join("\n");
  }, [amount, calculation, fee, tenureMonths]);

  const copyResult = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(`EMI Calculator\n${resultText}`);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  const formatTenure = (months: number) => `${months} months`;

  return (
    <section className="calculator-panel emi-calculator-panel" aria-label="EMI calculator inputs">
      <div className="calculator-panel-heading">
        <div><h2>Adjust your loan</h2></div>
      </div>
      <div className="emi-input-layout">
        <div className="emi-controls">
          <div className="calculator-field">
            <label className="field-label" htmlFor="emi-loan-amount">Loan amount</label>
            <span className="field-control has-unit">
              <span className="emi-currency-symbol" aria-hidden="true">₹</span>
              <input id="emi-loan-amount" type="number" min={1} max={sliderBounds.loanAmount.max} step={10000} value={values.loanAmount} onChange={(event) => setField("loanAmount", event.target.value)} aria-label="Loan amount in rupees" />
              <span className="field-unit">INR</span>
            </span>
            <RangeControl label="Loan amount" value={amount || 0} min={sliderBounds.loanAmount.min} max={sliderBounds.loanAmount.max} step={sliderBounds.loanAmount.step} formatValue={shortRupees} onChange={(value) => setField("loanAmount", String(value))} />
          </div>
          <div className="calculator-field">
            <label className="field-label" htmlFor="emi-annual-rate">Annual interest rate</label>
            <span className="field-control has-unit">
              <input id="emi-annual-rate" type="number" min={0} max={sliderBounds.annualRate.max} step={0.01} value={values.annualRate} onChange={(event) => setField("annualRate", event.target.value)} aria-label="Annual interest rate" />
              <span className="field-unit">% p.a.</span>
            </span>
            <RangeControl label="Interest rate" value={rate || 0} min={sliderBounds.annualRate.min} max={sliderBounds.annualRate.max} step={sliderBounds.annualRate.step} formatValue={(value) => `${value}%`} onChange={(value) => setField("annualRate", String(value))} />
          </div>
          <div className="calculator-field">
            <label className="field-label" htmlFor="emi-tenure">Loan tenure</label>
            <div className="emi-tenure-input">
              <span className="field-control">
                <input id="emi-tenure" type="number" min={values.tenureUnit === "years" ? 1 / 12 : 1} max={values.tenureUnit === "years" ? 30 : 360} step={values.tenureUnit === "years" ? 0.25 : 1} value={values.tenure} onChange={(event) => setField("tenure", event.target.value)} aria-label="Loan tenure" />
              </span>
              <span className="emi-select-wrap">
                <select value={values.tenureUnit} aria-label="Tenure unit" onChange={(event) => changeTenureUnit(event.target.value as TenureUnit)}>
                  <option value="years">Years</option>
                  <option value="months">Months</option>
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </span>
            </div>
            <RangeControl label="Tenure" value={tenureMonths || 1} min={sliderBounds.tenureMonths.min} max={sliderBounds.tenureMonths.max} step={1} formatValue={formatTenure} onChange={setTenureMonths} />
          </div>
          <div className="calculator-field">
            <label className="field-label" htmlFor="emi-processing-fee">Processing fee <span className="optional-label">Optional</span></label>
            <span className="field-control has-unit">
              <span className="emi-currency-symbol" aria-hidden="true">₹</span>
              <input id="emi-processing-fee" type="number" min={0} max={sliderBounds.processingFee.max} step={500} value={values.processingFee} onChange={(event) => setField("processingFee", event.target.value)} aria-label="Processing fee in rupees" />
              <span className="field-unit">INR</span>
            </span>
            <RangeControl label="Processing fee" value={fee || 0} min={sliderBounds.processingFee.min} max={sliderBounds.processingFee.max} step={sliderBounds.processingFee.step} formatValue={shortRupees} onChange={(value) => setField("processingFee", String(value))} />
          </div>
        </div>

        <div className="emi-summary">
          <div className="emi-summary-top"><span className="emi-summary-icon"><Check size={17} /></span><span>Estimated monthly EMI</span></div>
          {calculation ? (
            <>
              <strong className="emi-main-amount">{formatIndianRupees(calculation.monthlyEmi, 2)}</strong>
              <span className="emi-summary-caption">for {tenureMonths} monthly installments</span>
              <div className="emi-summary-divider" />
              <dl className="emi-summary-list">
                <div><dt>Principal amount</dt><dd>{formatIndianRupees(amount, 2)}</dd></div>
                <div><dt>Total interest</dt><dd>{formatIndianRupees(calculation.totalInterest, 2)}</dd></div>
                <div><dt>Total repayment</dt><dd>{formatIndianRupees(calculation.totalRepayment, 2)}</dd></div>
                <div><dt>Processing fee</dt><dd>{formatIndianRupees(fee, 2)}</dd></div>
              </dl>
              <div className="emi-summary-total"><span>Total outflow incl. fee</span><strong>{formatIndianRupees(calculation.totalOutflow, 2)}</strong></div>
            </>
          ) : <p className="emi-invalid">Enter a positive loan amount, valid interest rate, tenure from 1 to 360 months, and a non-negative fee.</p>}
        </div>
      </div>

      <div className="calculator-actions emi-actions">
        <button type="button" className="reset-button" onClick={reset}><RotateCcw size={15} /> Reset to defaults</button>
        <button type="button" className="primary-button" disabled={!calculation} onClick={copyResult}><Copy size={15} /> {copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : "Copy summary"}</button>
      </div>
      {copyState === "error" && <p className="copy-error emi-copy-error" role="status">Clipboard access is unavailable. You can select and copy the summary manually.</p>}
      <div className="calculator-privacy"><ShieldCheck size={16} /> Your loan details stay in this browser and are never saved.</div>
      {calculation && (
        <div className="emi-details">
          <section className="emi-detail-card" aria-labelledby="breakdown-heading">
            <div className="emi-detail-heading"><div><h3 id="breakdown-heading">Principal vs. interest</h3></div></div>
            <div className="emi-breakdown">
              <div className="emi-donut-wrap">
                <svg className="emi-donut" viewBox="0 0 120 120" role="img" aria-label={`Repayment breakdown: principal ${formatIndianRupees(amount)}, interest ${formatIndianRupees(calculation.totalInterest)}`}>
                  <circle className="emi-donut-track" cx="60" cy="60" r="46" />
                  <circle
                    className="emi-donut-principal"
                    cx="60" cy="60" r="46"
                    strokeDasharray={`${(amount / (amount + calculation.totalInterest)) * 289.03} 289.03`}
                  />
                </svg>
                <div className="emi-donut-label"><strong>{amount + calculation.totalInterest === 0 ? 0 : Math.round(amount / (amount + calculation.totalInterest) * 100)}%</strong><span>principal</span></div>
              </div>
              <div className="emi-breakdown-legend">
                <div><span className="emi-legend-dot principal-dot" /><span>Principal</span><strong>{formatIndianRupees(amount, 2)}</strong></div>
                <div><span className="emi-legend-dot interest-dot" /><span>Total interest</span><strong>{formatIndianRupees(calculation.totalInterest, 2)}</strong></div>
                {fee > 0 && <div><span className="emi-legend-dot fee-dot" /><span>Processing fee</span><strong>{formatIndianRupees(fee, 2)}</strong></div>}
                <div className="emi-legend-total"><span>Total repayment</span><strong>{formatIndianRupees(calculation.totalRepayment, 2)}</strong></div>
              </div>
            </div>
            <div className="emi-stacked-bar" aria-label={`Principal is ${Math.round(amount / (amount + calculation.totalInterest) * 100)} percent of repayment`}>
              <span className="principal-bar" style={{ width: `${amount / (amount + calculation.totalInterest) * 100}%` }} />
              <span className="interest-bar" />
            </div>
          </section>

          <section className="emi-detail-card" aria-labelledby="chart-heading">
            <div className="emi-detail-heading"><div><h3 id="chart-heading">Loan repayment chart</h3></div></div>
            <div className="emi-chart-legend"><span><i className="chart-principal-dot" />Remaining principal</span><span><i className="chart-interest-dot" />Interest per EMI</span></div>
            <div className="emi-chart-scroll">
              <svg className="emi-chart" viewBox="0 0 620 230" role="img" aria-label="Chart showing remaining loan principal decreasing over time and monthly interest decreasing">
                <line x1="52" y1="20" x2="52" y2="188" className="chart-axis" />
                <line x1="52" y1="188" x2="603" y2="188" className="chart-axis" />
                {[0, 1, 2, 3].map((index) => {
                  const y = 20 + index * 56;
                  const balance = amount * (1 - index / 3);
                  return <g key={index}><line x1="52" y1={y} x2="603" y2={y} className="chart-gridline" /><text x="45" y={y + 4} textAnchor="end" className="chart-tick">{shortRupees(balance)}</text></g>;
                })}
                <polyline
                  className="chart-balance-line"
                  points={`56,20 ${chartRows.map((row) => {
                    const x = 56 + (row.month / tenureMonths) * 542;
                    const y = 20 + (1 - row.closingBalance / amount) * 168;
                    return `${x},${y}`;
                  }).join(" ")}`}
                />
                <polyline
                  className="chart-interest-line"
                  points={`56,188 ${chartRows.map((row) => {
                    const x = 56 + (row.month / tenureMonths) * 542;
                    const maxInterest = Math.max(calculation.schedule[0]?.interest ?? 1, 1);
                    const y = 188 - row.interest / maxInterest * 108;
                    return `${x},${y}`;
                  }).join(" ")}`}
                />
                <text x="56" y="210" className="chart-tick">Month 0</text>
                <text x="598" y="210" textAnchor="end" className="chart-tick">Month {tenureMonths}</text>
              </svg>
            </div>
          </section>

          <section className="emi-detail-card emi-schedule-card" aria-labelledby="schedule-heading">
            <div className="emi-detail-heading">
              <div><h3 id="schedule-heading">Amortization schedule</h3></div>
              <span className="emi-schedule-count">{calculation.schedule.length} installments</span>
            </div>
            <div className="emi-schedule-scroll" role="region" aria-label="Scrollable monthly amortization schedule" tabIndex={0}>
              <table className="emi-schedule-table">
                <thead><tr><th>Month</th><th>Opening balance</th><th>EMI</th><th>Principal</th><th>Interest</th><th>Closing balance</th></tr></thead>
                <tbody>
                  {calculation.schedule.map((row) => (
                    <tr key={row.month}>
                      <td>{row.month}</td>
                      <td>{formatIndianRupees(row.openingBalance, 2)}</td>
                      <td>{formatIndianRupees(row.emi, 2)}</td>
                      <td>{formatIndianRupees(row.principal, 2)}</td>
                      <td>{formatIndianRupees(row.interest, 2)}</td>
                      <td>{formatIndianRupees(row.closingBalance, 2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="emi-schedule-note">Amounts are rounded to the nearest paise. The final installment is adjusted for rounding so the closing balance reaches ₹0. A processing fee is shown separately and is not included in the monthly EMI.</p>
          </section>
        </div>
      )}
    </section>
  );
}
