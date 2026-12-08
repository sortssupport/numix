import { formatUnitNumber, roundUnit } from "@/lib/unit-format";

export type StorageMode = "si" | "iec";

export type StorageUnit =
  | "bit"
  | "B"
  | "KB"
  | "MB"
  | "GB"
  | "TB"
  | "PB"
  | "KiB"
  | "MiB"
  | "GiB"
  | "TiB";

export type StorageUnitMeta = {
  id: StorageUnit;
  label: string;
  short: string;
  family: "common" | "si" | "iec";
  /** Exact bytes per 1 unit (bit = 1/8). */
  bytesPerUnit: number;
};

const BYTE = 1;
const BIT = 1 / 8;

export const STORAGE_UNITS: StorageUnitMeta[] = [
  { id: "bit", label: "Bit", short: "bit", family: "common", bytesPerUnit: BIT },
  { id: "B", label: "Byte", short: "B", family: "common", bytesPerUnit: BYTE },
  { id: "KB", label: "Kilobyte", short: "KB", family: "si", bytesPerUnit: 1000 },
  { id: "MB", label: "Megabyte", short: "MB", family: "si", bytesPerUnit: 1000 ** 2 },
  { id: "GB", label: "Gigabyte", short: "GB", family: "si", bytesPerUnit: 1000 ** 3 },
  { id: "TB", label: "Terabyte", short: "TB", family: "si", bytesPerUnit: 1000 ** 4 },
  { id: "PB", label: "Petabyte", short: "PB", family: "si", bytesPerUnit: 1000 ** 5 },
  { id: "KiB", label: "Kibibyte", short: "KiB", family: "iec", bytesPerUnit: 1024 },
  { id: "MiB", label: "Mebibyte", short: "MiB", family: "iec", bytesPerUnit: 1024 ** 2 },
  { id: "GiB", label: "Gibibyte", short: "GiB", family: "iec", bytesPerUnit: 1024 ** 3 },
  { id: "TiB", label: "Tebibyte", short: "TiB", family: "iec", bytesPerUnit: 1024 ** 4 },
];

const UNIT_MAP = Object.fromEntries(
  STORAGE_UNITS.map((unit) => [unit.id, unit]),
) as Record<StorageUnit, StorageUnitMeta>;

export const STORAGE_MODE_OPTIONS: Array<{ id: StorageMode; label: string; blurb: string }> = [
  { id: "si", label: "Decimal SI (×1000)", blurb: "KB, MB, GB, TB and PB use powers of 1000. KiB/MiB/GiB/TiB stay binary (×1024)." },
  { id: "iec", label: "Binary IEC (×1024)", blurb: "KiB, MiB, GiB and TiB use powers of 1024. KB/MB/GB stay decimal (×1000)." },
];

export type StorageStep = { label: string; detail: string };

export type StorageComparisonRow = {
  unit: StorageUnit;
  label: string;
  short: string;
  family: StorageUnitMeta["family"];
  value: number;
  display: string;
  isTarget: boolean;
  isSource: boolean;
};

export type StorageConversion = {
  amount: number;
  from: StorageUnit;
  to: StorageUnit;
  mode: StorageMode;
  fromShort: string;
  toShort: string;
  bytes: number;
  result: number;
  factor: number;
  inverseFactor: number;
  formattedAmount: string;
  formattedResult: string;
  formula: string;
  steps: StorageStep[];
  comparison: StorageComparisonRow[];
  notes: string[];
};

export function convertStorage(inputs: {
  amount: number;
  from: StorageUnit;
  to: StorageUnit;
  mode: StorageMode;
}): StorageConversion | null {
  const { amount, from, to, mode } = inputs;
  if (!Number.isFinite(amount) || amount < 0) return null;

  const fromMeta = UNIT_MAP[from];
  const toMeta = UNIT_MAP[to];
  const bytes = amount * fromMeta.bytesPerUnit;
  const result = bytes / toMeta.bytesPerUnit;
  const factor = fromMeta.bytesPerUnit / toMeta.bytesPerUnit;
  const inverseFactor = toMeta.bytesPerUnit / fromMeta.bytesPerUnit;
  const roundedResult = roundUnit(result);

  const comparison = STORAGE_UNITS.map((unit) => {
    const value = roundUnit(bytes / unit.bytesPerUnit);
    return {
      unit: unit.id,
      label: unit.label,
      short: unit.short,
      family: unit.family,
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
    mode,
    fromShort: fromMeta.short,
    toShort: toMeta.short,
    bytes,
    result: roundedResult,
    factor: roundUnit(factor),
    inverseFactor: roundUnit(inverseFactor),
    formattedAmount: `${formatUnitNumber(amount)} ${fromMeta.short}`,
    formattedResult: `${formatUnitNumber(roundedResult)} ${toMeta.short}`,
    formula: `${formatUnitNumber(amount)} ${fromMeta.short} × (${formatUnitNumber(fromMeta.bytesPerUnit)} ÷ ${formatUnitNumber(toMeta.bytesPerUnit)}) = ${formatUnitNumber(roundedResult)} ${toMeta.short}`,
    steps: [
      {
        label: "To bytes",
        detail: `${formatUnitNumber(amount)} ${fromMeta.short} × ${formatUnitNumber(fromMeta.bytesPerUnit)} B/${fromMeta.short} = ${formatUnitNumber(bytes)} B`,
      },
      {
        label: "From bytes",
        detail: `${formatUnitNumber(bytes)} B ÷ ${formatUnitNumber(toMeta.bytesPerUnit)} B/${toMeta.short} = ${formatUnitNumber(roundedResult)} ${toMeta.short}`,
      },
      {
        label: "Direct factor",
        detail: `1 ${fromMeta.short} = ${formatUnitNumber(factor)} ${toMeta.short}`,
      },
      {
        label: "Naming check",
        detail: "GB is decimal (10⁹ B). GiB is binary (2³⁰ B). They are not the same unit.",
      },
    ],
    comparison,
    notes: [
      mode === "si"
        ? "SI mode highlights decimal prefixes: 1 KB = 1000 B, 1 MB = 1000 KB, 1 GB = 1000 MB."
        : "IEC mode highlights binary prefixes: 1 KiB = 1024 B, 1 MiB = 1024 KiB, 1 GiB = 1024 MiB.",
      "1 byte = 8 bits. KB ≠ KiB and MB ≠ MiB — labels stay fixed to their exact definitions.",
      "Unit factors never change with mode; mode only guides which naming system you are focusing on.",
    ],
  };
}

export { formatUnitNumber as formatStorageNumber };
