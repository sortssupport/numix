"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Copy, Plus, RotateCcw, ShieldCheck, Trash2 } from "lucide-react";
import {
  TIME_MODE_OPTIONS,
  calculateBetween,
  calculateClockShift,
  calculateDurationAdd,
  calculateDurationSubtract,
  calculateFormatConvert,
  calculateFromSeconds,
  calculateToSeconds,
  parseClockInput,
  to12Hour,
  type ClockFormat,
  type Meridiem,
  type TimeCalcMode,
} from "@/lib/time-calculator";
import { markToolUsed } from "@/lib/recent-tools";

type DurationFields = { hours: string; minutes: string; seconds: string };
type ClockFields = DurationFields & { meridiem: Meridiem };

const emptyDuration = (): DurationFields => ({ hours: "0", minutes: "0", seconds: "0" });

const defaults = {
  mode: "clock-add" as TimeCalcMode,
  clockFormat: "24h" as ClockFormat,
  startClock: { hours: "9", minutes: "30", seconds: "0", meridiem: "AM" as Meridiem },
  endClock: { hours: "14", minutes: "15", seconds: "0", meridiem: "PM" as Meridiem },
  duration: { hours: "2", minutes: "45", seconds: "0" },
  durationB: { hours: "1", minutes: "20", seconds: "0" },
  sumRows: [
    { hours: "1", minutes: "15", seconds: "0" },
    { hours: "0", minutes: "45", seconds: "30" },
  ] as DurationFields[],
  totalSeconds: "3661",
  crossMidnight: true,
};

function toNumber(value: string) {
  return value.trim() === "" ? Number.NaN : Number(value);
}

function DurationInputs({
  value,
  onChange,
  hoursMax,
  labelPrefix = "",
}: {
  value: DurationFields;
  onChange: (next: DurationFields) => void;
  hoursMax?: number;
  labelPrefix?: string;
}) {
  const set = (key: keyof DurationFields) => (raw: string) => onChange({ ...value, [key]: raw });
  return (
    <div className="time-hms-grid" role="group" aria-label={`${labelPrefix}hours minutes seconds`.trim()}>
      <label className="calculator-field">
        <span className="field-label">Hours</span>
        <span className="field-control has-unit">
          <input type="number" inputMode="numeric" min="0" max={hoursMax} step="1" value={value.hours} onChange={(event) => set("hours")(event.target.value)} aria-label={`${labelPrefix}hours`.trim()} />
          <span className="field-unit">h</span>
        </span>
      </label>
      <label className="calculator-field">
        <span className="field-label">Minutes</span>
        <span className="field-control has-unit">
          <input type="number" inputMode="numeric" min="0" max="59" step="1" value={value.minutes} onChange={(event) => set("minutes")(event.target.value)} aria-label={`${labelPrefix}minutes`.trim()} />
          <span className="field-unit">m</span>
        </span>
      </label>
      <label className="calculator-field">
        <span className="field-label">Seconds</span>
        <span className="field-control has-unit">
          <input type="number" inputMode="numeric" min="0" max="59" step="1" value={value.seconds} onChange={(event) => set("seconds")(event.target.value)} aria-label={`${labelPrefix}seconds`.trim()} />
          <span className="field-unit">s</span>
        </span>
      </label>
    </div>
  );
}

function ClockInputs({
  value,
  onChange,
  format,
  label,
}: {
  value: ClockFields;
  onChange: (next: ClockFields) => void;
  format: ClockFormat;
  label: string;
}) {
  return (
    <div className="time-clock-block">
      <div className="time-clock-heading">
        <span className="field-label">{label}</span>
        {format === "12h" && (
          <div className="time-meridiem-toggle" role="group" aria-label={`${label} AM or PM`}>
            <button type="button" className={value.meridiem === "AM" ? "active" : ""} aria-pressed={value.meridiem === "AM"} onClick={() => onChange({ ...value, meridiem: "AM" })}>AM</button>
            <button type="button" className={value.meridiem === "PM" ? "active" : ""} aria-pressed={value.meridiem === "PM"} onClick={() => onChange({ ...value, meridiem: "PM" })}>PM</button>
          </div>
        )}
      </div>
      <DurationInputs
        value={value}
        hoursMax={format === "24h" ? 23 : 12}
        labelPrefix={`${label} `}
        onChange={(next) => onChange({ ...value, ...next })}
      />
    </div>
  );
}

