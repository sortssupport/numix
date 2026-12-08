"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Copy, RotateCcw, ShieldCheck } from "lucide-react";
import {
  calculateIncomeTax,
  describeSlab,
  formatIncomeTaxRupees,
  type TaxRegime,
} from "@/lib/income-tax-calculator";
import {
  getDefaultIncomeTaxYearId,
  getIncomeTaxYear,
  incomeTaxYears,
} from "@/lib/income-tax-rules";
import { markToolUsed } from "@/lib/recent-tools";

const defaults = {
  financialYearId: getDefaultIncomeTaxYearId(),
  regime: "new" as TaxRegime,
  salaryIncome: "1200000",
  otherIncome: "0",
  eligibleDeductions: "0",
};

function MoneyField({
  label,
  value,
  onChange,
  placeholder,
  optional = false,
  hint,
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  optional?: boolean;
  hint?: string;
  disabled?: boolean;
}) {
  return (
    <label className={`calculator-field${disabled ? " is-disabled" : ""}`}>
      <span className="field-label">
        {label}
        {optional && <span className="optional-label">Optional</span>}
      </span>
      <span className="field-control has-unit">
        <span className="tax-currency" aria-hidden="true">₹</span>
        <input
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-label={label}
        />
        <span className="field-unit">INR / yr</span>
      </span>
      {hint && <span className="tax-field-hint">{hint}</span>}
    </label>
  );
}

