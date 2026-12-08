"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Copy, RotateCcw, ShieldCheck } from "lucide-react";
import {
  calculateSalary,
  formatSalaryRupees,
  type SalaryMode,
} from "@/lib/salary-calculator";
import { markToolUsed } from "@/lib/recent-tools";

const defaults = {
  mode: "simplified" as SalaryMode,
  annualCtc: "1200000",
  basic: "40000",
  hra: "16000",
  specialAllowance: "18000",
  otherAllowances: "6000",
  variablePay: "",
  useVariable: false,
  employeePf: "1800",
  employerPf: "1800",
  otherEmployerContributions: "0",
  professionalTax: "200",
  otherDeductions: "0",
  estimatedMonthlyTax: "",
  useTax: false,
};

function parseOptional(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : Number.NaN;
}

function MoneyField({
  label,
  value,
  onChange,
  placeholder,
  optional = false,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  optional?: boolean;
  hint?: string;
}) {
  return (
    <label className="calculator-field">
      <span className="field-label">
        {label}
        {optional && <span className="optional-label">Optional</span>}
      </span>
      <span className="field-control has-unit">
        <span className="salary-currency" aria-hidden="true">₹</span>
        <input
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-label={label}
        />
        <span className="field-unit">INR / mo</span>
      </span>
      {hint && <span className="salary-field-hint">{hint}</span>}
    </label>
  );
}

