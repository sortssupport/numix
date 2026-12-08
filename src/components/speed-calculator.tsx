"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, Copy, RotateCcw, ShieldCheck } from "lucide-react";
import {
  DISTANCE_UNITS,
  SPEED_MODE_OPTIONS,
  SPEED_UNITS,
  TIME_UNITS,
  calculateSpeed,
  formatSpeedNumber,
  type DistanceUnit,
  type SpeedMode,
  type SpeedUnit,
  type TimeUnit,
} from "@/lib/speed-calculator";
import { markToolUsed } from "@/lib/recent-tools";

const defaults = {
  mode: "speed" as SpeedMode,
  distance: "100",
  distanceUnit: "km" as DistanceUnit,
  time: "2",
  timeUnit: "h" as TimeUnit,
  speed: "50",
  speedUnit: "kmh" as SpeedUnit,
};

function toNumber(value: string) {
  return value.trim() === "" ? Number.NaN : Number(value);
}

function UnitSelect<T extends string>({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: T;
  options: Array<{ id: T; short: string; label: string }>;
  onChange: (value: T) => void;
}) {
  return (
    <label className="calculator-field" htmlFor={id}>
      <span className="field-label">{label}</span>
      <span className="speed-select-wrap">
        <select
          id={id}
          value={value}
          aria-label={label}
          onChange={(event) => onChange(event.target.value as T)}
        >
          {options.map((option) => (
            <option key={option.id} value={option.id}>{option.short} — {option.label}</option>
          ))}
        </select>
        <ChevronDown size={14} aria-hidden="true" />
      </span>
    </label>
  );
}

