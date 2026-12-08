export type HeightUnit = "cm" | "ftin";
export type WeightUnit = "kg" | "lb";
export type BmiMode = "adult" | "child";

export type AdultBmiCategoryId =
  | "underweight"
  | "healthy"
  | "overweight"
  | "obesity-1"
  | "obesity-2"
  | "obesity-3";

export type AdultBmiCategory = {
  id: AdultBmiCategoryId;
  label: string;
  /** Inclusive lower bound; null means −∞. */
  min: number | null;
  /** Exclusive upper bound except the final open-ended band; null means +∞. */
  max: number | null;
  rangeLabel: string;
  tone: "under" | "ok" | "over" | "high" | "higher" | "highest";
};

/** WHO adult BMI classification (screening thresholds). */
export const ADULT_BMI_CATEGORIES: AdultBmiCategory[] = [
  { id: "underweight", label: "Underweight", min: null, max: 18.5, rangeLabel: "Below 18.5", tone: "under" },
  { id: "healthy", label: "Healthy weight", min: 18.5, max: 25, rangeLabel: "18.5 – 24.9", tone: "ok" },
  { id: "overweight", label: "Overweight", min: 25, max: 30, rangeLabel: "25.0 – 29.9", tone: "over" },
  { id: "obesity-1", label: "Obesity class I", min: 30, max: 35, rangeLabel: "30.0 – 34.9", tone: "high" },
  { id: "obesity-2", label: "Obesity class II", min: 35, max: 40, rangeLabel: "35.0 – 39.9", tone: "higher" },
  { id: "obesity-3", label: "Obesity class III", min: 40, max: null, rangeLabel: "40.0 and above", tone: "highest" },
];

export const ADULT_HEALTHY_BMI_MIN = 18.5;
export const ADULT_HEALTHY_BMI_MAX = 24.9;

/** Visual scale spans this BMI range for marker placement. */
export const BMI_SCALE_MIN = 12;
export const BMI_SCALE_MAX = 45;

export type BmiInputs = {
  heightUnit: HeightUnit;
  heightCm: number | null;
  heightFeet: number | null;
  heightInches: number | null;
  weightUnit: WeightUnit;
  weight: number;
  age: number | null;
  mode: BmiMode;
};

export type BmiWeightGap = {
  fromHealthyMinKg: number;
  fromHealthyMaxKg: number;
  toReachHealthyMinKg: number | null;
  toReachHealthyMaxKg: number | null;
  summary: string;
};

export type BmiCalculation = {
  mode: BmiMode;
  age: number | null;
  heightMeters: number;
  heightCm: number;
  weightKg: number;
  weightLb: number;
  bmi: number;
  adultCategory: AdultBmiCategory | null;
  healthyWeightMinKg: number | null;
  healthyWeightMaxKg: number | null;
  weightGap: BmiWeightGap | null;
  childAssessmentSupported: boolean;
  scalePositionPercent: number;
  notes: string[];
  disclaimer: string;
};

const KG_PER_LB = 0.45359237;
const CM_PER_INCH = 2.54;

const round1 = (value: number) => Math.round((value + Number.EPSILON) * 10) / 10;
const round2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

export function feetInchesToCm(feet: number, inches: number) {
  return (feet * 12 + inches) * CM_PER_INCH;
}

export function cmToFeetInches(cm: number) {
  const totalInches = cm / CM_PER_INCH;
  let feet = Math.floor(totalInches / 12);
  let inches = round1(totalInches - feet * 12);
  if (inches >= 12) {
    feet += 1;
    inches = round1(inches - 12);
  }
  return { feet, inches };
}

export function lbToKg(lb: number) {
  return lb * KG_PER_LB;
}

export function kgToLb(kg: number) {
  return kg / KG_PER_LB;
}

export function classifyAdultBmi(bmi: number): AdultBmiCategory {
  for (const category of ADULT_BMI_CATEGORIES) {
    const aboveMin = category.min === null || bmi >= category.min;
    const belowMax = category.max === null || bmi < category.max;
    if (aboveMin && belowMax) return category;
  }
  return ADULT_BMI_CATEGORIES[ADULT_BMI_CATEGORIES.length - 1];
}

function resolveHeightMeters(inputs: BmiInputs): number | null {
  if (inputs.heightUnit === "cm") {
    if (inputs.heightCm === null || !Number.isFinite(inputs.heightCm) || inputs.heightCm <= 0) return null;
    return inputs.heightCm / 100;
  }
  const feet = inputs.heightFeet;
  const inches = inputs.heightInches ?? 0;
  if (feet === null || !Number.isFinite(feet) || !Number.isFinite(inches) || feet < 0 || inches < 0) return null;
  if (feet === 0 && inches === 0) return null;
  if (inches >= 12) return null;
  const cm = feetInchesToCm(feet, inches);
  if (cm <= 0) return null;
  return cm / 100;
}

function resolveWeightKg(inputs: BmiInputs): number | null {
  if (!Number.isFinite(inputs.weight) || inputs.weight <= 0) return null;
  return inputs.weightUnit === "kg" ? inputs.weight : lbToKg(inputs.weight);
}

export function scalePositionPercent(bmi: number) {
  const clamped = Math.min(BMI_SCALE_MAX, Math.max(BMI_SCALE_MIN, bmi));
  return ((clamped - BMI_SCALE_MIN) / (BMI_SCALE_MAX - BMI_SCALE_MIN)) * 100;
}