export function SalaryCalculator() {
  const [mode, setMode] = useState<SalaryMode>(defaults.mode);
  const [annualCtc, setAnnualCtc] = useState(defaults.annualCtc);
  const [basic, setBasic] = useState(defaults.basic);
  const [hra, setHra] = useState(defaults.hra);
  const [specialAllowance, setSpecialAllowance] = useState(defaults.specialAllowance);
  const [otherAllowances, setOtherAllowances] = useState(defaults.otherAllowances);
  const [variablePay, setVariablePay] = useState(defaults.variablePay);
  const [useVariable, setUseVariable] = useState(defaults.useVariable);
  const [employeePf, setEmployeePf] = useState(defaults.employeePf);
  const [employerPf, setEmployerPf] = useState(defaults.employerPf);
  const [otherEmployerContributions, setOtherEmployerContributions] = useState(defaults.otherEmployerContributions);
  const [professionalTax, setProfessionalTax] = useState(defaults.professionalTax);
  const [otherDeductions, setOtherDeductions] = useState(defaults.otherDeductions);
  const [estimatedMonthlyTax, setEstimatedMonthlyTax] = useState(defaults.estimatedMonthlyTax);
  const [useTax, setUseTax] = useState(defaults.useTax);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const touch = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    setCopyState("idle");
  };

  const variableParsed = useVariable ? parseOptional(variablePay) : null;
  const taxParsed = useTax ? parseOptional(estimatedMonthlyTax) : null;

  const calculation = useMemo(() => {
    const annualCtcNumber = Number(annualCtc);
    const values = {
      mode,
      annualCtc: annualCtcNumber,
      basic: Number(basic),
      hra: Number(hra),
      specialAllowance: Number(specialAllowance),
      otherAllowances: Number(otherAllowances),
      variablePay: variableParsed,
      employeePf: Number(employeePf),
      employerPf: Number(employerPf),
      otherEmployerContributions: Number(otherEmployerContributions),
      professionalTax: Number(professionalTax),
      otherDeductions: Number(otherDeductions),
      estimatedMonthlyTax: taxParsed,
    };

    if (variableParsed !== null && Number.isNaN(variableParsed)) return null;
    if (taxParsed !== null && Number.isNaN(taxParsed)) return null;

    if (mode === "simplified") {
      if (annualCtc.trim() === "" || !Number.isFinite(annualCtcNumber)) return null;
    } else {
      if ([basic, hra, specialAllowance, otherAllowances].some((item) => item.trim() === "")) return null;
    }

    if ([employeePf, employerPf, otherEmployerContributions, professionalTax, otherDeductions].some((item) => item.trim() === "")) {
      return null;
    }

    return calculateSalary(values);
  }, [
    annualCtc,
    basic,
    employeePf,
    employerPf,
    hra,
    mode,
    otherAllowances,
    otherDeductions,
    otherEmployerContributions,
    professionalTax,
    specialAllowance,
    taxParsed,
    variableParsed,
  ]);

  useEffect(() => {
    markToolUsed("salary-calculator");
  }, []);

  useEffect(() => {
    if (copyState === "idle") return;
    const timeout = window.setTimeout(() => setCopyState("idle"), 2200);
    return () => window.clearTimeout(timeout);
  }, [copyState]);

  const reset = () => {
    setMode(defaults.mode);
    setAnnualCtc(defaults.annualCtc);
    setBasic(defaults.basic);
    setHra(defaults.hra);
    setSpecialAllowance(defaults.specialAllowance);
    setOtherAllowances(defaults.otherAllowances);
    setVariablePay(defaults.variablePay);
    setUseVariable(defaults.useVariable);
    setEmployeePf(defaults.employeePf);
    setEmployerPf(defaults.employerPf);
    setOtherEmployerContributions(defaults.otherEmployerContributions);
    setProfessionalTax(defaults.professionalTax);
    setOtherDeductions(defaults.otherDeductions);
    setEstimatedMonthlyTax(defaults.estimatedMonthlyTax);
    setUseTax(defaults.useTax);
    setCopyState("idle");
  };

  const resultText = useMemo(() => {
    if (!calculation) return "";
    return [
      `Mode: ${mode === "simplified" ? "Simplified CTC" : "Detailed components"}`,
      `Monthly gross: ${formatSalaryRupees(calculation.monthlyGross)}`,
      `Annual gross: ${formatSalaryRupees(calculation.annualGross)}`,
      `Monthly deductions: ${formatSalaryRupees(calculation.monthlyEmployeeDeductions)}`,
      `Estimated monthly take-home: ${formatSalaryRupees(calculation.monthlyTakeHome)}`,
      `Annual take-home: ${formatSalaryRupees(calculation.annualTakeHome)}`,
      `Annual CTC: ${formatSalaryRupees(calculation.annualCtc)}`,
      `Monthly employer contributions: ${formatSalaryRupees(calculation.monthlyEmployerContributions)}`,
      calculation.hasEstimatedTax
        ? "Note: Estimated income tax is optional and does not apply exemptions automatically."
        : "Note: No income tax estimate was entered.",
    ].join("\n");
  }, [calculation, mode]);

  const copyResult = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(`Salary Calculator\n${resultText}`);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  return (
    <section className="calculator-panel salary-calculator-panel" aria-label="Salary calculator">
      <div className="calculator-panel-heading">
        <div>
          <h2>Choose how you want to enter pay</h2>
        </div>
      </div>

      <div className="salary-mode-toggle" role="group" aria-label="Salary calculator mode">
        <button
          type="button"
          className={mode === "simplified" ? "active" : ""}
          aria-pressed={mode === "simplified"}
          onClick={() => {
            setMode("simplified");
            setCopyState("idle");
          }}
        >
          Simplified CTC
        </button>
        <button
          type="button"
          className={mode === "detailed" ? "active" : ""}
          aria-pressed={mode === "detailed"}
          onClick={() => {
            setMode("detailed");
            setCopyState("idle");
          }}
        >
          Detailed components
        </button>
      </div>

      <div className="salary-layout">
        <div className="salary-form">
          {mode === "simplified" ? (
            <div className="salary-section">
              <div className="salary-section-heading">
                <h3>Annual cost to company</h3>
              </div>
              <label className="calculator-field">
                <span className="field-label">Annual CTC</span>
                <span className="field-control has-unit">
                  <span className="salary-currency" aria-hidden="true">₹</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    value={annualCtc}
                    onChange={(event) => touch(setAnnualCtc)(event.target.value)}
                    placeholder="e.g. 1200000"
                    aria-label="Annual CTC"
                  />
                  <span className="field-unit">INR / yr</span>
                </span>
              </label>
              <p className="salary-note">
                Gross pay is estimated as annual CTC minus employer contribution components you enter below.
              </p>
            </div>
          ) : (
            <div className="salary-section">
              <div className="salary-section-heading">
                <h3>Monthly salary components</h3>
              </div>
              <div className="salary-fields-grid">
                <MoneyField label="Basic salary" value={basic} onChange={touch(setBasic)} placeholder="e.g. 40000" />
                <MoneyField label="HRA" value={hra} onChange={touch(setHra)} placeholder="e.g. 16000" />
                <MoneyField label="Special allowance" value={specialAllowance} onChange={touch(setSpecialAllowance)} placeholder="e.g. 18000" />
                <MoneyField label="Other allowances" value={otherAllowances} onChange={touch(setOtherAllowances)} placeholder="e.g. 6000" />
              </div>
            </div>
          )}

          <div className="salary-section salary-employer-section">
            <div className="salary-section-heading">
              <h3>Not deducted from take-home</h3>
            </div>
            <div className="salary-fields-grid">
              <MoneyField
                label="Employer PF contribution"
                value={employerPf}
                onChange={touch(setEmployerPf)}
                placeholder="e.g. 1800"
                hint="Part of CTC. This is an employer cost, not an employee deduction."
              />
              <MoneyField
                label="Other employer contributions"
                value={otherEmployerContributions}
                onChange={touch(setOtherEmployerContributions)}
                placeholder="e.g. 0"
                optional
                hint="Gratuity provisioning, insurance, etc., if you want them in the CTC view."
              />
            </div>
          </div>

          <div className="salary-section salary-deduction-section">
            <div className="salary-section-heading">
              <h3>Subtracted from gross pay</h3>
            </div>
            <div className="salary-fields-grid">
              <MoneyField label="Employee PF contribution" value={employeePf} onChange={touch(setEmployeePf)} placeholder="e.g. 1800" />
              <MoneyField label="Professional tax" value={professionalTax} onChange={touch(setProfessionalTax)} placeholder="e.g. 200" />
              <MoneyField label="Other deductions" value={otherDeductions} onChange={touch(setOtherDeductions)} placeholder="e.g. 0" optional />
            </div>
          </div>

          <div className="salary-optional-block">
            <label className="salary-optional-toggle">
              <input
                type="checkbox"
                checked={useVariable}
                onChange={(event) => {
                  setUseVariable(event.target.checked);
                  setCopyState("idle");
                }}
              />
              <span>Variable pay <span className="optional-label">Optional</span></span>
            </label>
            {useVariable && (
              <MoneyField
                label={mode === "detailed" ? "Monthly variable pay" : "Variable pay shown in CTC (monthly equivalent)"}
                value={variablePay}
                onChange={touch(setVariablePay)}
                placeholder="e.g. 10000"
                hint={mode === "detailed"
                  ? "Added to monthly gross in detailed mode."
                  : "Shown for reference. In simplified CTC mode it is assumed to already sit inside CTC, so it is not added again."}
              />
            )}
          </div>

          <div className="salary-optional-block">
            <label className="salary-optional-toggle">
              <input
                type="checkbox"
                checked={useTax}
                onChange={(event) => {
                  setUseTax(event.target.checked);
                  setCopyState("idle");
                }}
              />
              <span>Estimated income tax <span className="optional-label">Optional</span></span>
            </label>
            {useTax && (
              <MoneyField
                label="Estimated monthly income tax"
                value={estimatedMonthlyTax}
                onChange={touch(setEstimatedMonthlyTax)}
                placeholder="e.g. 5000"
                hint="Enter your own estimate. This tool does not apply exemptions, rebates or regime rules automatically."
              />
            )}
            <p className="salary-note">
              Actual take-home depends on your payroll structure, PF wage ceiling, state professional tax slabs and tax regime. Treat this as an estimate only.
            </p>
          </div>
        </div>

        <div className="salary-summary">
          <div className="salary-summary-top">
            <span className="salary-summary-icon"><Check size={17} /></span>
            <span>Estimated monthly take-home</span>
          </div>
          {calculation ? (
            <>
              <strong className="salary-main-amount">{formatSalaryRupees(calculation.monthlyTakeHome)}</strong>
              <span className="salary-summary-caption">
                Annual take-home {formatSalaryRupees(calculation.annualTakeHome)}
              </span>
              <div className="salary-summary-divider" />
              <dl className="salary-summary-list">
                <div><dt>Monthly gross</dt><dd>{formatSalaryRupees(calculation.monthlyGross)}</dd></div>
                <div><dt>Annual gross</dt><dd>{formatSalaryRupees(calculation.annualGross)}</dd></div>
                <div><dt>Monthly deductions</dt><dd>−{formatSalaryRupees(calculation.monthlyEmployeeDeductions)}</dd></div>
                <div><dt>Annual CTC</dt><dd>{formatSalaryRupees(calculation.annualCtc)}</dd></div>
              </dl>
            </>
          ) : (
            <p className="salary-invalid">Enter valid non-negative salary figures to see the estimate.</p>
          )}
        </div>
      </div>

      <div className="calculator-actions salary-actions">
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
        <div className="salary-details">
          <section className="salary-detail-card" aria-labelledby="gross-heading">
            <div className="salary-detail-heading">
              <div>
                <h3 id="gross-heading">Earnings breakdown</h3>
              </div>
            </div>
            <dl className="salary-breakdown-list">
              {calculation.grossBreakdown.map((row) => (
                <div key={row.label}>
                  <dt>{row.label}</dt>
                  <dd>
                    <span>{formatSalaryRupees(row.monthly)} / mo</span>
                    <strong>{formatSalaryRupees(row.annual)} / yr</strong>
                  </dd>
                </div>
              ))}
              <div className="salary-breakdown-total">
                <dt>Total gross</dt>
                <dd>
                  <span>{formatSalaryRupees(calculation.monthlyGross)} / mo</span>
                  <strong>{formatSalaryRupees(calculation.annualGross)} / yr</strong>
                </dd>
              </div>
            </dl>
          </section>

          <section className="salary-detail-card salary-deduction-card" aria-labelledby="deduction-heading">
            <div className="salary-detail-heading">
              <div>
                <h3 id="deduction-heading">Taken from gross</h3>
              </div>
            </div>
            <dl className="salary-breakdown-list">
              {calculation.employeeDeductionBreakdown.map((row) => (
                <div key={row.label}>
                  <dt>{row.label}</dt>
                  <dd>
                    <span>{formatSalaryRupees(row.monthly)} / mo</span>
                    <strong>{formatSalaryRupees(row.annual)} / yr</strong>
                  </dd>
                </div>
              ))}
              <div className="salary-breakdown-total">
                <dt>Total deductions</dt>
                <dd>
                  <span>{formatSalaryRupees(calculation.monthlyEmployeeDeductions)} / mo</span>
                  <strong>{formatSalaryRupees(calculation.annualEmployeeDeductions)} / yr</strong>
                </dd>
              </div>
            </dl>
          </section>

          <section className="salary-detail-card salary-employer-card" aria-labelledby="employer-heading">
            <div className="salary-detail-heading">
              <div>
                <h3 id="employer-heading">Employer contribution breakdown</h3>
              </div>
            </div>
            <dl className="salary-breakdown-list">
              {calculation.employerBreakdown.map((row) => (
                <div key={row.label}>
                  <dt>{row.label}</dt>
                  <dd>
                    <span>{formatSalaryRupees(row.monthly)} / mo</span>
                    <strong>{formatSalaryRupees(row.annual)} / yr</strong>
                  </dd>
                </div>
              ))}
              <div className="salary-breakdown-total">
                <dt>Total employer contributions</dt>
                <dd>
                  <span>{formatSalaryRupees(calculation.monthlyEmployerContributions)} / mo</span>
                  <strong>{formatSalaryRupees(calculation.annualEmployerContributions)} / yr</strong>
                </dd>
              </div>
              <div className="salary-breakdown-total salary-ctc-total">
                <dt>Annual CTC</dt>
                <dd>
                  <strong>{formatSalaryRupees(calculation.annualCtc)}</strong>
                </dd>
              </div>
            </dl>
            <p className="salary-card-note">
              Employer contributions increase CTC but are not subtracted from the employee&apos;s monthly take-home.
            </p>
          </section>
        </div>
      )}

      <div className="salary-disclaimer" role="note">
        <strong>Estimate only — tax is optional.</strong>
        <p>
          This calculator does not assume HRA exemption, standard deduction, regime selection or other tax benefits.
          Enter an income-tax estimate only if you already know a monthly figure. Actual take-home depends on payroll design and applicable rules.
        </p>
      </div>

      <div className="calculator-privacy">
        <ShieldCheck size={16} /> Your salary figures stay in this browser and are never saved.
      </div>
    </section>
  );
}
