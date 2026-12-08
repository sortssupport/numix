"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Copy, RotateCcw, ShieldCheck } from "lucide-react";
import { calculateAge } from "@/lib/age-calculator";
import { markToolUsed } from "@/lib/recent-tools";

function localDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00.000Z`));
}

function ageText(age: { years: number; months: number; days: number }) {
  return `${age.years} years, ${age.months} months, ${age.days} days`;
}

export function AgeCalculator() {
  const [birthDate, setBirthDate] = useState("");
  const [customDate, setCustomDate] = useState("");
  const [today, setToday] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const calculation = useMemo(() => {
    if (!birthDate || !today) return null;
    return calculateAge(birthDate, today, customDate);
  }, [birthDate, customDate, today]);

  useEffect(() => {
    markToolUsed("age-calculator");
  }, []);

  useEffect(() => {
    if (copyState === "idle") return;
    const timeout = window.setTimeout(() => setCopyState("idle"), 2200);
    return () => window.clearTimeout(timeout);
  }, [copyState]);

  const ensureToday = () => {
    setToday((current) => current || localDateString(new Date()));
  };

  const reset = () => {
    setBirthDate("");
    setCustomDate("");
    setToday("");
    setCopyState("idle");
  };

  const resultText = useMemo(() => {
    if (!calculation?.ok) return "";
    const lines = [
      `Age today: ${ageText(calculation.currentAge)}`,
      `Total completed calendar months: ${calculation.currentAge.totalMonths}`,
      `Completed weeks lived: ${calculation.currentAge.totalWeeks}`,
      `Total days lived: ${calculation.currentAge.totalDays}`,
      `Next birthday: ${formatDate(calculation.nextBirthday)}`,
      `Days until next birthday: ${calculation.daysUntilNextBirthday}`,
    ];
    if (calculation.customAge && customDate) {
      lines.push(`Age on ${formatDate(customDate)}: ${ageText(calculation.customAge)}`);
    }
    return lines.join("\n");
  }, [calculation, customDate]);

  const copyResult = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(`Age Calculator\n${resultText}`);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  return (
    <section className="calculator-panel age-calculator-panel" aria-label="Age calculator inputs">
      <div className="calculator-panel-heading">
        <div>
          <h2>Enter your dates</h2>
        </div>
      </div>
      <div className="age-date-fields">
        <label className="calculator-field">
          <span className="field-label">Date of birth</span>
          <span className="field-control">
            <input
              type="date"
              value={birthDate}
              max={today || undefined}
              onChange={(event) => {
                ensureToday();
                setBirthDate(event.target.value);
                setCopyState("idle");
              }}
              aria-label="Date of birth"
              required
            />
          </span>
          <span className="age-field-hint">A future date of birth is not valid.</span>
        </label>
        <label className="calculator-field">
          <span className="field-label">Calculate age on a custom date <span className="optional-label">Optional</span></span>
          <span className="field-control">
            <input
              type="date"
              value={customDate}
              min={birthDate || undefined}
              onChange={(event) => {
                ensureToday();
                setCustomDate(event.target.value);
                setCopyState("idle");
              }}
              aria-label="Calculate age on a custom date"
            />
          </span>
          <span className="age-field-hint">Leave blank to see your age today.</span>
        </label>
      </div>
      <div className="calculator-actions">
        <button
          type="button"
          className="primary-button"
          disabled={!calculation?.ok}
          onClick={() => document.getElementById("age-calculation-result")?.scrollIntoView({ behavior: "smooth", block: "nearest" })}
        >
          <Check size={16} /> View result
        </button>
        <button type="button" className="reset-button" onClick={reset}><RotateCcw size={15} /> Reset</button>
      </div>
      <div className={`result-panel age-result-panel${calculation?.ok ? " has-result" : ""}`} id="age-calculation-result" aria-live="polite" aria-atomic="true">
        <div className="result-heading">
          <div><span className="result-icon"><Check size={17} /></span><span className="result-title">Your result</span></div>
          {calculation?.ok && <button className="copy-button" type="button" onClick={copyResult} aria-label="Copy age calculation results"><Copy size={15} /> {copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : "Copy"}</button>}
        </div>
        {calculation?.ok ? (
          <>
            <div className="age-primary-result">
              <span className="age-result-label">YOUR AGE TODAY</span>
              <strong>{ageText(calculation.currentAge)}</strong>
            </div>
            <div className="age-stat-grid">
              <div><span>Total completed months</span><strong>{calculation.currentAge.totalMonths.toLocaleString()}</strong></div>
              <div><span>Completed weeks</span><strong>{calculation.currentAge.totalWeeks.toLocaleString()}</strong></div>
              <div><span>Total days lived</span><strong>{calculation.currentAge.totalDays.toLocaleString()}</strong></div>
              <div><span>Next birthday</span><strong>{formatDate(calculation.nextBirthday)}</strong></div>
              <div className="age-days-left"><span>Days until next birthday</span><strong>{calculation.daysUntilNextBirthday.toLocaleString()}</strong></div>
            </div>
            {calculation.customAge && (
              <div className="custom-age-result">
                <span>AGE ON {formatDate(customDate).toUpperCase()}</span>
                <strong>{ageText(calculation.customAge)}</strong>
              </div>
            )}
          </>
        ) : calculation && !calculation.ok ? (
          <p className="age-error" role="alert">{calculation.error}</p>
        ) : (
          <p className="result-hint">Enter your date of birth to calculate your age and next birthday.</p>
        )}
        {copyState === "error" && <p className="copy-error" role="status">Clipboard access is unavailable. You can select and copy the results manually.</p>}
      </div>
      <div className="calculator-privacy"><ShieldCheck size={16} /> Your dates are processed here and are never saved.</div>
    </section>
  );
}
