import { formatUnitNumber, roundUnit } from "@/lib/unit-format";

export type AreaUnit =
  | "mm2"
  | "cm2"
  | "m2"
  | "km2"
  | "ha"
  | "acre"
  | "in2"
  | "ft2"
  | "yd2"
  | "mi2";

export type AreaUnitMeta = {
  id: AreaUnit;
  label: string;
  short: string;
  /** Exact square metres per 1 unit. */
  squareMetersPerUnit: number;
};

/**
 * Exact SI / international factors derived from metre definitions.
 * 1 in = 0.0254 m → area powers; 1 acre = 43560 ft² (international).
 */
export const AREA_UNITS: AreaUnitMeta[] = [
  { id: "mm2", label: "Square millimetre", short: "mm²", squareMetersPerUnit: 1e-6 },
  { id: "cm2", label: "Square centimetre", short: "cm²", squareMetersPerUnit: 1e-4 },
  { id: "m2", label: "Square metre", short: "m²", squareMetersPerUnit: 1 },
  { id: "km2", label: "Square kilometre", short: "km²", squareMetersPerUnit: 1e6 },
  { id: "ha", label: "Hectare", short: "ha", squareMetersPerUnit: 10_000 },
  { id: "acre", label: "Acre", short: "acre", squareMetersPerUnit: 4046.8564224 },
  { id: "in2", label: "Square inch", short: "in²", squareMetersPerUnit: 0.00064516 },
  { id: "ft2", label: "Square foot", short: "ft²", squareMetersPerUnit: 0.09290304 },
  { id: "yd2", label: "Square yard", short: "yd²", squareMetersPerUnit: 0.83612736 },
  { id: "mi2", label: "Square mile", short: "mi²", squareMetersPerUnit: 2_589_988.110336 },
];

const UNIT_MAP = Object.fromEntries(
  AREA_UNITS.map((unit) => [unit.id, unit]),
) as Record<AreaUnit, AreaUnitMeta>;

export type AreaStep = { label: string; detail: string };

export type AreaComparisonRow = {
  unit: AreaUnit;
  label: string;
  short: string;
  value: number;
  display: string;
  isTarget: boolean;
  isSource: boolean;
};

export type AreaConversion = {
  amount: number;
  from: AreaUnit;
  to: AreaUnit;
  fromShort: string;
  toShort: string;
  squareMeters: number;
  result: number;
  factor: number;
  inverseFactor: number;
  formattedAmount: string;
  formattedResult: string;
  formula: string;
  steps: AreaStep[];
  comparison: AreaComparisonRow[];
  notes: string[];
};

export function convertArea(inputs: {
  amount: number;
  from: AreaUnit;
  to: AreaUnit;
}): AreaConversion | null {
  const { amount, from, to } = inputs;
  if (!Number.isFinite(amount)) return null;

  const fromMeta = UNIT_MAP[from];
  const toMeta = UNIT_MAP[to];
  const squareMeters = amount * fromMeta.squareMetersPerUnit;
  const result = squareMeters / toMeta.squareMetersPerUnit;
  const factor = fromMeta.squareMetersPerUnit / toMeta.squareMetersPerUnit;
  const inverseFactor = toMeta.squareMetersPerUnit / fromMeta.squareMetersPerUnit;
  const roundedResult = roundUnit(result);

  const comparison = AREA_UNITS.map((unit) => {
    const value = roundUnit(squareMeters / unit.squareMetersPerUnit);
    return {
      unit: unit.id,
      label: unit.label,
      short: unit.short,
      value,
      display: formatUnitNumber(value),
      isTarget: unit.id === to,
      isSource: unit.id === from,
    };
  });

  return {
    amount,
    from,
    to,
    fromShort: fromMeta.short,
    toShort: toMeta.short,
    squareMeters,
    result: roundedResult,
    factor: roundUnit(factor),
    inverseFactor: roundUnit(inverseFactor),
    formattedAmount: `${formatUnitNumber(amount)} ${fromMeta.short}`,
    formattedResult: `${formatUnitNumber(roundedResult)} ${toMeta.short}`,
    formula: `${formatUnitNumber(amount)} ${fromMeta.short} × (${formatUnitNumber(fromMeta.squareMetersPerUnit)} ÷ ${formatUnitNumber(toMeta.squareMetersPerUnit)}) = ${formatUnitNumber(roundedResult)} ${toMeta.short}`,
    steps: [
      {
        label: "To square metres",
        detail: `${formatUnitNumber(amount)} ${fromMeta.short} × ${formatUnitNumber(fromMeta.squareMetersPerUnit)} m²/${fromMeta.short} = ${formatUnitNumber(squareMeters)} m²`,
      },
      {
        label: "From square metres",
        detail: `${formatUnitNumber(squareMeters)} m² ÷ ${formatUnitNumber(toMeta.squareMetersPerUnit)} m²/${toMeta.short} = ${formatUnitNumber(roundedResult)} ${toMeta.short}`,
      },
      {
        label: "Direct factor",
        detail: `1 ${fromMeta.short} = ${formatUnitNumber(factor)} ${toMeta.short}`,
      },
      {
        label: "Inverse factor",
        detail: `1 ${toMeta.short} = ${formatUnitNumber(inverseFactor)} ${fromMeta.short}`,
      },
    ],
    comparison,
    notes: [
      "All conversions go through square metres using exact international factors.",
      "1 in² = 0.00064516 m², 1 ft² = 0.09290304 m², 1 yd² = 0.83612736 m², 1 acre = 4046.8564224 m², 1 mi² = 2,589,988.110336 m².",
      "1 ha = 10,000 m². Metric area prefixes follow powers of 100 for length (mm², cm², km²).",
    ],
  };
}

export { formatUnitNumber as formatAreaNumber };