export function IncomeTaxCalculator() {
  const [financialYearId, setFinancialYearId] = useState(defaults.financialYearId);
  const [regime, setRegime] = useState<TaxRegime>(defaults.regime);
  const [salaryIncome, setSalaryIncome] = useState(defaults.salaryIncome);
  const [otherIncome, setOtherIncome] = useState(defaults.otherIncome);
  const [eligibleDeductions, setEligibleDeductions] = useState(defaults.eligibleDeductions);
  const [standardDeduction, setStandardDeduction] = useState("75000");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const year = getIncomeTaxYear(financialYearId) ?? incomeTaxYears[0];
  const regimeRules = year.regimes[regime];
  const maxStandardDeduction = regimeRules.standardDeductionMax;

  // The standard-deduction cap differs by year and regime, so prefill the new cap
  // when the user switches either one (but not on unrelated re-renders).
  const selectRules = (nextYearId: string, nextRegime: TaxRegime) => {
    if (nextYearId === financialYearId && nextRegime === regime) return;
    setFinancialYearId(nextYearId);
    setRegime(nextRegime);
    const nextYear = getIncomeTaxYear(nextYearId) ?? incomeTaxYears[0];
    setStandardDeduction(String(nextYear.regimes[nextRegime].standardDeductionMax));
    setCopyState("idle");
  };

  const salaryNumber = Number(salaryIncome);
  const otherNumber = Number(otherIncome);
  const deductionsNumber = Number(eligibleDeductions);
  const standardNumber = Number(standardDeduction);

  const calculation = useMemo(() => {
    if (![salaryNumber, otherNumber, deductionsNumber, standardNumber].every(Number.isFinite)) {
      return null;
    }
    return calculateIncomeTax({
      financialYearId,
      regime,
      salaryIncome: salaryNumber,
      otherIncome: otherNumber,
      eligibleDeductions: deductionsNumber,
      standardDeduction: standardNumber,
    });
  }, [deductionsNumber, financialYearId, otherNumber, regime, salaryNumber, standardNumber]);

  useEffect(() => {
    markToolUsed("income-tax-calculator");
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
    setFinancialYearId(defaults.financialYearId);
    setRegime(defaults.regime);
    setSalaryIncome(defaults.salaryIncome);
    setOtherIncome(defaults.otherIncome);
    setEligibleDeductions(defaults.eligibleDeductions);
    setStandardDeduction(String(
      getIncomeTaxYear(defaults.financialYearId)?.regimes[defaults.regime].standardDeductionMax ?? 75_000,
    ));
    setCopyState("idle");
  };

  const resultText = useMemo(() => {
    if (!calculation) return "";
    return [
      `Tax rules: ${calculation.ruleLabel}`,
      `Regime: ${calculation.regime === "new" ? "New" : "Old"}`,
      `Annual income: ${formatIncomeTaxRupees(calculation.annualIncome)}`,
      `Taxable income: ${formatIncomeTaxRupees(calculation.taxableIncome)}`,
      `Tax before rebate: ${formatIncomeTaxRupees(calculation.taxBeforeRebate)}`,
      `Rebate u/s 87A: ${formatIncomeTaxRupees(calculation.rebate)}`,
      `Surcharge (${calculation.surchargeRatePercent}%): ${formatIncomeTaxRupees(calculation.surcharge)}`,
      `Health & education cess (${calculation.cessPercent}%): ${formatIncomeTaxRupees(calculation.cess)}`,
      `Final estimated tax: ${formatIncomeTaxRupees(calculation.finalTax)}`,
      `Monthly equivalent: ${formatIncomeTaxRupees(calculation.monthlyTax)}`,
      "Disclaimer: Estimate only. Verify against the Finance Act / Income Tax Department for your facts.",
    ].join("\n");
  }, [calculation]);

  const copyResult = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(`Income Tax Calculator\n${resultText}`);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  return (
    <section className="calculator-panel tax-calculator-panel" aria-label="Income tax calculator">
      <div className="calculator-panel-heading">
        <div>
          <h2>Select verified rules and enter income</h2>
        </div>
      </div>

      <div className="tax-year-banner" role="status">
        <div>
          <strong>{year.label}</strong>
          <p>Only officially verified financial years are selectable. Assessment year updates automatically with the financial year.</p>
        </div>
        <div className="tax-year-meta">
          <span>Financial year</span>
          <strong>FY {year.financialYear}</strong>
          <span>Assessment year</span>
          <strong>AY {year.assessmentYear}</strong>
        </div>
      </div>

      <div className="tax-layout">
        <div className="tax-form">
          <div className="tax-section">
            <div className="tax-section-heading">
              <h3>Supported financial years</h3>
            </div>
            <label className="calculator-field">
              <span className="field-label">Financial year</span>
              <span className="field-control">
                <select
                  value={financialYearId}
                  aria-label="Financial year"
                  onChange={(event) => selectRules(event.target.value, regime)}
                >
                  {incomeTaxYears.map((item) => (
                    <option key={item.id} value={item.id}>{item.label}</option>
                  ))}
                </select>
              </span>
            </label>
            <label className="calculator-field">
              <span className="field-label">Assessment year</span>
              <span className="field-control">
                <input type="text" value={`AY ${year.assessmentYear}`} readOnly aria-label="Assessment year" />
              </span>
              <span className="tax-field-hint">Derived from the selected financial year. Not editable.</span>
            </label>
          </div>

          <div className="tax-section">
            <div className="tax-section-heading">
              <h3>New or old tax regime</h3>
            </div>
            <div className="tax-regime-toggle" role="group" aria-label="Tax regime">
              <button
                type="button"
                className={regime === "new" ? "active" : ""}
                aria-pressed={regime === "new"}
                onClick={() => selectRules(financialYearId, "new")}
              >
                New regime
              </button>
              <button
                type="button"
                className={regime === "old" ? "active" : ""}
                aria-pressed={regime === "old"}
                onClick={() => selectRules(financialYearId, "old")}
              >
                Old regime
              </button>
            </div>
            <p className="tax-note">
              {regime === "new"
                ? "New regime is the default under section 115BAC. Most Chapter VI-A deductions are not applied here."
                : "Old regime uses the below-60 individual slabs in this calculator. Age-based higher exemptions are not auto-applied."}
            </p>
          </div>

          <div className="tax-section">
            <div className="tax-section-heading">
              <h3>Annual income details</h3>
            </div>
            <div className="tax-fields-grid">
              <MoneyField
                label="Salary income"
                value={salaryIncome}
                onChange={touch(setSalaryIncome)}
                placeholder="e.g. 1200000"
                hint="Used to cap standard deduction."
              />
              <MoneyField
                label="Other income"
                value={otherIncome}
                onChange={touch(setOtherIncome)}
                placeholder="e.g. 0"
                optional
              />
            </div>
            <div className="tax-annual-income">
              <span>Annual income</span>
              <strong>
                {Number.isFinite(salaryNumber + otherNumber)
                  ? formatIncomeTaxRupees(salaryNumber + otherNumber)
                  : "—"}
              </strong>
            </div>
          </div>

          <div className="tax-section">
            <div className="tax-section-heading">
              <h3>Standard deduction and other claims</h3>
            </div>
            <div className="tax-fields-grid">
              <MoneyField
                label="Standard deduction"
                value={standardDeduction}
                onChange={touch(setStandardDeduction)}
                placeholder={String(maxStandardDeduction)}
                hint={`Official maximum for this regime and year: ${formatIncomeTaxRupees(maxStandardDeduction, 0)}. Applied only against salary income.`}
              />
              <MoneyField
                label="Eligible deductions"
                value={eligibleDeductions}
                onChange={touch(setEligibleDeductions)}
                placeholder="e.g. 150000"
                optional
                disabled={!regimeRules.allowsChapterViaDeductions}
                hint={regimeRules.allowsChapterViaDeductions
                  ? "Enter the total of deductions you are eligible to claim (for example 80C / 80D). Limits are not validated section-wise."
                  : "Not applied under the new regime in this calculator."}
              />
            </div>
          </div>
        </div>

        <div className="tax-summary">
          <div className="tax-summary-top">
            <span className="tax-summary-icon"><Check size={17} /></span>
            <span>Final estimated income tax</span>
          </div>
          {calculation ? (
            <>
              <strong className="tax-main-amount">{formatIncomeTaxRupees(calculation.finalTax)}</strong>
              <span className="tax-summary-caption">
                Monthly equivalent {formatIncomeTaxRupees(calculation.monthlyTax)}
              </span>
              <div className="tax-summary-divider" />
              <dl className="tax-summary-list">
                <div><dt>Taxable income</dt><dd>{formatIncomeTaxRupees(calculation.taxableIncome)}</dd></div>
                <div><dt>Tax before rebate</dt><dd>{formatIncomeTaxRupees(calculation.taxBeforeRebate)}</dd></div>
                <div><dt>Rebate u/s 87A</dt><dd>−{formatIncomeTaxRupees(calculation.rebate)}</dd></div>
                <div><dt>Surcharge</dt><dd>{formatIncomeTaxRupees(calculation.surcharge)}</dd></div>
                <div><dt>Cess ({calculation.cessPercent}%)</dt><dd>{formatIncomeTaxRupees(calculation.cess)}</dd></div>
              </dl>
            </>
          ) : (
            <p className="tax-invalid">Enter valid non-negative income figures to estimate tax.</p>
          )}
        </div>
      </div>

      <div className="calculator-actions tax-actions">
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
        <div className="tax-details">
          <section className="tax-detail-card" aria-labelledby="slab-heading">
            <div className="tax-detail-heading">
              <div>
                <h3 id="slab-heading">Applicable tax slabs</h3>
              </div>
              <span className="tax-rule-pill">{calculation.ruleLabel}</span>
            </div>
            <div className="tax-slab-table-wrap">
              <table className="tax-slab-table">
                <thead>
                  <tr>
                    <th>Income band</th>
                    <th>Rate</th>
                    <th>Taxable in band</th>
                    <th>Tax</th>
                  </tr>
                </thead>
                <tbody>
                  {calculation.slabBreakdown.map((row) => (
                    <tr key={`${row.from}-${row.to}-${row.ratePercent}`}>
                      <td>{describeSlab(row)}</td>
                      <td>{row.ratePercent}%</td>
                      <td>{formatIncomeTaxRupees(row.taxableInSlab)}</td>
                      <td>{formatIncomeTaxRupees(row.taxInSlab)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="tax-detail-card" aria-labelledby="compute-heading">
            <div className="tax-detail-heading">
              <div>
                <h3 id="compute-heading">Tax computation</h3>
              </div>
            </div>
            <dl className="tax-breakdown-list">
              <div><dt>Annual income</dt><dd>{formatIncomeTaxRupees(calculation.annualIncome)}</dd></div>
              <div><dt>Standard deduction applied</dt><dd>−{formatIncomeTaxRupees(calculation.standardDeductionApplied)}</dd></div>
              <div><dt>Eligible deductions applied</dt><dd>−{formatIncomeTaxRupees(calculation.eligibleDeductionsApplied)}</dd></div>
              <div><dt>Taxable income</dt><dd>{formatIncomeTaxRupees(calculation.taxableIncome)}</dd></div>
              <div><dt>Tax before rebate</dt><dd>{formatIncomeTaxRupees(calculation.taxBeforeRebate)}</dd></div>
              <div><dt>Eligible rebate u/s 87A</dt><dd>−{formatIncomeTaxRupees(calculation.rebate)}</dd></div>
              <div><dt>Tax after rebate</dt><dd>{formatIncomeTaxRupees(calculation.taxAfterRebate)}</dd></div>
              <div><dt>Surcharge{calculation.surchargeRatePercent > 0 ? ` (${calculation.surchargeRatePercent}%)` : ""}</dt><dd>{formatIncomeTaxRupees(calculation.surcharge)}</dd></div>
              <div><dt>Health and education cess</dt><dd>{formatIncomeTaxRupees(calculation.cess)}</dd></div>
              <div className="tax-breakdown-total"><dt>Final estimated income tax</dt><dd>{formatIncomeTaxRupees(calculation.finalTax)}</dd></div>
              <div><dt>Monthly equivalent tax</dt><dd>{formatIncomeTaxRupees(calculation.monthlyTax)}</dd></div>
            </dl>
          </section>
        </div>
      )}

      <div className="tax-disclaimer" role="note">
        <strong>Estimate only — tax-rule year {year.label}.</strong>
        <p>
          Results use the verified configuration for the selected financial year. They are not a tax return,
          do not replace professional advice, and may differ once special-rate income, exemptions, TDS or
          return-specific adjustments are considered.
        </p>
        <ul className="tax-source-list">
          {year.sources.map((source) => <li key={source}>{source}</li>)}
        </ul>
      </div>

      <div className="calculator-privacy">
        <ShieldCheck size={16} /> Your income figures stay in this browser and are never saved.
      </div>
    </section>
  );
}
