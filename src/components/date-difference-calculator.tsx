"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Copy, RotateCcw, ShieldCheck } from "lucide-react";
import {
  calculateDateDifference,
  calculateDateShift,
  formatDisplayDate,
  todayIsoDate,
  type DateCalcMode,
} from "@/lib/date-difference-calculator";
import { markToolUsed } from "@/lib/recent-tools";

function addDaysToIso(iso: string, days: number) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const defaults = {
  mode: "difference" as DateCalcMode,
  startDate: todayIsoDate(),
  endDate: addDaysToIso(todayIsoDate(), 30),
  includeEndDate: false,
  businessDaysEnabled: true,
  baseDate: todayIsoDate(),
  years: "0",
  months: "1",
  days: "0",
};

export function DateDifferenceCalculator() {
  const [mode, setMode] = useState<DateCalcMode>(defaults.mode);
  const [startDate, setStartDate] = useState(defaults.startDate);
  const [endDate, setEndDate] = useState(defaults.endDate);
  const [includeEndDate, setIncludeEndDate] = useState(defaults.includeEndDate);
  const [businessDaysEnabled, setBusinessDaysEnabled] = useState(defaults.businessDaysEnabled);
  const [baseDate, setBaseDate] = useState(defaults.baseDate);
  const [years, setYears] = useState(defaults.years);
  const [months, setMonths] = useState(defaults.months);
  const [days, setDays] = useState(defaults.days);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const yearsNumber = years.trim() === "" ? Number.NaN : Number(years);
  const monthsNumber = months.trim() === "" ? Number.NaN : Number(months);
  const daysNumber = days.trim() === "" ? Number.NaN : Number(days);

  const calculation = useMemo(() => {
    if (mode === "difference") {
      return calculateDateDifference({
        startIso: startDate,
        endIso: endDate,
        includeEndDate,
        businessDaysEnabled,
      });
    }
    if (![yearsNumber, monthsNumber, daysNumber].every(Number.isFinite)) return null;
    return calculateDateShift({
      mode,
      baseIso: baseDate,
      years: yearsNumber,
      months: monthsNumber,
      days: daysNumber,
    });
  }, [
    baseDate,
    businessDaysEnabled,
    daysNumber,
    endDate,
    includeEndDate,
    mode,
    monthsNumber,
    startDate,
    yearsNumber,
  ]);

  useEffect(() => {
    markToolUsed("date-difference-calculator");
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
    const today = todayIsoDate();
    setMode(defaults.mode);
    setStartDate(today);
    setEndDate(addDaysToIso(today, 30));
    setIncludeEndDate(defaults.includeEndDate);
    setBusinessDaysEnabled(defaults.businessDaysEnabled);
    setBaseDate(today);
    setYears(defaults.years);
    setMonths(defaults.months);
    setDays(defaults.days);
    setCopyState("idle");
  };

  const resultText = useMemo(() => {
    if (!calculation) return "";
    if (calculation.mode === "difference") {
      return [
        `Start: ${formatDisplayDate(calculation.startIso)}`,
        `End: ${formatDisplayDate(calculation.endIso)}`,
        `Include end date: ${calculation.includeEndDate ? "yes" : "no"}`,
        `Total days: ${calculation.totalDays}`,
        `Total weeks: ${calculation.totalWeeks} (plus ${calculation.remainingDaysAfterWeeks} day${calculation.remainingDaysAfterWeeks === 1 ? "" : "s"})`,
        `Breakdown: ${calculation.breakdown.years} year(s), ${calculation.breakdown.months} month(s), ${calculation.breakdown.days} day(s)`,
        `Total months: ${calculation.breakdown.totalMonths}`,
        `Weekdays: ${calculation.weekdays}`,
        `Weekend days: ${calculation.weekendDays}`,
        calculation.businessDaysEnabled ? `Business days: ${calculation.businessDays}` : "Business days: not requested",
      ].join("\n");
    }
    return [
      `Mode: ${calculation.mode}`,
      `Base date: ${formatDisplayDate(calculation.baseIso)}`,
      `Duration: ${calculation.years} year(s), ${calculation.months} month(s), ${calculation.days} day(s)`,
      `Result: ${formatDisplayDate(calculation.resultIso)} (${calculation.resultWeekday})`,
    ].join("\n");
  }, [calculation]);

  const copyResult = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(`Date Difference Calculator\n${resultText}`);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  const invalidHint = mode === "difference"
    ? "Enter two valid calendar dates."
    : "Enter a valid base date and non-negative whole numbers for years, months and days.";

  return (
    <section className="calculator-panel date-calculator-panel" aria-label="Date difference calculator">
      <div className="calculator-panel-heading">
        <div>
          <h2>Choose dates and mode</h2>
        </div>
      </div>

      <div className="date-mode-toggle" role="group" aria-label="Calculator mode">
        <button type="button" className={mode === "difference" ? "active" : ""} aria-pressed={mode === "difference"} onClick={() => { setMode("difference"); setCopyState("idle"); }}>Difference</button>
        <button type="button" className={mode === "add" ? "active" : ""} aria-pressed={mode === "add"} onClick={() => { setMode("add"); setCopyState("idle"); }}>Add duration</button>
        <button type="button" className={mode === "subtract" ? "active" : ""} aria-pressed={mode === "subtract"} onClick={() => { setMode("subtract"); setCopyState("idle"); }}>Subtract duration</button>
      </div>
      <p className="date-mode-note">
        {mode === "difference"
          ? "Compare two dates with optional inclusive counting and business-day totals."
          : mode === "add"
            ? "Add years, months and days to a base date with leap-year and month-length handling."
            : "Subtract years, months and days from a base date with the same calendar rules."}
      </p>

      <div className="date-layout">
        <div className="date-form">
          {mode === "difference" ? (
            <>
              <label className="calculator-field">
                <span className="field-label">Start date</span>
                <span className="field-control">
                  <input type="date" value={startDate} onChange={(event) => touch(setStartDate)(event.target.value)} aria-label="Start date" />
                </span>
              </label>
              <label className="calculator-field">
                <span className="field-label">End date</span>
                <span className="field-control">
                  <input type="date" value={endDate} onChange={(event) => touch(setEndDate)(event.target.value)} aria-label="End date" />
                </span>
              </label>
              <div className="date-options">
                <label className="date-option-toggle">
                  <input
                    type="checkbox"
                    checked={includeEndDate}
                    onChange={(event) => {
                      setIncludeEndDate(event.target.checked);
                      setCopyState("idle");
                    }}
                  />
                  <span>Include end date</span>
                </label>
                <label className="date-option-toggle">
                  <input
                    type="checkbox"
                    checked={businessDaysEnabled}
                    onChange={(event) => {
                      setBusinessDaysEnabled(event.target.checked);
                      setCopyState("idle");
                    }}
                  />
                  <span>Business-day calculation <span className="optional-label">Optional</span></span>
                </label>
              </div>
            </>
          ) : (
            <>
              <label className="calculator-field">
                <span className="field-label">Base date</span>
                <span className="field-control">
                  <input type="date" value={baseDate} onChange={(event) => touch(setBaseDate)(event.target.value)} aria-label="Base date" />
                </span>
              </label>
              <div className="date-duration-grid">
                <label className="calculator-field">
                  <span className="field-label">Years</span>
                  <span className="field-control has-unit">
                    <input type="number" inputMode="numeric" min="0" step="1" value={years} onChange={(event) => touch(setYears)(event.target.value)} aria-label="Years to shift" />
                    <span className="field-unit">yr</span>
                  </span>
                </label>
                <label className="calculator-field">
                  <span className="field-label">Months</span>
                  <span className="field-control has-unit">
                    <input type="number" inputMode="numeric" min="0" step="1" value={months} onChange={(event) => touch(setMonths)(event.target.value)} aria-label="Months to shift" />
                    <span className="field-unit">mo</span>
                  </span>
                </label>
                <label className="calculator-field">
                  <span className="field-label">Days</span>
                  <span className="field-control has-unit">
                    <input type="number" inputMode="numeric" min="0" step="1" value={days} onChange={(event) => touch(setDays)(event.target.value)} aria-label="Days to shift" />
                    <span className="field-unit">d</span>
                  </span>
                </label>
              </div>
            </>
          )}
        </div>

        <div className="date-summary">
          <div className="date-summary-top">
            <span className="date-summary-icon"><Check size={17} /></span>
            <span>{mode === "difference" ? "Total days" : "Resulting date"}</span>
          </div>
          {calculation ? (
            calculation.mode === "difference" ? (
              <>
                <strong className="date-main-amount">{calculation.totalDays}</strong>
                <span className="date-summary-caption">
                  {calculation.totalWeeks} week{calculation.totalWeeks === 1 ? "" : "s"}
                  {calculation.remainingDaysAfterWeeks > 0
                    ? ` + ${calculation.remainingDaysAfterWeeks} day${calculation.remainingDaysAfterWeeks === 1 ? "" : "s"}`
                    : ""}
                  {calculation.reversed ? " · dates reversed" : ""}
                </span>
                <div className="date-summary-divider" />
                <dl className="date-summary-list">
                  <div><dt>Years / months / days</dt><dd>{calculation.breakdown.years}y {calculation.breakdown.months}m {calculation.breakdown.days}d</dd></div>
                  <div><dt>Total months</dt><dd>{calculation.breakdown.totalMonths}</dd></div>
                  <div><dt>Weekdays</dt><dd>{calculation.weekdays}</dd></div>
                  <div><dt>Weekend days</dt><dd>{calculation.weekendDays}</dd></div>
                  {calculation.businessDaysEnabled && (
                    <div><dt>Business days</dt><dd>{calculation.businessDays}</dd></div>
                  )}
                </dl>
              </>
            ) : (
              <>
                <strong className="date-main-amount date-main-date">{formatDisplayDate(calculation.resultIso)}</strong>
                <span className="date-summary-caption">{calculation.resultWeekday}</span>
                <div className="date-summary-divider" />
                <dl className="date-summary-list">
                  <div><dt>Base date</dt><dd>{formatDisplayDate(calculation.baseIso)}</dd></div>
                  <div>
                    <dt>{calculation.mode === "add" ? "Added" : "Subtracted"}</dt>
                    <dd>{calculation.years}y {calculation.months}m {calculation.days}d</dd>
                  </div>
                  <div><dt>ISO date</dt><dd>{calculation.resultIso}</dd></div>
                </dl>
              </>
            )
          ) : (
            <p className="date-invalid">{invalidHint}</p>
          )}
        </div>
      </div>

      <div className="calculator-actions date-actions">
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

      {calculation && calculation.mode === "difference" && (
        <div className="date-details">
          <section className="date-detail-card" aria-labelledby="date-totals-heading">
            <div className="date-detail-heading">
              <div>
                <h3 id="date-totals-heading">Duration breakdown</h3>
              </div>
            </div>
            <div className="date-stat-grid">
              <div><span>Total days</span><strong>{calculation.totalDays}</strong></div>
              <div><span>Total weeks</span><strong>{calculation.totalWeeks}</strong></div>
              <div><span>Total months</span><strong>{calculation.breakdown.totalMonths}</strong></div>
              <div><span>Total years</span><strong>{calculation.breakdown.years}</strong></div>
              <div><span>Weekdays</span><strong>{calculation.weekdays}</strong></div>
              <div><span>Weekend days</span><strong>{calculation.weekendDays}</strong></div>
              {calculation.businessDaysEnabled && (
                <div><span>Business days</span><strong>{calculation.businessDays}</strong></div>
              )}
              <div>
                <span>Y / M / D</span>
                <strong>{calculation.breakdown.years} / {calculation.breakdown.months} / {calculation.breakdown.days}</strong>
              </div>
            </div>
            <p className="date-span-caption">
              {`From ${formatDisplayDate(calculation.startIso)} to ${formatDisplayDate(calculation.endIso)}${calculation.includeEndDate ? ", including the end date" : ", excluding the end date"}.`}
            </p>
          </section>
        </div>
      )}

      {calculation && (
        <div className="date-assumptions" role="note">
          <strong>Calculation notes</strong>
          <ul>
            {calculation.notes.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      )}

      <div className="calculator-privacy">
        <ShieldCheck size={16} /> Your dates stay in this browser and are never saved.
      </div>
    </section>
  );
}
