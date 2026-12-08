/** Shared magnitude-based rounding/formatting for unit converters. */
export function roundUnit(value: number) {
  if (!Number.isFinite(value)) return value;
  const abs = Math.abs(value);
  if (abs === 0) return 0;
  if (abs >= 1_000_000) return Math.round((value + Number.EPSILON) * 100) / 100;
  if (abs >= 1000) return Math.round((value + Number.EPSILON) * 1000) / 1000;
  if (abs >= 1) return Math.round((value + Number.EPSILON) * 1_000_000) / 1_000_000;
  if (abs >= 0.0001) return Math.round((value + Number.EPSILON) * 1e9) / 1e9;
  return Number(value.toPrecision(6));
}

export function formatUnitNumber(value: number) {
  if (!Number.isFinite(value)) return "—";
  const rounded = roundUnit(value);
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
