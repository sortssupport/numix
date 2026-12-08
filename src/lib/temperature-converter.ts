import { formatUnitNumber, roundUnit } from "@/lib/unit-format";

export type TemperatureUnit = "C" | "F" | "K";

export type TemperatureUnitMeta = {
  id: TemperatureUnit;
  label: string;
  short: string;
};

export const TEMPERATURE_UNITS: TemperatureUnitMeta[] = [
  { id: "C", label: "Celsius", short: "°C" },
  { id: "F", label: "Fahrenheit", short: "°F" },
  { id: "K", label: "Kelvin", short: "K" },
];

export type TemperatureStep = { label: string; detail: string };

export type TemperatureComparisonRow = {
  unit: TemperatureUnit;
  label: string;
  short: string;
  value: number;
  display: string;
  isTarget: boolean;
  isSource: boolean;
};

export type TemperatureConversion = {
  amount: number;
  from: TemperatureUnit;
  to: TemperatureUnit;
  fromShort: string;
  toShort: string;
  celsius: number;
  result: number;
  formattedAmount: string;
  formattedResult: string;
  formula: string;
  steps: TemperatureStep[];
  comparison: TemperatureComparisonRow[];
  notes: string[];
};

export type TemperatureError = { error: string };

function toCelsius(value: number, unit: TemperatureUnit) {
  if (unit === "C") return value;
  if (unit === "F") return (value - 32) * 5 / 9;
  return value - 273.15;
}

function fromCelsius(celsius: number, unit: TemperatureUnit) {
  if (unit === "C") return celsius;
  if (unit === "F") return celsius * 9 / 5 + 32;
  return celsius + 273.15;
}

function absoluteZeroIn(unit: TemperatureUnit) {
  if (unit === "C") return -273.15;
  if (unit === "F") return -459.67;
  return 0;
}

export function convertTemperature(inputs: {
  amount: number;
  from: TemperatureUnit;
  to: TemperatureUnit;
}): TemperatureConversion | TemperatureError {
  const { amount, from, to } = inputs;
  if (!Number.isFinite(amount)) return { error: "Enter a numeric temperature." };

  const min = absoluteZeroIn(from);
  if (amount < min) {
    return { error: `Temperature cannot be below absolute zero (${formatUnitNumber(min)} ${TEMPERATURE_UNITS.find((u) => u.id === from)!.short}).` };
  }

  const fromMeta = TEMPERATURE_UNITS.find((unit) => unit.id === from)!;
  const toMeta = TEMPERATURE_UNITS.find((unit) => unit.id === to)!;
  const celsius = toCelsius(amount, from);
  const result = roundUnit(fromCelsius(celsius, to));
  const roundedC = roundUnit(celsius);

  const comparison = TEMPERATURE_UNITS.map((unit) => {
    const value = roundUnit(fromCelsius(celsius, unit.id));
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

  const steps: TemperatureStep[] = [];
  if (from === "C") {
    steps.push({ label: "Already Celsius", detail: `${formatUnitNumber(amount)} °C` });
  } else if (from === "F") {
    steps.push({ label: "Fahrenheit → Celsius", detail: `(${formatUnitNumber(amount)} − 32) × 5/9 = ${formatUnitNumber(roundedC)} °C` });
  } else {
    steps.push({ label: "Kelvin → Celsius", detail: `${formatUnitNumber(amount)} − 273.15 = ${formatUnitNumber(roundedC)} °C` });
  }

  if (to === "C") {
    steps.push({ label: "Result", detail: `${formatUnitNumber(result)} °C` });
  } else if (to === "F") {
    steps.push({ label: "Celsius → Fahrenheit", detail: `${formatUnitNumber(roundedC)} × 9/5 + 32 = ${formatUnitNumber(result)} °F` });
  } else {
    steps.push({ label: "Celsius → Kelvin", detail: `${formatUnitNumber(roundedC)} + 273.15 = ${formatUnitNumber(result)} K` });
  }

  return {
    amount,
    from,
    to,
    fromShort: fromMeta.short,
    toShort: toMeta.short,
    celsius: roundedC,
    result,
    formattedAmount: `${formatUnitNumber(amount)} ${fromMeta.short}`,
    formattedResult: `${formatUnitNumber(result)} ${toMeta.short}`,
    formula: `${formatUnitNumber(amount)} ${fromMeta.short} → ${formatUnitNumber(result)} ${toMeta.short} via Celsius`,
    steps,
    comparison,
    notes: [
      "Conversions go through Celsius: °C = (°F − 32) × 5/9; °C = K − 273.15.",
      "Absolute zero is −273.15 °C, −459.67 °F and 0 K.",
      "Kelvin values use the symbol K without a degree sign.",
    ],
  };
}