export function SpeedCalculator() {
  const [mode, setMode] = useState<SpeedMode>(defaults.mode);
  const [distance, setDistance] = useState(defaults.distance);
  const [distanceUnit, setDistanceUnit] = useState<DistanceUnit>(defaults.distanceUnit);
  const [time, setTime] = useState(defaults.time);
  const [timeUnit, setTimeUnit] = useState<TimeUnit>(defaults.timeUnit);
  const [speed, setSpeed] = useState(defaults.speed);
  const [speedUnit, setSpeedUnit] = useState<SpeedUnit>(defaults.speedUnit);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const distanceNumber = toNumber(distance);
  const timeNumber = toNumber(time);
  const speedNumber = toNumber(speed);
  const modeMeta = SPEED_MODE_OPTIONS.find((item) => item.id === mode)!;

  const calculation = useMemo(() => calculateSpeed({
    mode,
    distance: mode === "distance" ? null : (Number.isFinite(distanceNumber) ? distanceNumber : null),
    distanceUnit,
    time: mode === "time" ? null : (Number.isFinite(timeNumber) ? timeNumber : null),
    timeUnit,
    speed: mode === "speed" ? null : (Number.isFinite(speedNumber) ? speedNumber : null),
    speedUnit,
  }), [distanceNumber, distanceUnit, mode, speedNumber, speedUnit, timeNumber, timeUnit]);

  useEffect(() => {
    markToolUsed("speed-calculator");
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
    setMode(defaults.mode);
    setDistance(defaults.distance);
    setDistanceUnit(defaults.distanceUnit);
    setTime(defaults.time);
    setTimeUnit(defaults.timeUnit);
    setSpeed(defaults.speed);
    setSpeedUnit(defaults.speedUnit);
    setCopyState("idle");
  };

  const resultText = useMemo(() => {
    if (!calculation) return "";
    return [
      `Mode: ${modeMeta.label}`,
      `Formula: ${calculation.formula}`,
      `${calculation.primaryLabel}: ${calculation.primaryDisplay}`,
      "Converted distance:",
      ...DISTANCE_UNITS.map((unit) => `  ${unit.short}: ${formatSpeedNumber(calculation.converted.distance[unit.id])}`),
      "Converted time:",
      ...TIME_UNITS.map((unit) => `  ${unit.short}: ${formatSpeedNumber(calculation.converted.time[unit.id])}`),
      "Converted speed:",
      ...SPEED_UNITS.map((unit) => `  ${unit.short}: ${formatSpeedNumber(calculation.converted.speed[unit.id])}`),
      ...calculation.steps.map((step) => `${step.label}: ${step.detail}`),
    ].join("\n");
  }, [calculation, modeMeta.label]);

  const copyResult = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(`Speed Calculator\n${resultText}`);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  const invalidHint = (() => {
    if (mode === "speed") {
      if (!Number.isFinite(distanceNumber) || distanceNumber < 0) return "Enter a non-negative distance.";
      if (!Number.isFinite(timeNumber) || timeNumber < 0) return "Enter a non-negative time.";
      if (timeNumber === 0) return "Time must be greater than zero to calculate speed.";
    }
    if (mode === "distance") {
      if (!Number.isFinite(speedNumber) || speedNumber < 0) return "Enter a non-negative speed.";
      if (!Number.isFinite(timeNumber) || timeNumber < 0) return "Enter a non-negative time.";
    }
    if (mode === "time") {
      if (!Number.isFinite(distanceNumber) || distanceNumber < 0) return "Enter a non-negative distance.";
      if (!Number.isFinite(speedNumber) || speedNumber < 0) return "Enter a non-negative speed.";
      if (speedNumber === 0) return "Speed must be greater than zero to calculate time.";
    }
    return "Check the entered values.";
  })();

  const showDistance = mode === "speed" || mode === "time";
  const showTime = mode === "speed" || mode === "distance";
  const showSpeed = mode === "distance" || mode === "time";

  return (
    <section className="calculator-panel speed-calculator-panel" aria-label="Speed calculator">
      <div className="calculator-panel-heading">
        <div>
          <h2>Choose what to calculate</h2>
        </div>
      </div>

      <div className="speed-mode-toggle" role="group" aria-label="Calculation mode">
        {SPEED_MODE_OPTIONS.map((option) => (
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
      <p className="speed-mode-note">{modeMeta.blurb} Formula: {modeMeta.formula}.</p>

      <div className="speed-layout">
        <div className="speed-form">
          {showDistance && (
            <div className="speed-input-row">
              <label className="calculator-field">
                <span className="field-label">Distance</span>
                <span className="field-control">
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    value={distance}
                    onChange={(event) => touch(setDistance)(event.target.value)}
                    placeholder="e.g. 100"
                    aria-label="Distance"
                  />
                </span>
              </label>
              <UnitSelect
                id="speed-distance-unit"
                label="Distance unit"
                value={distanceUnit}
                options={DISTANCE_UNITS}
                onChange={(value) => {
                  setDistanceUnit(value);
                  setCopyState("idle");
                }}
              />
            </div>
          )}

          {showSpeed && (
            <div className="speed-input-row">
              <label className="calculator-field">
                <span className="field-label">Speed</span>
                <span className="field-control">
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    value={speed}
                    onChange={(event) => touch(setSpeed)(event.target.value)}
                    placeholder="e.g. 50"
                    aria-label="Speed"
                  />
                </span>
              </label>
              <UnitSelect
                id="speed-speed-unit"
                label="Speed unit"
                value={speedUnit}
                options={SPEED_UNITS}
                onChange={(value) => {
                  setSpeedUnit(value);
                  setCopyState("idle");
                }}
              />
            </div>
          )}

          {showTime && (
            <div className="speed-input-row">
              <label className="calculator-field">
                <span className="field-label">Time</span>
                <span className="field-control">
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    value={time}
                    onChange={(event) => touch(setTime)(event.target.value)}
                    placeholder="e.g. 2"
                    aria-label="Time"
                  />
                </span>
              </label>
              <UnitSelect
                id="speed-time-unit"
                label="Time unit"
                value={timeUnit}
                options={TIME_UNITS}
                onChange={(value) => {
                  setTimeUnit(value);
                  setCopyState("idle");
                }}
              />
            </div>
          )}

          {mode === "speed" && (
            <UnitSelect
              id="speed-result-unit"
              label="Show speed in"
              value={speedUnit}
              options={SPEED_UNITS}
              onChange={(value) => {
                setSpeedUnit(value);
                setCopyState("idle");
              }}
            />
          )}
          {mode === "distance" && (
            <UnitSelect
              id="distance-result-unit"
              label="Show distance in"
              value={distanceUnit}
              options={DISTANCE_UNITS}
              onChange={(value) => {
                setDistanceUnit(value);
                setCopyState("idle");
              }}
            />
          )}
          {mode === "time" && (
            <UnitSelect
              id="time-result-unit"
              label="Show time in"
              value={timeUnit}
              options={TIME_UNITS}
              onChange={(value) => {
                setTimeUnit(value);
                setCopyState("idle");
              }}
            />
          )}
        </div>

        <div className="speed-summary">
          <div className="speed-summary-top">
            <span className="speed-summary-icon"><Check size={17} /></span>
            <span>{calculation?.primaryLabel ?? "Result"}</span>
          </div>
          {calculation ? (
            <>
              <strong className="speed-main-amount">{calculation.primaryDisplay}</strong>
              <span className="speed-summary-caption">{calculation.formula}</span>
              <div className="speed-summary-divider" />
              <dl className="speed-summary-list">
                <div><dt>Distance</dt><dd>{formatSpeedNumber(calculation.converted.distance.km)} km</dd></div>
                <div><dt>Time</dt><dd>{formatSpeedNumber(calculation.converted.time.h)} h</dd></div>
                <div><dt>Speed</dt><dd>{formatSpeedNumber(calculation.converted.speed.kmh)} km/h</dd></div>
              </dl>
            </>
          ) : (
            <p className="speed-invalid">{invalidHint}</p>
          )}
        </div>
      </div>

      <div className="calculator-actions speed-actions">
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
        <div className="speed-details">
          <section className="speed-detail-card" aria-labelledby="speed-convert-heading">
            <div className="speed-detail-heading">
              <div>
                <h3 id="speed-convert-heading">Converted values</h3>
              </div>
            </div>
            <div className="speed-convert-grid">
              <div>
                <span className="speed-convert-title">Distance</span>
                {DISTANCE_UNITS.map((unit) => (
                  <div key={unit.id}><span>{unit.short}</span><strong>{formatSpeedNumber(calculation.converted.distance[unit.id])}</strong></div>
                ))}
              </div>
              <div>
                <span className="speed-convert-title">Time</span>
                {TIME_UNITS.map((unit) => (
                  <div key={unit.id}><span>{unit.short}</span><strong>{formatSpeedNumber(calculation.converted.time[unit.id])}</strong></div>
                ))}
              </div>
              <div>
                <span className="speed-convert-title">Speed</span>
                {SPEED_UNITS.map((unit) => (
                  <div key={unit.id}><span>{unit.short}</span><strong>{formatSpeedNumber(calculation.converted.speed[unit.id])}</strong></div>
                ))}
              </div>
            </div>
          </section>

          <section className="speed-detail-card" aria-labelledby="speed-steps-heading">
            <div className="speed-detail-heading">
              <div>
                <h3 id="speed-steps-heading">Calculation steps</h3>
              </div>
              <span className="speed-formula-pill">{calculation.formula}</span>
            </div>
            <ol className="speed-steps">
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
        </div>
      )}

      {calculation && (
        <div className="speed-assumptions" role="note">
          <strong>Notes</strong>
          <ul>
            {calculation.notes.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      )}

      <div className="calculator-privacy">
        <ShieldCheck size={16} /> Your values stay in this browser and are never saved.
      </div>
    </section>
  );
}
