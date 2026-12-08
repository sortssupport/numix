"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Copy, Plus, RotateCcw, ShieldCheck, Trash2 } from "lucide-react";
import {
  calculateElectricityBill,
  formatBillRupees,
  type ConsumptionSource,
  type TariffMode,
} from "@/lib/electricity-bill-calculator";
import { markToolUsed } from "@/lib/recent-tools";

type SlabFields = { maxUnits: string; rate: string; unlimited: boolean };

const defaults = {
  consumptionSource: "meter" as ConsumptionSource,
  previousReading: "1200",
  currentReading: "1450",
  manualUnits: "250",
  tariffMode: "custom" as TariffMode,
  unitRate: "6.5",
  slabs: [
    { maxUnits: "100", rate: "4", unlimited: false },
    { maxUnits: "100", rate: "6", unlimited: false },
    { maxUnits: "", rate: "8", unlimited: true },
  ] as SlabFields[],
  fixedCharges: "100",
  meterCharges: "20",
  additionalCharges: "0",
  taxAmount: "0",
  taxPercent: "5",
  subsidy: "0",
};

function toNumber(value: string) {
  return value.trim() === "" ? Number.NaN : Number(value);
}

export function ElectricityBillCalculator() {
  const [consumptionSource, setConsumptionSource] = useState<ConsumptionSource>(defaults.consumptionSource);
  const [previousReading, setPreviousReading] = useState(defaults.previousReading);
  const [currentReading, setCurrentReading] = useState(defaults.currentReading);
  const [manualUnits, setManualUnits] = useState(defaults.manualUnits);
  const [tariffMode, setTariffMode] = useState<TariffMode>(defaults.tariffMode);
  const [unitRate, setUnitRate] = useState(defaults.unitRate);
  const [slabs, setSlabs] = useState<SlabFields[]>(defaults.slabs.map((slab) => ({ ...slab })));
  const [fixedCharges, setFixedCharges] = useState(defaults.fixedCharges);
  const [meterCharges, setMeterCharges] = useState(defaults.meterCharges);
  const [additionalCharges, setAdditionalCharges] = useState(defaults.additionalCharges);
  const [taxAmount, setTaxAmount] = useState(defaults.taxAmount);
  const [taxPercent, setTaxPercent] = useState(defaults.taxPercent);
  const [subsidy, setSubsidy] = useState(defaults.subsidy);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const previousNumber = toNumber(previousReading);
  const currentNumber = toNumber(currentReading);
  const manualNumber = toNumber(manualUnits);
  const rateNumber = toNumber(unitRate);
  const fixedNumber = toNumber(fixedCharges);
  const meterNumber = toNumber(meterCharges);
  const additionalNumber = toNumber(additionalCharges);
  const taxAmountNumber = toNumber(taxAmount);
  const taxPercentNumber = toNumber(taxPercent);
  const subsidyNumber = toNumber(subsidy);

  const calculation = useMemo(() => {
    if (![fixedNumber, meterNumber, additionalNumber, taxAmountNumber, taxPercentNumber, subsidyNumber].every(Number.isFinite)) {
      return null;
    }

    const parsedSlabs = slabs.map((slab) => ({
      maxUnits: slab.unlimited ? null : toNumber(slab.maxUnits),
      rate: toNumber(slab.rate),
    }));

    return calculateElectricityBill({
      consumptionSource,
      previousReading: consumptionSource === "meter" ? previousNumber : null,
      currentReading: consumptionSource === "meter" ? currentNumber : null,
      manualUnits: consumptionSource === "manual" ? manualNumber : null,
      tariffMode,
      unitRate: tariffMode === "custom" ? rateNumber : null,
      slabs: tariffMode === "slab" ? parsedSlabs : [],
      fixedCharges: fixedNumber,
      meterCharges: meterNumber,
      additionalCharges: additionalNumber,
      taxAmount: taxAmountNumber,
      taxPercent: taxPercentNumber,
      subsidy: subsidyNumber,
    });
  }, [
    additionalNumber,
    consumptionSource,
    currentNumber,
    fixedNumber,
    manualNumber,
    meterNumber,
    previousNumber,
    rateNumber,
    slabs,
    subsidyNumber,
    tariffMode,
    taxAmountNumber,
    taxPercentNumber,
  ]);

  useEffect(() => {
    markToolUsed("electricity-bill-calculator");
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
    setConsumptionSource(defaults.consumptionSource);
    setPreviousReading(defaults.previousReading);
    setCurrentReading(defaults.currentReading);
    setManualUnits(defaults.manualUnits);
    setTariffMode(defaults.tariffMode);
    setUnitRate(defaults.unitRate);
    setSlabs(defaults.slabs.map((slab) => ({ ...slab })));
    setFixedCharges(defaults.fixedCharges);
    setMeterCharges(defaults.meterCharges);
    setAdditionalCharges(defaults.additionalCharges);
    setTaxAmount(defaults.taxAmount);
    setTaxPercent(defaults.taxPercent);
    setSubsidy(defaults.subsidy);
    setCopyState("idle");
  };

  const updateSlab = (index: number, patch: Partial<SlabFields>) => {
    setSlabs((current) => current.map((slab, slabIndex) => (
      slabIndex === index ? { ...slab, ...patch } : slab
    )));
    setCopyState("idle");
  };

  const resultText = useMemo(() => {
    if (!calculation) return "";
    return [
      `Consumed units: ${calculation.consumedUnits} kWh`,
      `Tariff mode: ${calculation.tariffMode}`,
      `Energy charges: ${formatBillRupees(calculation.energyCharges)}`,
      `Fixed charges: ${formatBillRupees(calculation.fixedCharges)}`,
      `Meter charges: ${formatBillRupees(calculation.meterCharges)}`,
      `Additional charges: ${formatBillRupees(calculation.additionalCharges)}`,
      `Taxes: ${formatBillRupees(calculation.totalTax)}`,
      `Subsidy / discount: ${formatBillRupees(calculation.subsidyApplied)}`,
      `Estimated bill: ${formatBillRupees(calculation.estimatedBill)}`,
      ...calculation.breakdown.map((row) => `${row.label}: ${formatBillRupees(row.amount)}`),
    ].join("\n");
  }, [calculation]);

  const copyResult = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(`Electricity Bill Calculator\n${resultText}`);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  const invalidHint = (() => {
    if (consumptionSource === "meter") {
      if (![previousNumber, currentNumber].every(Number.isFinite)) return "Enter previous and current meter readings.";
      if (previousNumber < 0 || currentNumber < 0) return "Meter readings cannot be negative.";
      if (currentNumber < previousNumber) return "Current reading must be greater than or equal to the previous reading.";
    } else if (!Number.isFinite(manualNumber) || manualNumber < 0) {
      return "Enter a non-negative consumption in kWh.";
    }
    if (tariffMode === "custom" && (!Number.isFinite(rateNumber) || rateNumber < 0)) {
      return "Enter a non-negative rate per unit.";
    }
    if (tariffMode === "slab") {
      return "Check slab widths and rates. Non-final slabs need a positive kWh width; the last slab may be unlimited. Minutes-style leftover units require an open final slab.";
    }
    return "Enter non-negative values for charges, tax and subsidy.";
  })();

  return (
    <section className="calculator-panel power-calculator-panel" aria-label="Electricity bill calculator">
      <div className="calculator-panel-heading">
        <div>
          <h2>Enter usage and charges</h2>
        </div>
      </div>

      <div className="power-disclaimer-banner" role="note">
        Estimates use the rates and charges you enter. This tool does not apply official state electricity tariffs unless you configure verified rates yourself.
      </div>

      <div className="power-layout">
        <div className="power-form">
          <div className="power-toggle" role="group" aria-label="Consumption source">
            <button type="button" className={consumptionSource === "meter" ? "active" : ""} aria-pressed={consumptionSource === "meter"} onClick={() => { setConsumptionSource("meter"); setCopyState("idle"); }}>Meter readings</button>
            <button type="button" className={consumptionSource === "manual" ? "active" : ""} aria-pressed={consumptionSource === "manual"} onClick={() => { setConsumptionSource("manual"); setCopyState("idle"); }}>Enter kWh</button>
          </div>

          {consumptionSource === "meter" ? (
            <div className="power-fields-grid">
              <label className="calculator-field">
                <span className="field-label">Previous meter reading</span>
                <span className="field-control has-unit">
                  <input type="number" inputMode="decimal" min="0" step="0.001" value={previousReading} onChange={(event) => touch(setPreviousReading)(event.target.value)} aria-label="Previous meter reading" />
                  <span className="field-unit">kWh</span>
                </span>
              </label>
              <label className="calculator-field">
                <span className="field-label">Current meter reading</span>
                <span className="field-control has-unit">
                  <input type="number" inputMode="decimal" min="0" step="0.001" value={currentReading} onChange={(event) => touch(setCurrentReading)(event.target.value)} aria-label="Current meter reading" />
                  <span className="field-unit">kWh</span>
                </span>
              </label>
            </div>
          ) : (
            <label className="calculator-field">
              <span className="field-label">Electricity consumption</span>
              <span className="field-control has-unit">
                <input type="number" inputMode="decimal" min="0" step="0.001" value={manualUnits} onChange={(event) => touch(setManualUnits)(event.target.value)} aria-label="Electricity consumption in kWh" />
                <span className="field-unit">kWh</span>
              </span>
            </label>
          )}

          <div className="power-toggle" role="group" aria-label="Tariff mode">
            <button type="button" className={tariffMode === "custom" ? "active" : ""} aria-pressed={tariffMode === "custom"} onClick={() => { setTariffMode("custom"); setCopyState("idle"); }}>Custom tariff</button>
            <button type="button" className={tariffMode === "slab" ? "active" : ""} aria-pressed={tariffMode === "slab"} onClick={() => { setTariffMode("slab"); setCopyState("idle"); }}>Slab tariff</button>
          </div>
          <p className="power-mode-note">
            {tariffMode === "custom"
              ? "Custom mode multiplies all consumed units by one rate per kWh."
              : "Slab mode uses your own consumption bands and rates in order. This is not a preloaded utility tariff."}
          </p>

          {tariffMode === "custom" ? (
            <label className="calculator-field">
              <span className="field-label">Electricity rate per unit</span>
              <span className="field-control has-unit">
                <span className="power-currency" aria-hidden="true">₹</span>
                <input type="number" inputMode="decimal" min="0" step="0.01" value={unitRate} onChange={(event) => touch(setUnitRate)(event.target.value)} aria-label="Electricity rate per unit" />
                <span className="field-unit">/ kWh</span>
              </span>
            </label>
          ) : (
            <div className="power-slab-list">
              {slabs.map((slab, index) => (
                <div className="power-slab-row" key={`slab-${index}`}>
                  <div className="power-slab-row-head">
                    <span className="field-label">Slab {index + 1}</span>
                    {slabs.length > 1 && (
                      <button
                        type="button"
                        className="power-row-remove"
                        aria-label={`Remove slab ${index + 1}`}
                        onClick={() => {
                          setSlabs((current) => current.filter((_, slabIndex) => slabIndex !== index));
                          setCopyState("idle");
                        }}
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    )}
                  </div>
                  <div className="power-fields-grid">
                    <label className="calculator-field">
                      <span className="field-label">Units in slab</span>
                      <span className="field-control has-unit">
                        <input
                          type="number"
                          inputMode="decimal"
                          min="0.001"
                          step="0.001"
                          disabled={slab.unlimited}
                          value={slab.unlimited ? "" : slab.maxUnits}
                          placeholder={slab.unlimited ? "Remaining" : "e.g. 100"}
                          onChange={(event) => updateSlab(index, { maxUnits: event.target.value, unlimited: false })}
                          aria-label={`Slab ${index + 1} units`}
                        />
                        <span className="field-unit">kWh</span>
                      </span>
                    </label>
                    <label className="calculator-field">
                      <span className="field-label">Rate</span>
                      <span className="field-control has-unit">
                        <span className="power-currency" aria-hidden="true">₹</span>
                        <input
                          type="number"
                          inputMode="decimal"
                          min="0"
                          step="0.01"
                          value={slab.rate}
                          onChange={(event) => updateSlab(index, { rate: event.target.value })}
                          aria-label={`Slab ${index + 1} rate`}
                        />
                        <span className="field-unit">/ kWh</span>
                      </span>
                    </label>
                  </div>
                  {index === slabs.length - 1 && (
                    <label className="power-option-toggle">
                      <input
                        type="checkbox"
                        checked={slab.unlimited}
                        onChange={(event) => updateSlab(index, {
                          unlimited: event.target.checked,
                          maxUnits: event.target.checked ? "" : (slab.maxUnits || "100"),
                        })}
                      />
                      <span>Unlimited remaining units in this final slab</span>
                    </label>
                  )}
                </div>
              ))}
              <button
                type="button"
                className="power-add-row"
                onClick={() => {
                  setSlabs((current) => [
                    ...current.map((slab) => ({ ...slab, unlimited: false, maxUnits: slab.maxUnits || "100" })),
                    { maxUnits: "", rate: "0", unlimited: true },
                  ]);
                  setCopyState("idle");
                }}
              >
                <Plus size={15} /> Add slab
              </button>
            </div>
          )}

          <div className="power-fields-grid">
            <label className="calculator-field">
              <span className="field-label">Fixed charges</span>
              <span className="field-control has-unit">
                <span className="power-currency" aria-hidden="true">₹</span>
                <input type="number" inputMode="decimal" min="0" step="0.01" value={fixedCharges} onChange={(event) => touch(setFixedCharges)(event.target.value)} aria-label="Fixed charges" />
                <span className="field-unit">INR</span>
              </span>
            </label>
            <label className="calculator-field">
              <span className="field-label">Meter charges</span>
              <span className="field-control has-unit">
                <span className="power-currency" aria-hidden="true">₹</span>
                <input type="number" inputMode="decimal" min="0" step="0.01" value={meterCharges} onChange={(event) => touch(setMeterCharges)(event.target.value)} aria-label="Meter charges" />
                <span className="field-unit">INR</span>
              </span>
            </label>
            <label className="calculator-field">
              <span className="field-label">Additional charges</span>
              <span className="field-control has-unit">
                <span className="power-currency" aria-hidden="true">₹</span>
                <input type="number" inputMode="decimal" min="0" step="0.01" value={additionalCharges} onChange={(event) => touch(setAdditionalCharges)(event.target.value)} aria-label="Additional charges" />
                <span className="field-unit">INR</span>
              </span>
            </label>
            <label className="calculator-field">
              <span className="field-label">Tax amount</span>
              <span className="field-control has-unit">
                <span className="power-currency" aria-hidden="true">₹</span>
                <input type="number" inputMode="decimal" min="0" step="0.01" value={taxAmount} onChange={(event) => touch(setTaxAmount)(event.target.value)} aria-label="Tax amount" />
                <span className="field-unit">INR</span>
              </span>
            </label>
            <label className="calculator-field">
              <span className="field-label">Tax percent</span>
              <span className="field-control has-unit">
                <input type="number" inputMode="decimal" min="0" step="0.01" value={taxPercent} onChange={(event) => touch(setTaxPercent)(event.target.value)} aria-label="Tax percent" />
                <span className="field-unit">%</span>
              </span>
            </label>
            <label className="calculator-field">
              <span className="field-label">Subsidy or discount</span>
              <span className="field-control has-unit">
                <span className="power-currency" aria-hidden="true">₹</span>
                <input type="number" inputMode="decimal" min="0" step="0.01" value={subsidy} onChange={(event) => touch(setSubsidy)(event.target.value)} aria-label="Subsidy or discount" />
                <span className="field-unit">INR</span>
              </span>
            </label>
          </div>
        </div>

        <div className="power-summary">
          <div className="power-summary-top">
            <span className="power-summary-icon"><Check size={17} /></span>
            <span>Estimated bill</span>
          </div>
          {calculation ? (
            <>
              <strong className="power-main-amount">{formatBillRupees(calculation.estimatedBill)}</strong>
              <span className="power-summary-caption">{calculation.consumedUnits} kWh consumed</span>
              <div className="power-summary-divider" />
              <dl className="power-summary-list">
                <div><dt>Consumed units</dt><dd>{calculation.consumedUnits} kWh</dd></div>
                <div><dt>Energy charges</dt><dd>{formatBillRupees(calculation.energyCharges)}</dd></div>
                <div><dt>Fixed charges</dt><dd>{formatBillRupees(calculation.fixedCharges)}</dd></div>
                <div><dt>Taxes</dt><dd>{formatBillRupees(calculation.totalTax)}</dd></div>
                <div><dt>Subsidy applied</dt><dd>−{formatBillRupees(calculation.subsidyApplied)}</dd></div>
              </dl>
            </>
          ) : (
            <p className="power-invalid">{invalidHint}</p>
          )}
        </div>
      </div>

      <div className="calculator-actions power-actions">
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
        <div className="power-details">
          <section className="power-detail-card" aria-labelledby="power-breakdown-heading">
            <div className="power-detail-heading">
              <div>
                <h3 id="power-breakdown-heading">Bill components</h3>
              </div>
            </div>
            <div className="power-breakdown-table-wrap" role="region" aria-label="Bill charge breakdown" tabIndex={0}>
              <table className="power-breakdown-table">
                <thead>
                  <tr>
                    <th>Component</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {calculation.breakdown.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <strong>{row.label}</strong>
                        {row.note && <span className="power-row-note">{row.note}</span>}
                      </td>
                      <td className={row.amount < 0 ? "is-credit" : ""}>{formatBillRupees(row.amount)}</td>
                    </tr>
                  ))}
                  <tr className="power-total-row">
                    <td><strong>Estimated total</strong></td>
                    <td><strong>{formatBillRupees(calculation.estimatedBill)}</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {calculation.slabRows.length > 0 && (
            <section className="power-detail-card" aria-labelledby="power-energy-heading">
              <div className="power-detail-heading">
                <div>
                  <h3 id="power-energy-heading">
                    {calculation.tariffMode === "slab" ? "Slab allocation" : "Unit charge"}
                  </h3>
                </div>
              </div>
              <div className="power-breakdown-table-wrap" role="region" aria-label="Energy charge details" tabIndex={0}>
                <table className="power-breakdown-table">
                  <thead>
                    <tr>
                      <th>Band</th>
                      <th>Units</th>
                      <th>Rate</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {calculation.slabRows.map((row) => (
                      <tr key={`${row.index}-${row.label}`}>
                        <td>{row.label}</td>
                        <td>{row.units} kWh</td>
                        <td>{formatBillRupees(row.rate)}</td>
                        <td>{formatBillRupees(row.amount)}</td>
                      </tr>
                    ))}
                    <tr className="power-total-row">
                      <td colSpan={3}><strong>Energy charges</strong></td>
                      <td><strong>{formatBillRupees(calculation.energyCharges)}</strong></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      )}

      {calculation && (
        <div className="power-assumptions" role="note">
          <strong>Estimate notes</strong>
          <ul>
            {calculation.notes.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <p className="power-disclaimer-text">{calculation.disclaimer}</p>
        </div>
      )}

      <div className="calculator-privacy">
        <ShieldCheck size={16} /> Your readings and rates stay in this browser and are never saved.
      </div>
    </section>
  );
}