export function calculateBmi(inputs: BmiInputs): BmiCalculation | null {
  const heightMeters = resolveHeightMeters(inputs);
  const weightKg = resolveWeightKg(inputs);
  if (heightMeters === null || weightKg === null) return null;

  const age = inputs.age;
  if (age !== null && (!Number.isFinite(age) || age < 0 || age > 120)) return null;

  if (inputs.mode === "child") {
    if (age === null || !Number.isFinite(age)) return null;
    if (age < 2 || age > 19) return null;
  }

  const bmi = weightKg / (heightMeters * heightMeters);
  if (!Number.isFinite(bmi) || bmi <= 0) return null;

  const heightCm = heightMeters * 100;
  const weightLb = kgToLb(weightKg);
  const roundedBmi = round1(bmi);

  const disclaimer = "BMI is a screening measure based on height and weight alone. It is not a diagnosis and does not account for muscle mass, bone density, fat distribution, pregnancy or individual health conditions. Speak with a qualified clinician for personal medical advice.";

  if (inputs.mode === "child") {
    return {
      mode: "child",
      age,
      heightMeters: round2(heightMeters),
      heightCm: round1(heightCm),
      weightKg: round1(weightKg),
      weightLb: round1(weightLb),
      bmi: roundedBmi,
      adultCategory: null,
      healthyWeightMinKg: null,
      healthyWeightMaxKg: null,
      weightGap: null,
      childAssessmentSupported: false,
      scalePositionPercent: scalePositionPercent(roundedBmi),
      notes: [
        `BMI = ${round1(weightKg)} kg ÷ (${round2(heightMeters)} m)² = ${roundedBmi}.`,
        "Child and teenager assessment uses age- and sex-specific BMI-for-age growth references (for example WHO or CDC percentiles).",
        "This calculator does not include those growth charts, so adult BMI categories and healthy-weight ranges are not applied.",
        "The numeric BMI is shown for reference only. Ask a paediatric clinician or use an official growth-chart tool for percentile interpretation.",
      ],
      disclaimer,
    };
  }

  const adultCategory = classifyAdultBmi(roundedBmi);
  const healthyWeightMinKg = round1(ADULT_HEALTHY_BMI_MIN * heightMeters * heightMeters);
  const healthyWeightMaxKg = round1(ADULT_HEALTHY_BMI_MAX * heightMeters * heightMeters);
  const fromHealthyMinKg = round1(weightKg - healthyWeightMinKg);
  const fromHealthyMaxKg = round1(weightKg - healthyWeightMaxKg);

  let toReachHealthyMinKg: number | null = null;
  let toReachHealthyMaxKg: number | null = null;
  let summary: string;

  if (roundedBmi < ADULT_HEALTHY_BMI_MIN) {
    toReachHealthyMinKg = round1(healthyWeightMinKg - weightKg);
    summary = `About ${toReachHealthyMinKg} kg below the lower healthy-weight boundary (${healthyWeightMinKg} kg).`;
  } else if (roundedBmi > ADULT_HEALTHY_BMI_MAX) {
    toReachHealthyMaxKg = round1(weightKg - healthyWeightMaxKg);
    summary = `About ${toReachHealthyMaxKg} kg above the upper healthy-weight boundary (${healthyWeightMaxKg} kg).`;
  } else {
    toReachHealthyMinKg = round1(weightKg - healthyWeightMinKg);
    toReachHealthyMaxKg = round1(healthyWeightMaxKg - weightKg);
    summary = `Within the adult healthy range: ${toReachHealthyMinKg} kg above the lower boundary and ${toReachHealthyMaxKg} kg below the upper boundary.`;
  }

  return {
    mode: "adult",
    age,
    heightMeters: round2(heightMeters),
    heightCm: round1(heightCm),
    weightKg: round1(weightKg),
    weightLb: round1(weightLb),
    bmi: roundedBmi,
    adultCategory,
    healthyWeightMinKg,
    healthyWeightMaxKg,
    weightGap: {
      fromHealthyMinKg,
      fromHealthyMaxKg,
      toReachHealthyMinKg,
      toReachHealthyMaxKg,
      summary,
    },
    childAssessmentSupported: false,
    scalePositionPercent: scalePositionPercent(roundedBmi),
    notes: [
      `BMI = ${round1(weightKg)} kg ÷ (${round2(heightMeters)} m)² = ${roundedBmi}.`,
      "Adult categories follow commonly used WHO BMI screening thresholds.",
      `Healthy-weight reference for this height: ${healthyWeightMinKg} – ${healthyWeightMaxKg} kg (BMI ${ADULT_HEALTHY_BMI_MIN} – ${ADULT_HEALTHY_BMI_MAX}).`,
      age !== null
        ? `Age ${age} was recorded for context only and does not change adult BMI thresholds.`
        : "Age was not provided; adult BMI thresholds do not require age.",
    ],
    disclaimer,
  };
}

export function formatBmiKg(value: number) {
  return `${value.toLocaleString("en-IN", { maximumFractionDigits: 1, minimumFractionDigits: value % 1 === 0 ? 0 : 1 })} kg`;
}

export function formatBmiLb(value: number) {
  return `${value.toLocaleString("en-US", { maximumFractionDigits: 1, minimumFractionDigits: value % 1 === 0 ? 0 : 1 })} lb`;
}
