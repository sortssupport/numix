export type TimestampUnit = "seconds" | "milliseconds";

export type UnixDirection = "fromTimestamp" | "fromDateTime";

export type UnixConversion = {
  direction: UnixDirection;
  unit: TimestampUnit;
  epochMs: number;
  seconds: number;
  milliseconds: number;
  isoUtc: string;
  utcDisplay: string;
  localDisplay: string;
  isValid: true;
  warnings: string[];
  notes: string[];
};

export type UnixConversionError = {
  isValid: false;
  error: string;
};

const MIN_MS = Date.UTC(1970 - 100, 0, 1);
const MAX_MS = Date.UTC(2100, 0, 1);

export function detectLikelyUnit(raw: string): TimestampUnit | null {
  const trimmed = raw.trim();
  if (!/^-?\d+$/.test(trimmed)) return null;
  const abs = trimmed.replace("-", "");
  if (abs.length >= 13) return "milliseconds";
  if (abs.length <= 10) return "seconds";
  return null;
}

function formatUtc(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    timeZoneName: "short",
  }).format(date);
}

function formatLocal(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    timeZoneName: "short",
  }).format(date);
}

function buildResult(epochMs: number, unit: TimestampUnit, direction: UnixDirection, warnings: string[] = []): UnixConversion | UnixConversionError {
  if (!Number.isFinite(epochMs)) {
    return { isValid: false, error: "Enter a finite timestamp or date." };
  }
  if (epochMs < MIN_MS || epochMs > MAX_MS) {
    return { isValid: false, error: "Timestamp is outside the supported range (approx. 1870–2100)." };
  }
  const date = new Date(epochMs);
  if (Number.isNaN(date.getTime())) {
    return { isValid: false, error: "Invalid date or timestamp." };
  }

  return {
    direction,
    unit,
    epochMs,
    seconds: Math.trunc(epochMs / 1000),
    milliseconds: Math.trunc(epochMs),
    isoUtc: date.toISOString(),
    utcDisplay: formatUtc(date),
    localDisplay: formatLocal(date),
    isValid: true,
    warnings,
    notes: [
      "Unix time counts seconds since 1970-01-01 00:00:00 UTC.",
      "Seconds and milliseconds are never swapped silently — choose the unit explicitly.",
      "ISO 8601 is always shown in UTC (Z).",
    ],
  };
}

export function convertFromTimestamp(raw: string, unit: TimestampUnit): UnixConversion | UnixConversionError {
  const trimmed = raw.trim();
  if (!trimmed) return { isValid: false, error: "Enter a Unix timestamp." };
  if (!/^-?\d+(\.\d+)?$/.test(trimmed)) {
    return { isValid: false, error: "Timestamp must be a number." };
  }

  const value = Number(trimmed);
  if (!Number.isFinite(value)) return { isValid: false, error: "Timestamp must be finite." };

  const warnings: string[] = [];
  const guessed = detectLikelyUnit(trimmed.split(".")[0] ?? trimmed);
  if (guessed && guessed !== unit) {
    warnings.push(
      guessed === "milliseconds"
        ? "This value looks like milliseconds (≥13 digits). Confirm you did not mean milliseconds."
        : "This value looks like seconds (≤10 digits). Confirm you did not mean seconds.",
    );
  }

  const epochMs = unit === "seconds" ? value * 1000 : value;
  if (!Number.isInteger(epochMs) && unit === "milliseconds") {
    warnings.push("Fractional milliseconds are truncated to whole milliseconds.");
  }

  const built = buildResult(Math.trunc(epochMs), unit, "fromTimestamp", warnings);
  if (!built.isValid && warnings.length > 0) {
    return {
      isValid: false,
      error: `${built.error} ${warnings[0]}`,
    };
  }
  return built;
}

export function convertFromDateTime(inputs: {
  date: string;
  time: string;
  asUtc: boolean;
}): UnixConversion | UnixConversionError {
  const { date, time, asUtc } = inputs;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return { isValid: false, error: "Enter a valid date (YYYY-MM-DD)." };
  }
  if (!/^\d{2}:\d{2}(?::\d{2})?$/.test(time)) {
    return { isValid: false, error: "Enter a valid time (HH:MM or HH:MM:SS)." };
  }

  const withSeconds = time.length === 5 ? `${time}:00` : time;
  const iso = `${date}T${withSeconds}${asUtc ? "Z" : ""}`;
  const parsed = asUtc ? new Date(iso) : new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return { isValid: false, error: "That date and time could not be parsed." };
  }

  return buildResult(parsed.getTime(), "seconds", "fromDateTime");
}

export function currentUnixSnapshot(): UnixConversion {
  return buildResult(Date.now(), "milliseconds", "fromTimestamp") as UnixConversion;
}
