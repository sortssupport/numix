"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Copy, RotateCcw, ShieldCheck } from "lucide-react";
import {
  ADULT_BMI_CATEGORIES,
  ADULT_HEALTHY_BMI_MAX,
  ADULT_HEALTHY_BMI_MIN,
  BMI_SCALE_MAX,
  BMI_SCALE_MIN,
  calculateBmi,
  cmToFeetInches,
  feetInchesToCm,
  formatBmiKg,
  kgToLb,
  lbToKg,
  type BmiMode,
  type HeightUnit,
  type WeightUnit,
} from "@/lib/bmi-calculator";
import { markToolUsed } from "@/lib/recent-tools";

const defaults = {
  mode: "adult" as BmiMode,
  heightUnit: "cm" as HeightUnit,
  heightCm: "175",
  heightFeet: "5",
  heightInches: "9",
  weightUnit: "kg" as WeightUnit,
  weight: "70",
  age: "",
};

export function BmiCalculator() {
  const [mode, setMode] = useState<BmiMode>(defaults.mode);
  const [heightUnit, setHeightUnit] = useState<HeightUnit>(defaults.heightUnit);
  const [heightCm, setHeightCm] = useState(defaults.heightCm);
  const [heightFeet, setHeightFeet] = useState(defaults.heightFeet);
  const [heightInches, setHeightInches] = useState(defaults.heightInches);
  const [weightUnit, setWeightUnit] = useState<WeightUnit>(defaults.weightUnit);
  const [weight, setWeight] = useState(defaults.weight);
  const [age, setAge] = useState(defaults.age);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const heightCmNumber = heightCm.trim() === "" ? null : Number(heightCm);
  const heightFeetNumber = heightFeet.trim() === "" ? null : Number(heightFeet);
  const heightInchesNumber = heightInches.trim() === "" ? null : Number(heightInches);
  const weightNumber = Number(weight);
  const ageNumber = age.trim() === "" ? null : Number(age);

  const calculation = useMemo(() => {
    if (!Number.isFinite(weightNumber)) return null;
    return calculateBmi({
      heightUnit,
      heightCm: heightCmNumber,
      heightFeet: heightFeetNumber,
      heightInches: heightInchesNumber,
      weightUnit,
      weight: weightNumber,
      age: ageNumber,
      mode,
    });
  }, [
    ageNumber,
    heightCmNumber,
    heightFeetNumber,
    heightInchesNumber,
    heightUnit,
    mode,
    weightNumber,
    weightUnit,
  ]);

  useEffect(() => {
    markToolUsed("bmi-calculator");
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

  const switchHeightUnit = (unit: HeightUnit) => {
    if (unit === heightUnit) return;
    if (unit === "ftin") {
      const cm = Number(heightCm);
      if (Number.isFinite(cm) && cm > 0) {
        const converted = cmToFeetInches(cm);
        setHeightFeet(String(converted.feet));
        setHeightInches(String(converted.inches));
      }
    } else {
      const feet = Number(heightFeet);
      const inches = Number(heightInches || 0);
      if (Number.isFinite(feet) && Number.isFinite(inches) && (feet > 0 || inches > 0)) {
        setHeightCm(String(Math.round(feetInchesToCm(feet, inches) * 10) / 10));
      }
    }
    setHeightUnit(unit);
    setCopyState("idle");
  };

  const switchWeightUnit = (unit: WeightUnit) => {
    if (unit === weightUnit) return;
    const value = Number(weight);
    if (Number.isFinite(value) && value > 0) {
      if (unit === "lb") setWeight(String(Math.round(kgToLb(value) * 10) / 10));
      else setWeight(String(Math.round(lbToKg(value) * 10) / 10));
    }
    setWeightUnit(unit);
    setCopyState("idle");
  };

  const switchMode = (next: BmiMode) => {
    setMode(next);
    if (next === "child" && age.trim() === "") setAge("12");
    setCopyState("idle");
  };

  const reset = () => {
    setMode(defaults.mode);
    setHeightUnit(defaults.heightUnit);
    setHeightCm(defaults.heightCm);
    setHeightFeet(defaults.heightFeet);
    setHeightInches(defaults.heightInches);
    setWeightUnit(defaults.weightUnit);
    setWeight(defaults.weight);
    setAge(defaults.age);
    setCopyState("idle");
  };

  const resultText = useMemo(() => {
    if (!calculation) return "";
    const lines = [
      `Mode: ${calculation.mode}`,
      calculation.age !== null ? `Age: ${calculation.age}` : "Age: not provided",
      `Height: ${calculation.heightCm} cm`,
      `Weight: ${formatBmiKg(calculation.weightKg)} (${calculation.weightLb} lb)`,
      `BMI: ${calculation.bmi}`,
    ];
    if (calculation.adultCategory) {
      lines.push(`Category: ${calculation.adultCategory.label} (${calculation.adultCategory.rangeLabel})`);
    }
    if (calculation.healthyWeightMinKg !== null && calculation.healthyWeightMaxKg !== null) {
      lines.push(`Healthy weight reference: ${formatBmiKg(calculation.healthyWeightMinKg)} – ${formatBmiKg(calculation.healthyWeightMaxKg)}`);
    }
    if (calculation.weightGap) lines.push(calculation.weightGap.summary);
    if (calculation.mode === "child") {
      lines.push("Child percentile assessment is not supported in this calculator.");
    }
    return lines.join("\n");
  }, [calculation]);

  const copyResult = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(`BMI Calculator\n${resultText}`);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  const invalidHint = (() => {
    if (mode === "child" && (ageNumber === null || Number.isNaN(ageNumber))) {
      return "Child mode requires age between 2 and 19 years.";
    }
    if (mode === "child" && ageNumber !== null && (ageNumber < 2 || ageNumber > 19)) {
      return "Child mode supports ages 2–19 only. Use adult mode for ages 20 and above.";
    }
    if (heightUnit === "cm" && (heightCmNumber === null || !Number.isFinite(heightCmNumber) || heightCmNumber <= 0)) {
      return "Enter a positive height in centimetres.";
    }
    if (heightUnit === "ftin") {
      if (heightFeetNumber === null || heightInchesNumber === null) return "Enter height in feet and inches.";
      if (heightInchesNumber >= 12) return "Inches must be less than 12.";
      if (heightFeetNumber < 0 || heightInchesNumber < 0) return "Height values cannot be negative.";
      if (heightFeetNumber === 0 && heightInchesNumber === 0) return "Enter a positive height.";
    }
    if (!Number.isFinite(weightNumber) || weightNumber <= 0) {
      return `Enter a positive weight in ${weightUnit === "kg" ? "kilograms" : "pounds"}.`;
    }
    if (ageNumber !== null && (Number.isNaN(ageNumber) || ageNumber < 0 || ageNumber > 120)) {
      return "Age must be between 0 and 120, or left blank.";
    }
    return "Check height and weight values.";
  })();

  return (
    <section className="calculator-panel bmi-calculator-panel" aria-label="BMI calculator">
      <div className="calculator-panel-heading">
        <div>
          <h2>Enter height and weight</h2>
        </div>
      </div>

      <div className="bmi-mode-toggle" role="group" aria-label="Calculation mode">
        <button
          type="button"
          className={mode === "adult" ? "active" : ""}
          aria-pressed={mode === "adult"}
          onClick={() => switchMode("adult")}
        >
          Adult
        </button>
        <button
          type="button"
          className={mode === "child" ? "active" : ""}
          aria-pressed={mode === "child"}
          onClick={() => switchMode("child")}
        >
          Child / teen
        </button>
      </div>
      <p className="bmi-mode-note">
        {mode === "adult"
          ? "Adult mode applies WHO BMI screening categories and a healthy-weight reference range."
          : "Child / teen mode shows BMI only. Age- and sex-specific percentile charts are not included, so adult categories are not applied."}
      </p>

      <div className="bmi-layout">
        <div className="bmi-form">
          <div className="bmi-unit-block">
            <div className="bmi-unit-heading">
              <span className="field-label">Height</span>
              <div className="bmi-unit-toggle" role="group" aria-label="Height unit">
                <button type="button" className={heightUnit === "cm" ? "active" : ""} aria-pressed={heightUnit === "cm"} onClick={() => switchHeightUnit("cm")}>cm</button>
                <button type="button" className={heightUnit === "ftin" ? "active" : ""} aria-pressed={heightUnit === "ftin"} onClick={() => switchHeightUnit("ftin")}>ft / in</button>
              </div>
            </div>
            {heightUnit === "cm" ? (
              <label className="calculator-field">
                <span className="field-control has-unit">
                  <input
                    type="number"
                    inputMode="decimal"
                    min="1"
                    step="0.1"
                    value={heightCm}
                    onChange={(event) => touch(setHeightCm)(event.target.value)}
                    placeholder="e.g. 175"
                    aria-label="Height in centimetres"
                  />
                  <span className="field-unit">cm</span>
                </span>
              </label>
            ) : (
              <div className="bmi-ftin-grid">
                <label className="calculator-field">
                  <span className="field-label">Feet</span>
                  <span className="field-control has-unit">
                    <input
                      type="number"
                      inputMode="numeric"
                      min="0"
                      step="1"
                      value={heightFeet}
                      onChange={(event) => touch(setHeightFeet)(event.target.value)}
                      aria-label="Height in feet"
                    />
                    <span className="field-unit">ft</span>
                  </span>
                </label>
                <label className="calculator-field">
                  <span className="field-label">Inches</span>
                  <span className="field-control has-unit">
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      max="11.99"
                      step="0.1"
                      value={heightInches}
                      onChange={(event) => touch(setHeightInches)(event.target.value)}
                      aria-label="Height in inches"
                    />
                    <span className="field-unit">in</span>
                  </span>
                </label>
              </div>
            )}
          </div>

          <div className="bmi-unit-block">
            <div className="bmi-unit-heading">
              <span className="field-label">Weight</span>
              <div className="bmi-unit-toggle" role="group" aria-label="Weight unit">
                <button type="button" className={weightUnit === "kg" ? "active" : ""} aria-pressed={weightUnit === "kg"} onClick={() => switchWeightUnit("kg")}>kg</button>
                <button type="button" className={weightUnit === "lb" ? "active" : ""} aria-pressed={weightUnit === "lb"} onClick={() => switchWeightUnit("lb")}>lb</button>
              </div>
            </div>
            <label className="calculator-field">
              <span className="field-control has-unit">
                <input
                  type="number"
                  inputMode="decimal"
                  min="0.1"
                  step="0.1"
                  value={weight}
                  onChange={(event) => touch(setWeight)(event.target.value)}
                  placeholder={weightUnit === "kg" ? "e.g. 70" : "e.g. 154"}
                  aria-label={`Weight in ${weightUnit === "kg" ? "kilograms" : "pounds"}`}
                />
                <span className="field-unit">{weightUnit}</span>
              </span>
            </label>
          </div>

          <label className="calculator-field">
            <span className="field-label">
              Age {mode === "child" ? "" : <span className="optional-label">Optional</span>}
              {mode === "child" && <span className="bmi-required-tag">Required</span>}
            </span>
            <span className="field-control has-unit">
              <input
                type="number"
                inputMode="numeric"
                min={mode === "child" ? 2 : 0}
                max={mode === "child" ? 19 : 120}
                step="1"
                value={age}
                onChange={(event) => touch(setAge)(event.target.value)}
                placeholder={mode === "child" ? "e.g. 12" : "e.g. 30"}
                aria-label="Age in years"
                required={mode === "child"}
              />
              <span className="field-unit">years</span>
            </span>
          </label>
        </div>

        <div className="bmi-summary">
          <div className="bmi-summary-top">
            <span className="bmi-summary-icon"><Check size={17} /></span>
            <span>Body mass index</span>
          </div>
          {calculation ? (
            <>
              <strong className="bmi-main-amount">{calculation.bmi}</strong>
              <span className="bmi-summary-caption">
                {calculation.mode === "adult" && calculation.adultCategory
                  ? calculation.adultCategory.label
                  : "Numeric BMI only — child percentiles not assessed"}
              </span>
              <div className="bmi-summary-divider" />
              <dl className="bmi-summary-list">
                <div><dt>Height</dt><dd>{calculation.heightCm} cm</dd></div>
                <div><dt>Weight</dt><dd>{formatBmiKg(calculation.weightKg)}</dd></div>
                {calculation.mode === "adult" && calculation.adultCategory && (
                  <div><dt>Category</dt><dd>{calculation.adultCategory.label}</dd></div>
                )}
                {calculation.mode === "adult" && calculation.healthyWeightMinKg !== null && calculation.healthyWeightMaxKg !== null && (
                  <div>
                    <dt>Healthy range</dt>
                    <dd>{formatBmiKg(calculation.healthyWeightMinKg)} – {formatBmiKg(calculation.healthyWeightMaxKg)}</dd>
                  </div>
                )}
              </dl>
            </>
          ) : (
            <p className="bmi-invalid">{invalidHint}</p>
          )}
        </div>
      </div>

      <div className="calculator-actions bmi-actions">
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
        <div className="bmi-details">
          <section className="bmi-detail-card" aria-labelledby="bmi-scale-heading">
            <div className="bmi-detail-heading">
              <div>
                <h3 id="bmi-scale-heading">BMI scale</h3>
              </div>
              <span className="bmi-scale-readout">BMI {calculation.bmi}</span>
            </div>

            <div
              className="bmi-scale"
              role="img"
              aria-label={`BMI ${calculation.bmi} on a scale from ${BMI_SCALE_MIN} to ${BMI_SCALE_MAX}`}
            >
              <div className="bmi-scale-track">
                {ADULT_BMI_CATEGORIES.map((category) => {
                  const start = category.min ?? BMI_SCALE_MIN;
                  const end = category.max ?? BMI_SCALE_MAX;
                  const left = ((Math.max(start, BMI_SCALE_MIN) - BMI_SCALE_MIN) / (BMI_SCALE_MAX - BMI_SCALE_MIN)) * 100;
                  const width = ((Math.min(end, BMI_SCALE_MAX) - Math.max(start, BMI_SCALE_MIN)) / (BMI_SCALE_MAX - BMI_SCALE_MIN)) * 100;
                  return (
                    <span
                      key={category.id}
                      className={`bmi-scale-segment tone-${category.tone}`}
                      style={{ left: `${left}%`, width: `${width}%` }}
                      title={`${category.label}: ${category.rangeLabel}`}
                    />
                  );
                })}
                <span
                  className="bmi-scale-marker"
                  style={{ left: `${calculation.scalePositionPercent}%` }}
                >
                  <span className="bmi-scale-marker-dot" />
                  <span className="bmi-scale-marker-label">{calculation.bmi}</span>
                </span>
              </div>
              <div className="bmi-scale-labels" aria-hidden="true">
                <span>{BMI_SCALE_MIN}</span>
                <span>{ADULT_HEALTHY_BMI_MIN}</span>
                <span>25</span>
                <span>30</span>
                <span>{BMI_SCALE_MAX}</span>
              </div>
            </div>

            {calculation.mode === "adult" ? (
              <ul className="bmi-legend">
                {ADULT_BMI_CATEGORIES.map((category) => (
                  <li key={category.id} className={calculation.adultCategory?.id === category.id ? "active" : ""}>
                    <span className={`bmi-legend-swatch tone-${category.tone}`} />
                    <span className="bmi-legend-label">{category.label}</span>
                    <span className="bmi-legend-range">{category.rangeLabel}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="bmi-child-banner" role="status">
                Adult category colours are shown only as a visual ruler. They are not a classification for children or teenagers.
              </p>
            )}
          </section>

          {calculation.mode === "adult" && calculation.weightGap && calculation.healthyWeightMinKg !== null && calculation.healthyWeightMaxKg !== null && (
            <section className="bmi-detail-card" aria-labelledby="bmi-range-heading">
              <div className="bmi-detail-heading">
                <div>
                  <h3 id="bmi-range-heading">Healthy-weight reference</h3>
                </div>
              </div>
              <dl className="bmi-range-list">
                <div>
                  <dt>Healthy BMI band</dt>
                  <dd>{ADULT_HEALTHY_BMI_MIN} – {ADULT_HEALTHY_BMI_MAX}</dd>
                </div>
                <div>
                  <dt>Weight at BMI {ADULT_HEALTHY_BMI_MIN}</dt>
                  <dd>{formatBmiKg(calculation.healthyWeightMinKg)}</dd>
                </div>
                <div>
                  <dt>Weight at BMI {ADULT_HEALTHY_BMI_MAX}</dt>
                  <dd>{formatBmiKg(calculation.healthyWeightMaxKg)}</dd>
                </div>
                <div className="bmi-range-summary">
                  <dt>Difference from boundaries</dt>
                  <dd>{calculation.weightGap.summary}</dd>
                </div>
              </dl>
            </section>
          )}

          {calculation.mode === "child" && (
            <section className="bmi-detail-card bmi-child-card" aria-labelledby="bmi-child-heading">
              <div className="bmi-detail-heading">
                <div>
                  <h3 id="bmi-child-heading">Percentile assessment not supported</h3>
                </div>
              </div>
              <p>
                For ages 2–19, BMI should be interpreted with age- and sex-specific growth references
                (for example WHO or CDC BMI-for-age percentiles). This tool does not ship those charts,
                so it will not label underweight, healthy, overweight or obesity for children or teenagers.
              </p>
              <p>
                Your calculated BMI is <strong>{calculation.bmi}</strong>
                {calculation.age !== null ? ` at age ${calculation.age}` : ""}. Use an official growth-chart
                resource or speak with a paediatric clinician for percentile interpretation.
              </p>
            </section>
          )}
        </div>
      )}

      {calculation && (
        <div className="bmi-assumptions" role="note">
          <strong>About this result</strong>
          <ul>
            {calculation.notes.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <p className="bmi-disclaimer">{calculation.disclaimer}</p>
        </div>
      )}

      <div className="calculator-privacy">
        <ShieldCheck size={16} /> Your measurements stay in this browser and are never saved.
      </div>
    </section>
  );
}
