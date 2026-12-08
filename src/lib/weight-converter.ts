export type WeightUnit =
  | "ug"
  | "mg"
  | "g"
  | "kg"
  | "tonne"
  | "oz"
  | "lb"
  | "st";

export type WeightUnitMeta = {
  id: WeightUnit;
  label: string;
  short: string;
  /** Exact kilograms per 1 unit of this measure. */
  kilogramsPerUnit: number;
};

/**
 * Exact SI / international avoirdupois factors.
 * pound: International Yard and Pound Agreement (1959) — 1 lb = 0.45359237 kg.
 * ounce = lb / 16; stone = 14 lb.
 */
export const WEIGHT_UNITS: WeightUnitMeta[] = [
  { id: "ug", label: "Microgram", short: "µg", kilogramsPerUnit: 1e-9 },
  { id: "mg", label: "Milligram", short: "mg", kilogramsPerUnit: 1e-6 },
  { id: "g", label: "Gram", short: "g", kilogramsPerUnit: 0.001 },
  { id: "kg", label: "Kilogram", short: "kg", kilogramsPerUnit: 1 },
  { id: "tonne", label: "Metric tonne", short: "t", kilogramsPerUnit: 1000 },
  { id: "oz", label: "Ounce", short: "oz", kilogramsPerUnit: 0.028349523125 },
  { id: "lb", label: "Pound", short: "lb", kilogramsPerUnit: 0.45359237 },
  { id: "st", label: "Stone", short: "st", kilogramsPerUnit: 6.35029318 },
];

const UNIT_MAP = Object.fromEntries(
  WEIGHT_UNITS.map((unit) => [unit.id, unit]),
) as Record<WeightUnit, WeightUnitMeta>;

export type WeightStep = {
  label: string;
  detail: string;
};

export type WeightComparisonRow = {
  unit: WeightUnit;
  label: string;
  short: string;
  value: number;
  display: string;
  isTarget: boolean;
  isSource: boolean;
};

export type WeightConversion = {
  amount: number;
  from: WeightUnit;
  to: WeightUnit;
  fromLabel: string;
  toLabel: string;
  fromShort: string;
  toShort: string;
  kilograms: number;
  result: number;
  factor: number;
  inverseFactor: number;
  formattedAmount: string;
  formattedResult: string;
  formula: string;
  steps: WeightStep[];
  comparison: WeightComparisonRow[];
  notes: string[];
};

/** Consistent display precision based on magnitude. */
export function roundWeight(value: number) {
  if (!Number.isFinite(value)) return value;
  const abs = Math.abs(value);
  if (abs === 0) return 0;
  if (abs >= 1_000_000) return Math.round((value + Number.EPSILON) * 100) / 100;
  if (abs >= 1000) return Math.round((value + Number.EPSILON) * 1000) / 1000;
  if (abs >= 1) return Math.round((value + Number.EPSILON) * 1_000_000) / 1_000_000;
  if (abs >= 0.0001) return Math.round((value + Number.EPSILON) * 1e9) / 1e9;
  return Number(value.toPrecision(6));
}

export function formatWeightNumber(value: number) {
  if (!Number.isFinite(value)) return "—";
  const rounded = roundWeight(value);
  const abs = Math.abs(rounded);
  const maximumFractionDigits = abs >= 1_000_000
    ? 2
    : abs >= 1000
      ? 3
      : abs >= 1
        ? 6
        : abs >= 0.0001
          ? 9
          : 12;
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits,
    minimumFractionDigits: 0,
  }).format(rounded);
}

export function getWeightUnit(id: WeightUnit) {
  return UNIT_MAP[id];
}

export function toKilograms(value: number, unit: WeightUnit) {
  return value * UNIT_MAP[unit].kilogramsPerUnit;
}

export function fromKilograms(kilograms: number, unit: WeightUnit) {
  return kilograms / UNIT_MAP[unit].kilogramsPerUnit;
}

export function convertWeight(inputs: {
  amount: number;
  from: WeightUnit;
  to: WeightUnit;
}): WeightConversion | null {
  const { amount, from, to } = inputs;
  if (!Number.isFinite(amount)) return null;

  const fromMeta = UNIT_MAP[from];
  const toMeta = UNIT_MAP[to];
  const kilograms = toKilograms(amount, from);
  const result = fromKilograms(kilograms, to);
  const factor = fromMeta.kilogramsPerUnit / toMeta.kilogramsPerUnit;
  const inverseFactor = toMeta.kilogramsPerUnit / fromMeta.kilogramsPerUnit;
  const roundedResult = roundWeight(result);

  const comparison = WEIGHT_UNITS.map((unit) => {
    const value = roundWeight(fromKilograms(kilograms, unit.id));
    return {
      unit: unit.id,
      label: unit.label,
      short: unit.short,
      value,
      display: formatWeightNumber(value),
      isTarget: unit.id === to,
      isSource: unit.id === from,
    };
  });

  return {
    amount,
    from,
    to,
    fromLabel: fromMeta.label,
    toLabel: toMeta.label,
    fromShort: fromMeta.short,
    toShort: toMeta.short,
    kilograms,
    result: roundedResult,
    factor: roundWeight(factor),
    inverseFactor: roundWeight(inverseFactor),
    formattedAmount: `${formatWeightNumber(amount)} ${fromMeta.short}`,
    formattedResult: `${formatWeightNumber(roundedResult)} ${toMeta.short}`,
    formula: `${formatWeightNumber(amount)} ${fromMeta.short} × (${formatWeightNumber(fromMeta.kilogramsPerUnit)} ÷ ${formatWeightNumber(toMeta.kilogramsPerUnit)}) = ${formatWeightNumber(roundedResult)} ${toMeta.short}`,
    steps: [
      {
        label: "To kilograms",
        detail: `${formatWeightNumber(amount)} ${fromMeta.short} × ${formatWeightNumber(fromMeta.kilogramsPerUnit)} kg/${fromMeta.short} = ${formatWeightNumber(kilograms)} kg`,
      },
      {
        label: "From kilograms",
        detail: `${formatWeightNumber(kilograms)} kg ÷ ${formatWeightNumber(toMeta.kilogramsPerUnit)} kg/${toMeta.short} = ${formatWeightNumber(roundedResult)} ${toMeta.short}`,
      },
      {
        label: "Direct factor",
        detail: `1 ${fromMeta.short} = ${formatWeightNumber(factor)} ${toMeta.short}`,
      },
      {
        label: "Inverse factor",
        detail: `1 ${toMeta.short} = ${formatWeightNumber(inverseFactor)} ${fromMeta.short}`,
      },
    ],
    comparison,
    notes: [
      "All conversions go through kilograms using exact SI and international avoirdupois factors.",
      "1 lb = 0.45359237 kg, 1 oz = 0.028349523125 kg (lb ÷ 16), 1 st = 6.35029318 kg (14 lb).",
      "Metric prefixes use powers of ten: 1 t = 1000 kg, 1 g = 0.001 kg, 1 mg = 1e-6 kg, 1 µg = 1e-9 kg.",
    ],
  };
}