export function TimeCalculator() {
  const [mode, setMode] = useState<TimeCalcMode>(defaults.mode);
  const [clockFormat, setClockFormat] = useState<ClockFormat>(defaults.clockFormat);
  const [startClock, setStartClock] = useState<ClockFields>(defaults.startClock);
  const [endClock, setEndClock] = useState<ClockFields>(defaults.endClock);
  const [duration, setDuration] = useState<DurationFields>(defaults.duration);
  const [durationB, setDurationB] = useState<DurationFields>(defaults.durationB);
  const [sumRows, setSumRows] = useState<DurationFields[]>(defaults.sumRows);
  const [totalSeconds, setTotalSeconds] = useState(defaults.totalSeconds);
  const [crossMidnight, setCrossMidnight] = useState(defaults.crossMidnight);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const modeMeta = TIME_MODE_OPTIONS.find((item) => item.id === mode)!;

  const parseClock = (fields: ClockFields) => parseClockInput({
    format: clockFormat,
    hours: toNumber(fields.hours),
    minutes: toNumber(fields.minutes),
    seconds: toNumber(fields.seconds),
    meridiem: fields.meridiem,
  });

  const calculation = useMemo(() => {
    if (mode === "clock-add" || mode === "clock-subtract") {
      const clock = parseClock(startClock);
      const dur = {
        hours: toNumber(duration.hours),
        minutes: toNumber(duration.minutes),
        seconds: toNumber(duration.seconds),
      };
      if (!clock) return null;
      return calculateClockShift({ mode, clock, duration: dur });
    }

    if (mode === "duration-add") {
      return calculateDurationAdd(sumRows.map((row) => ({
        hours: toNumber(row.hours),
        minutes: toNumber(row.minutes),
        seconds: toNumber(row.seconds),
      })));
    }

    if (mode === "duration-subtract") {
      return calculateDurationSubtract(
        { hours: toNumber(duration.hours), minutes: toNumber(duration.minutes), seconds: toNumber(duration.seconds) },
        { hours: toNumber(durationB.hours), minutes: toNumber(durationB.minutes), seconds: toNumber(durationB.seconds) },
      );
    }

    if (mode === "to-seconds") {
      return calculateToSeconds({
        hours: toNumber(duration.hours),
        minutes: toNumber(duration.minutes),
        seconds: toNumber(duration.seconds),
      });
    }

    if (mode === "from-seconds") {
      const value = toNumber(totalSeconds);
      if (!Number.isFinite(value)) return null;
      return calculateFromSeconds(value);
    }

    if (mode === "between") {
      const start = parseClock(startClock);
      const end = parseClock(endClock);
      if (!start || !end) return null;
      return calculateBetween({ start, end, crossMidnight });
    }

    if (mode === "format") {
      const clock = parseClock(startClock);
      if (!clock) return null;
      return calculateFormatConvert(clock);
    }

    return null;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- parseClock closes over clockFormat/start fields intentionally via deps below
  }, [
    clockFormat,
    crossMidnight,
    duration,
    durationB,
    endClock,
    mode,
    startClock,
    sumRows,
    totalSeconds,
  ]);

  useEffect(() => {
    markToolUsed("time-calculator");
  }, []);

  useEffect(() => {
    if (copyState === "idle") return;
    const timeout = window.setTimeout(() => setCopyState("idle"), 2200);
    return () => window.clearTimeout(timeout);
  }, [copyState]);

  const reset = () => {
    setMode(defaults.mode);
    setClockFormat(defaults.clockFormat);
    setStartClock(defaults.startClock);
    setEndClock(defaults.endClock);
    setDuration(defaults.duration);
    setDurationB(defaults.durationB);
    setSumRows(defaults.sumRows.map((row) => ({ ...row })));
    setTotalSeconds(defaults.totalSeconds);
    setCrossMidnight(defaults.crossMidnight);
    setCopyState("idle");
  };

  const resultText = useMemo(() => {
    if (!calculation) return "";
    return [
      `Mode: ${modeMeta.label}`,
      `${calculation.headline}: ${calculation.primary}`,
      calculation.secondary ? `Detail: ${calculation.secondary}` : null,
      `Total seconds: ${calculation.totalSeconds}`,
      ...calculation.steps.map((step) => `${step.label}: ${step.detail}`),
    ].filter(Boolean).join("\n");
  }, [calculation, modeMeta.label]);

  const copyResult = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(`Time Calculator\n${resultText}`);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  const invalidHint = (() => {
    if (mode === "from-seconds") return "Enter a whole-number second total (negative values are allowed).";
    if (mode === "duration-add") return "Each duration needs whole non-negative hours and minutes/seconds from 0–59.";
    if (mode === "between" || mode === "format" || mode === "clock-add" || mode === "clock-subtract") {
      return clockFormat === "24h"
        ? "Enter a valid 24-hour time (hours 0–23, minutes/seconds 0–59)."
        : "Enter a valid 12-hour time (hours 1–12, minutes/seconds 0–59) and AM/PM.";
    }
    return "Check that minutes and seconds are whole numbers from 0–59.";
  })();

  const showClockFormatToggle = mode === "clock-add" || mode === "clock-subtract" || mode === "between" || mode === "format";

  const switchClockFormat = (next: ClockFormat) => {
    if (next === clockFormat) return;
    const convertFields = (fields: ClockFields): ClockFields => {
      const parsed = parseClockInput({
        format: clockFormat,
        hours: toNumber(fields.hours),
        minutes: toNumber(fields.minutes),
        seconds: toNumber(fields.seconds),
        meridiem: fields.meridiem,
      });
      if (!parsed) return fields;
      if (next === "12h") {
        const converted = to12Hour(parsed.hours24);
        return {
          hours: String(converted.hours12),
          minutes: String(parsed.minutes),
          seconds: String(parsed.seconds),
          meridiem: converted.meridiem,
        };
      }
      return {
        hours: String(parsed.hours24),
        minutes: String(parsed.minutes),
        seconds: String(parsed.seconds),
        meridiem: fields.meridiem,
      };
    };
    setStartClock((current) => convertFields(current));
    setEndClock((current) => convertFields(current));
    setClockFormat(next);
    setCopyState("idle");
  };

  return (
    <section className="calculator-panel time-calculator-panel" aria-label="Time calculator">
      <div className="calculator-panel-heading">
        <div>
          <h2>Choose a calculation</h2>
        </div>
      </div>

      <div className="time-mode-grid" role="group" aria-label="Time calculator mode">
        {TIME_MODE_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            className={mode === option.id ? "active" : ""}
            aria-pressed={mode === option.id}
            onClick={() => {
              setMode(option.id);
              setCopyState("idle");
            }}
          >
            {option.label}
          </button>
        ))}
      </div>
      <p className="time-mode-note">{modeMeta.blurb}</p>

      <div className="time-layout">
        <div className="time-form">
          {showClockFormatToggle && (
            <div className="time-format-row">
              <span className="field-label">Clock format</span>
              <div className="time-format-toggle" role="group" aria-label="Clock format">
                <button type="button" className={clockFormat === "24h" ? "active" : ""} aria-pressed={clockFormat === "24h"} onClick={() => switchClockFormat("24h")}>24-hour</button>
                <button type="button" className={clockFormat === "12h" ? "active" : ""} aria-pressed={clockFormat === "12h"} onClick={() => switchClockFormat("12h")}>12-hour</button>
              </div>
            </div>
          )}

          {(mode === "clock-add" || mode === "clock-subtract") && (
            <>
              <ClockInputs label="Start time" value={startClock} format={clockFormat} onChange={(next) => { setStartClock(next); setCopyState("idle"); }} />
              <div>
                <span className="field-label">{mode === "clock-add" ? "Duration to add" : "Duration to subtract"}</span>
                <DurationInputs value={duration} onChange={(next) => { setDuration(next); setCopyState("idle"); }} />
              </div>
            </>
          )}

          {mode === "duration-add" && (
            <div className="time-sum-list">
              {sumRows.map((row, index) => (
                <div className="time-sum-row" key={`sum-${index}`}>
                  <div className="time-sum-row-head">
                    <span className="field-label">Duration {index + 1}</span>
                    {sumRows.length > 1 && (
                      <button
                        type="button"
                        className="time-row-remove"
                        aria-label={`Remove duration ${index + 1}`}
                        onClick={() => {
                          setSumRows((current) => current.filter((_, rowIndex) => rowIndex !== index));
                          setCopyState("idle");
                        }}
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    )}
                  </div>
                  <DurationInputs
                    value={row}
                    labelPrefix={`Duration ${index + 1} `}
                    onChange={(next) => {
                      setSumRows((current) => current.map((item, rowIndex) => (rowIndex === index ? next : item)));
                      setCopyState("idle");
                    }}
                  />
                </div>
              ))}
              <button
                type="button"
                className="time-add-row"
                onClick={() => {
                  setSumRows((current) => [...current, emptyDuration()]);
                  setCopyState("idle");
                }}
              >
                <Plus size={15} /> Add another duration
              </button>
            </div>
          )}

          {mode === "duration-subtract" && (
            <>
              <div>
                <span className="field-label">First duration</span>
                <DurationInputs value={duration} labelPrefix="First " onChange={(next) => { setDuration(next); setCopyState("idle"); }} />
              </div>
              <div>
                <span className="field-label">Subtract duration</span>
                <DurationInputs value={durationB} labelPrefix="Second " onChange={(next) => { setDurationB(next); setCopyState("idle"); }} />
              </div>
            </>
          )}

          {mode === "to-seconds" && (
            <div>
              <span className="field-label">Time duration</span>
              <DurationInputs value={duration} onChange={(next) => { setDuration(next); setCopyState("idle"); }} />
            </div>
          )}

          {mode === "from-seconds" && (
            <label className="calculator-field">
              <span className="field-label">Total seconds</span>
              <span className="field-control has-unit">
                <input
                  type="number"
                  inputMode="numeric"
                  step="1"
                  value={totalSeconds}
                  onChange={(event) => { setTotalSeconds(event.target.value); setCopyState("idle"); }}
                  aria-label="Total seconds"
                />
                <span className="field-unit">sec</span>
              </span>
            </label>
          )}

          {mode === "between" && (
            <>
              <ClockInputs label="Start time" value={startClock} format={clockFormat} onChange={(next) => { setStartClock(next); setCopyState("idle"); }} />
              <ClockInputs label="End time" value={endClock} format={clockFormat} onChange={(next) => { setEndClock(next); setCopyState("idle"); }} />
              <label className="time-option-toggle">
                <input
                  type="checkbox"
                  checked={crossMidnight}
                  onChange={(event) => {
                    setCrossMidnight(event.target.checked);
                    setCopyState("idle");
                  }}
                />
                <span>Allow crossing midnight</span>
              </label>
            </>
          )}

          {mode === "format" && (
            <ClockInputs label="Time to convert" value={startClock} format={clockFormat} onChange={(next) => { setStartClock(next); setCopyState("idle"); }} />
          )}
        </div>

        <div className={`time-summary${calculation?.negative ? " is-negative" : ""}`}>
          <div className="time-summary-top">
            <span className="time-summary-icon"><Check size={17} /></span>
            <span>{calculation?.headline ?? "Result"}</span>
          </div>
          {calculation ? (
            <>
              <strong className="time-main-amount">{calculation.primary}</strong>
              {calculation.secondary && <span className="time-summary-caption">{calculation.secondary}</span>}
              <div className="time-summary-divider" />
              <dl className="time-summary-list">
                <div><dt>Total seconds</dt><dd>{calculation.totalSeconds}</dd></div>
                {calculation.display24h && <div><dt>24-hour</dt><dd>{calculation.display24h}</dd></div>}
                {calculation.display12h && <div><dt>12-hour</dt><dd>{calculation.display12h}</dd></div>}
                {typeof calculation.dayOffset === "number" && (
                  <div><dt>Day offset</dt><dd>{calculation.dayOffset}</dd></div>
                )}
              </dl>
            </>
          ) : (
            <p className="time-invalid">{invalidHint}</p>
          )}
        </div>
      </div>

      <div className="calculator-actions time-actions">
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
        <section className="time-steps-card" aria-labelledby="time-steps-heading">
          <div className="time-steps-heading">
            <div>
              <h3 id="time-steps-heading">Calculation steps</h3>
            </div>
          </div>
          <ol className="time-steps">
            {calculation.steps.map((step, index) => (
              <li key={`${step.label}-${index}`}>
                <span>{index + 1}</span>
                <div>
                  <strong>{step.label}</strong>
                  <code>{step.detail}</code>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {calculation && (
        <div className="time-assumptions" role="note">
          <strong>Notes</strong>
          <ul>
            {calculation.notes.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      )}

      <div className="calculator-privacy">
        <ShieldCheck size={16} /> Your times stay in this browser and are never saved.
      </div>
    </section>
  );
}
