import { formatUnitNumber, roundUnit } from "@/lib/unit-format";

export type VolumeUnit =
  | "mL"
  | "L"
  | "cm3"
  | "m3"
  | "in3"
  | "ft3"
  | "us_gal"
  | "us_qt"
  | "us_cup"
  | "imp_gal";

export type VolumeUnitMeta = {
  id: VolumeUnit;
  label: string;
  short: string;
  group: "metric" | "us" | "imperial";
  /** Exact litres per 1 unit. */
  litresPerUnit: number;
};

/**
 * Exact SI and customary factors (litre base).
 * US liquid gallon = 231 in³; imperial gallon = 4.54609 L exactly.
 */
export const VOLUME_UNITS: VolumeUnitMeta[] = [
  { id: "mL", label: "Millilitre", short: "mL", group: "metric", litresPerUnit: 0.001 },
  { id: "L", label: "Litre", short: "L", group: "metric", litresPerUnit: 1 },
  { id: "cm3", label: "Cubic centimetre", short: "cm³", group: "metric", litresPerUnit: 0.001 },
  { id: "m3", label: "Cubic metre", short: "m³", group: "metric", litresPerUnit: 1000 },
  { id: "in3", label: "Cubic inch", short: "in³", group: "us", litresPerUnit: 0.016387064 },
  { id: "ft3", label: "Cubic foot", short: "ft³", group: "us", litresPerUnit: 28.316846592 },
  { id: "us_gal", label: "US gallon", short: "US gal", group: "us", litresPerUnit: 3.785411784 },
  { id: "us_qt", label: "US quart", short: "US qt", group: "us", litresPerUnit: 0.946352946 },
  { id: "us_cup", label: "US cup", short: "US cup", group: "us", litresPerUnit: 0.2365882365 },
  { id: "imp_gal", label: "Imperial gallon", short: "Imp gal", group: "imperial", litresPerUnit: 4.54609 },
];

const UNIT_MAP = Object.fromEntries(
  VOLUME_UNITS.map((unit) => [unit.id, unit]),
) as Record<VolumeUnit, VolumeUnitMeta>;

export type VolumeStep = { label: string; detail: string };

export type VolumeComparisonRow = {
  unit: VolumeUnit;
  label: string;
  short: string;
  group: VolumeUnitMeta["group"];
  value: number;
  display: string;
  isTarget: boolean;
  isSource: boolean;
};

export type VolumeConversion = {
  amount: number;
  from: VolumeUnit;
  to: VolumeUnit;
  fromShort: string;
  toShort: string;
  litres: number;
  result: number;
  factor: number;
  inverseFactor: number;
  formattedAmount: string;
  formattedResult: string;
  formula: string;
  steps: VolumeStep[];
  comparison: VolumeComparisonRow[];
  notes: string[];
};

export function convertVolume(inputs: {
  amount: number;
  from: VolumeUnit;
  to: VolumeUnit;
}): VolumeConversion | null {
  const { amount, from, to } = inputs;
  if (!Number.isFinite(amount)) return null;

  const fromMeta = UNIT_MAP[from];
  const toMeta = UNIT_MAP[to];
  const litres = amount * fromMeta.litresPerUnit;
  const result = litres / toMeta.litresPerUnit;
  const factor = fromMeta.litresPerUnit / toMeta.litresPerUnit;
  const inverseFactor = toMeta.litresPerUnit / fromMeta.litresPerUnit;
  const roundedResult = roundUnit(result);

  const comparison = VOLUME_UNITS.map((unit) => {
    const value = roundUnit(litres / unit.litresPerUnit);
    return {
      unit: unit.id,
      label: unit.label,
      short: unit.short,
      group: unit.group,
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
    litres,
    result: roundedResult,
    factor: roundUnit(factor),
    inverseFactor: roundUnit(inverseFactor),
    formattedAmount: `${formatUnitNumber(amount)} ${fromMeta.short}`,
    formattedResult: `${formatUnitNumber(roundedResult)} ${toMeta.short}`,
    formula: `${formatUnitNumber(amount)} ${fromMeta.short} × (${formatUnitNumber(fromMeta.litresPerUnit)} ÷ ${formatUnitNumber(toMeta.litresPerUnit)}) = ${formatUnitNumber(roundedResult)} ${toMeta.short}`,
    steps: [
      {
        label: "To litres",
        detail: `${formatUnitNumber(amount)} ${fromMeta.short} × ${formatUnitNumber(fromMeta.litresPerUnit)} L/${fromMeta.short} = ${formatUnitNumber(litres)} L`,
      },
      {
        label: "From litres",
        detail: `${formatUnitNumber(litres)} L ÷ ${formatUnitNumber(toMeta.litresPerUnit)} L/${toMeta.short} = ${formatUnitNumber(roundedResult)} ${toMeta.short}`,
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
      "All conversions go through litres. 1 L = 0.001 m³ = 1000 cm³ = 1000 mL.",
      "US liquid units: 1 US gal = 3.785411784 L, 1 US qt = 0.946352946 L, 1 US cup = 0.2365882365 L.",
      "1 imperial gallon = 4.54609 L exactly — larger than a US gallon. Do not mix US and imperial labels.",
    ],
  };
}

export { formatUnitNumber as formatVolumeNumber };
