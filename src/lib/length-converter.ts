export type LengthUnit =
  | "mm"
  | "cm"
  | "m"
  | "km"
  | "in"
  | "ft"
  | "yd"
  | "mi"
  | "nmi";

export type LengthUnitMeta = {
  id: LengthUnit;
  label: string;
  short: string;
  /** Exact metres per 1 unit of this measure. */
  metersPerUnit: number;
};

/**
 * Exact SI / international factors.
 * inch/foot/yard/mile: International Yard and Pound Agreement (1959).
 * nautical mile: internationally defined as exactly 1852 m.
 */
export const LENGTH_UNITS: LengthUnitMeta[] = [
  { id: "mm", label: "Millimetre", short: "mm", metersPerUnit: 0.001 },
  { id: "cm", label: "Centimetre", short: "cm", metersPerUnit: 0.01 },
  { id: "m", label: "Metre", short: "m", metersPerUnit: 1 },
  { id: "km", label: "Kilometre", short: "km", metersPerUnit: 1000 },
  { id: "in", label: "Inch", short: "in", metersPerUnit: 0.0254 },
  { id: "ft", label: "Foot", short: "ft", metersPerUnit: 0.3048 },
  { id: "yd", label: "Yard", short: "yd", metersPerUnit: 0.9144 },
  { id: "mi", label: "Mile", short: "mi", metersPerUnit: 1609.344 },
  { id: "nmi", label: "Nautical mile", short: "nmi", metersPerUnit: 1852 },
];

const UNIT_MAP = Object.fromEntries(
  LENGTH_UNITS.map((unit) => [unit.id, unit]),
) as Record<LengthUnit, LengthUnitMeta>;

export type LengthStep = {
  label: string;
  detail: string;
};

export type LengthComparisonRow = {
  unit: LengthUnit;
  label: string;
  short: string;
  value: number;
  display: string;
  isTarget: boolean;
  isSource: boolean;
};

export type LengthConversion = {
  amount: number;
  from: LengthUnit;
  to: LengthUnit;
  fromLabel: string;
  toLabel: string;
  fromShort: string;
  toShort: string;
  meters: number;
  result: number;
  factor: number;
  inverseFactor: number;
  formattedAmount: string;
  formattedResult: string;
  formula: string;
  steps: LengthStep[];
  comparison: LengthComparisonRow[];
  notes: string[];
};

/** Consistent display precision based on magnitude. */
export function roundLength(value: number) {
  if (!Number.isFinite(value)) return value;
  const abs = Math.abs(value);
  if (abs === 0) return 0;
  if (abs >= 1_000_000) return Math.round((value + Number.EPSILON) * 100) / 100;
  if (abs >= 1000) return Math.round((value + Number.EPSILON) * 1000) / 1000;
  if (abs >= 1) return Math.round((value + Number.EPSILON) * 1_000_000) / 1_000_000;
  if (abs >= 0.0001) return Math.round((value + Number.EPSILON) * 1e9) / 1e9;
  return Number(value.toPrecision(6));
}

export function formatLengthNumber(value: number) {
  if (!Number.isFinite(value)) return "—";
  const rounded = roundLength(value);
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

export function getLengthUnit(id: LengthUnit) {
  return UNIT_MAP[id];
}

export function toMeters(value: number, unit: LengthUnit) {
  return value * UNIT_MAP[unit].metersPerUnit;
}

export function fromMeters(meters: number, unit: LengthUnit) {
  return meters / UNIT_MAP[unit].metersPerUnit;
}

export function convertLength(inputs: {
  amount: number;
  from: LengthUnit;
  to: LengthUnit;
}): LengthConversion | null {
  const { amount, from, to } = inputs;
  if (!Number.isFinite(amount)) return null;

  const fromMeta = UNIT_MAP[from];
  const toMeta = UNIT_MAP[to];
  const meters = toMeters(amount, from);
  const result = fromMeters(meters, to);
  const factor = fromMeta.metersPerUnit / toMeta.metersPerUnit;
  const inverseFactor = toMeta.metersPerUnit / fromMeta.metersPerUnit;
  const roundedResult = roundLength(result);

  const comparison = LENGTH_UNITS.map((unit) => {
    const value = roundLength(fromMeters(meters, unit.id));
    return {
      unit: unit.id,
      label: unit.label,
      short: unit.short,
      value,
      display: formatLengthNumber(value),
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
    meters,
    result: roundedResult,
    factor: roundLength(factor),
    inverseFactor: roundLength(inverseFactor),
    formattedAmount: `${formatLengthNumber(amount)} ${fromMeta.short}`,
    formattedResult: `${formatLengthNumber(roundedResult)} ${toMeta.short}`,
    formula: `${formatLengthNumber(amount)} ${fromMeta.short} × (${formatLengthNumber(fromMeta.metersPerUnit)} ÷ ${formatLengthNumber(toMeta.metersPerUnit)}) = ${formatLengthNumber(roundedResult)} ${toMeta.short}`,
    steps: [
      {
        label: "To metres",
        detail: `${formatLengthNumber(amount)} ${fromMeta.short} × ${formatLengthNumber(fromMeta.metersPerUnit)} m/${fromMeta.short} = ${formatLengthNumber(meters)} m`,
      },
      {
        label: "From metres",
        detail: `${formatLengthNumber(meters)} m ÷ ${formatLengthNumber(toMeta.metersPerUnit)} m/${toMeta.short} = ${formatLengthNumber(roundedResult)} ${toMeta.short}`,
      },
      {
        label: "Direct factor",
        detail: `1 ${fromMeta.short} = ${formatLengthNumber(factor)} ${toMeta.short}`,
      },
      {
        label: "Inverse factor",
        detail: `1 ${toMeta.short} = ${formatLengthNumber(inverseFactor)} ${fromMeta.short}`,
      },
    ],
    comparison,
    notes: [
      "All conversions go through metres using exact international factors.",
      "1 in = 0.0254 m, 1 ft = 0.3048 m, 1 yd = 0.9144 m, 1 mi = 1609.344 m, 1 nmi = 1852 m.",
      "Metric prefixes use powers of ten: 1 km = 1000 m, 1 cm = 0.01 m, 1 mm = 0.001 m.",
    ],
  };
}
