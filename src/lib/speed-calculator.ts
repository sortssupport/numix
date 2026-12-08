export type SpeedMode = "speed" | "distance" | "time";

export type DistanceUnit = "km" | "m" | "mi";
export type TimeUnit = "h" | "min" | "s";
export type SpeedUnit = "kmh" | "ms" | "mph";

export const DISTANCE_UNITS: Array<{ id: DistanceUnit; label: string; short: string }> = [
  { id: "km", label: "Kilometres", short: "km" },
  { id: "m", label: "Metres", short: "m" },
  { id: "mi", label: "Miles", short: "mi" },
];

export const TIME_UNITS: Array<{ id: TimeUnit; label: string; short: string }> = [
  { id: "h", label: "Hours", short: "h" },
  { id: "min", label: "Minutes", short: "min" },
  { id: "s", label: "Seconds", short: "s" },
];

export const SPEED_UNITS: Array<{ id: SpeedUnit; label: string; short: string }> = [
  { id: "kmh", label: "Kilometres per hour", short: "km/h" },
  { id: "ms", label: "Metres per second", short: "m/s" },
  { id: "mph", label: "Miles per hour", short: "mph" },
];

export const SPEED_MODE_OPTIONS: Array<{ id: SpeedMode; label: string; formula: string; blurb: string }> = [
  { id: "speed", label: "Find speed", formula: "Speed = Distance ÷ Time", blurb: "Enter distance and time to calculate speed." },
  { id: "distance", label: "Find distance", formula: "Distance = Speed × Time", blurb: "Enter speed and time to calculate distance." },
  { id: "time", label: "Find time", formula: "Time = Distance ÷ Speed", blurb: "Enter distance and speed to calculate time." },
];

const METERS_PER_KM = 1000;
const METERS_PER_MILE = 1609.344;
const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;

export type SpeedStep = {
  label: string;
  detail: string;
};

export type ConvertedValues = {
  distance: Record<DistanceUnit, number>;
  time: Record<TimeUnit, number>;
  speed: Record<SpeedUnit, number>;
};

export type SpeedCalculation = {
  mode: SpeedMode;
  formula: string;
  primaryLabel: string;
  primaryValue: number;
  primaryUnit: string;
  primaryDisplay: string;
  distanceMeters: number;
  timeSeconds: number;
  speedMetersPerSecond: number;
  converted: ConvertedValues;
  steps: SpeedStep[];
  notes: string[];
};

function roundSmart(value: number) {
  if (!Number.isFinite(value)) return value;
  const abs = Math.abs(value);
  if (abs >= 1000) return Math.round((value + Number.EPSILON) * 100) / 100;
  if (abs >= 1) return Math.round((value + Number.EPSILON) * 10000) / 10000;
  return Math.round((value + Number.EPSILON) * 1_000_000) / 1_000_000;
}

export function distanceToMeters(value: number, unit: DistanceUnit) {
  if (unit === "km") return value * METERS_PER_KM;
  if (unit === "mi") return value * METERS_PER_MILE;
  return value;
}

export function metersToDistance(meters: number, unit: DistanceUnit) {
  if (unit === "km") return meters / METERS_PER_KM;
  if (unit === "mi") return meters / METERS_PER_MILE;
  return meters;
}

export function timeToSeconds(value: number, unit: TimeUnit) {
  if (unit === "h") return value * SECONDS_PER_HOUR;
  if (unit === "min") return value * SECONDS_PER_MINUTE;
  return value;
}

export function secondsToTime(seconds: number, unit: TimeUnit) {
  if (unit === "h") return seconds / SECONDS_PER_HOUR;
  if (unit === "min") return seconds / SECONDS_PER_MINUTE;
  return seconds;
}

export function speedToMetersPerSecond(value: number, unit: SpeedUnit) {
  if (unit === "kmh") return value * (METERS_PER_KM / SECONDS_PER_HOUR);
  if (unit === "mph") return value * (METERS_PER_MILE / SECONDS_PER_HOUR);
  return value;
}

export function metersPerSecondToSpeed(mps: number, unit: SpeedUnit) {
  if (unit === "kmh") return mps * (SECONDS_PER_HOUR / METERS_PER_KM);
  if (unit === "mph") return mps * (SECONDS_PER_HOUR / METERS_PER_MILE);
  return mps;
}

export function formatSpeedNumber(value: number) {
  if (!Number.isFinite(value)) return "—";
  const rounded = roundSmart(value);
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: Math.abs(rounded) >= 1000 ? 2 : Math.abs(rounded) >= 1 ? 4 : 6,
  }).format(rounded);
}

function buildConverted(distanceMeters: number, timeSeconds: number, speedMps: number): ConvertedValues {
  return {
    distance: {
      km: roundSmart(metersToDistance(distanceMeters, "km")),
      m: roundSmart(metersToDistance(distanceMeters, "m")),
      mi: roundSmart(metersToDistance(distanceMeters, "mi")),
    },
    time: {
      h: roundSmart(secondsToTime(timeSeconds, "h")),
      min: roundSmart(secondsToTime(timeSeconds, "min")),
      s: roundSmart(secondsToTime(timeSeconds, "s")),
    },
    speed: {
      kmh: roundSmart(metersPerSecondToSpeed(speedMps, "kmh")),
      ms: roundSmart(metersPerSecondToSpeed(speedMps, "ms")),
      mph: roundSmart(metersPerSecondToSpeed(speedMps, "mph")),
    },
  };
}

export function calculateSpeed(inputs: {
  mode: SpeedMode;
  distance: number | null;
  distanceUnit: DistanceUnit;
  time: number | null;
  timeUnit: TimeUnit;
  speed: number | null;
  speedUnit: SpeedUnit;
}): SpeedCalculation | null {
  const { mode, distanceUnit, timeUnit, speedUnit } = inputs;

  if (mode === "speed") {
    if (inputs.distance === null || inputs.time === null) return null;
    if (!Number.isFinite(inputs.distance) || !Number.isFinite(inputs.time)) return null;
    if (inputs.distance < 0 || inputs.time < 0) return null;
    if (inputs.time === 0) return null;

    const distanceMeters = distanceToMeters(inputs.distance, distanceUnit);
    const timeSeconds = timeToSeconds(inputs.time, timeUnit);
    const speedMps = distanceMeters / timeSeconds;
    const primary = metersPerSecondToSpeed(speedMps, speedUnit);
    const unitLabel = SPEED_UNITS.find((item) => item.id === speedUnit)!.short;
    const distanceLabel = DISTANCE_UNITS.find((item) => item.id === distanceUnit)!.short;
    const timeLabel = TIME_UNITS.find((item) => item.id === timeUnit)!.short;

    return {
      mode,
      formula: "Speed = Distance ÷ Time",
      primaryLabel: "Speed",
      primaryValue: roundSmart(primary),
      primaryUnit: unitLabel,
      primaryDisplay: `${formatSpeedNumber(primary)} ${unitLabel}`,
      distanceMeters,
      timeSeconds,
      speedMetersPerSecond: speedMps,
      converted: buildConverted(distanceMeters, timeSeconds, speedMps),
      steps: [
        { label: "Distance", detail: `${formatSpeedNumber(inputs.distance)} ${distanceLabel} = ${formatSpeedNumber(distanceMeters)} m` },
        { label: "Time", detail: `${formatSpeedNumber(inputs.time)} ${timeLabel} = ${formatSpeedNumber(timeSeconds)} s` },
        { label: "Formula", detail: "Speed = Distance ÷ Time" },
        { label: "In SI units", detail: `${formatSpeedNumber(distanceMeters)} ÷ ${formatSpeedNumber(timeSeconds)} = ${formatSpeedNumber(speedMps)} m/s` },
        { label: "Convert result", detail: `${formatSpeedNumber(speedMps)} m/s = ${formatSpeedNumber(primary)} ${unitLabel}` },
      ],
      notes: [
        "Time must be greater than zero when calculating speed.",
        "1 mile = 1609.344 metres. 1 hour = 3600 seconds.",
      ],
    };
  }

  if (mode === "distance") {
    if (inputs.speed === null || inputs.time === null) return null;
    if (!Number.isFinite(inputs.speed) || !Number.isFinite(inputs.time)) return null;
    if (inputs.speed < 0 || inputs.time < 0) return null;

    const speedMps = speedToMetersPerSecond(inputs.speed, speedUnit);
    const timeSeconds = timeToSeconds(inputs.time, timeUnit);
    const distanceMeters = speedMps * timeSeconds;
    const primary = metersToDistance(distanceMeters, distanceUnit);
    const unitLabel = DISTANCE_UNITS.find((item) => item.id === distanceUnit)!.short;
    const speedLabel = SPEED_UNITS.find((item) => item.id === speedUnit)!.short;
    const timeLabel = TIME_UNITS.find((item) => item.id === timeUnit)!.short;

    return {
      mode,
      formula: "Distance = Speed × Time",
      primaryLabel: "Distance",
      primaryValue: roundSmart(primary),
      primaryUnit: unitLabel,
      primaryDisplay: `${formatSpeedNumber(primary)} ${unitLabel}`,
      distanceMeters,
      timeSeconds,
      speedMetersPerSecond: speedMps,
      converted: buildConverted(distanceMeters, timeSeconds, speedMps),
      steps: [
        { label: "Speed", detail: `${formatSpeedNumber(inputs.speed)} ${speedLabel} = ${formatSpeedNumber(speedMps)} m/s` },
        { label: "Time", detail: `${formatSpeedNumber(inputs.time)} ${timeLabel} = ${formatSpeedNumber(timeSeconds)} s` },
        { label: "Formula", detail: "Distance = Speed × Time" },
        { label: "In SI units", detail: `${formatSpeedNumber(speedMps)} × ${formatSpeedNumber(timeSeconds)} = ${formatSpeedNumber(distanceMeters)} m` },
        { label: "Convert result", detail: `${formatSpeedNumber(distanceMeters)} m = ${formatSpeedNumber(primary)} ${unitLabel}` },
      ],
      notes: [
        "Zero speed with any time yields zero distance.",
        "Conversions use exact factors: 1 mile = 1609.344 m.",
      ],
    };
  }

  // mode === "time"
  if (inputs.distance === null || inputs.speed === null) return null;
  if (!Number.isFinite(inputs.distance) || !Number.isFinite(inputs.speed)) return null;
  if (inputs.distance < 0 || inputs.speed < 0) return null;
  if (inputs.speed === 0) return null;

  const distanceMeters = distanceToMeters(inputs.distance, distanceUnit);
  const speedMps = speedToMetersPerSecond(inputs.speed, speedUnit);
  const timeSeconds = distanceMeters / speedMps;
  const primary = secondsToTime(timeSeconds, timeUnit);
  const unitLabel = TIME_UNITS.find((item) => item.id === timeUnit)!.short;
  const distanceLabel = DISTANCE_UNITS.find((item) => item.id === distanceUnit)!.short;
  const speedLabel = SPEED_UNITS.find((item) => item.id === speedUnit)!.short;

  return {
    mode,
    formula: "Time = Distance ÷ Speed",
    primaryLabel: "Time",
    primaryValue: roundSmart(primary),
    primaryUnit: unitLabel,
    primaryDisplay: `${formatSpeedNumber(primary)} ${unitLabel}`,
    distanceMeters,
    timeSeconds,
    speedMetersPerSecond: speedMps,
    converted: buildConverted(distanceMeters, timeSeconds, speedMps),
    steps: [
      { label: "Distance", detail: `${formatSpeedNumber(inputs.distance)} ${distanceLabel} = ${formatSpeedNumber(distanceMeters)} m` },
      { label: "Speed", detail: `${formatSpeedNumber(inputs.speed)} ${speedLabel} = ${formatSpeedNumber(speedMps)} m/s` },
      { label: "Formula", detail: "Time = Distance ÷ Speed" },
      { label: "In SI units", detail: `${formatSpeedNumber(distanceMeters)} ÷ ${formatSpeedNumber(speedMps)} = ${formatSpeedNumber(timeSeconds)} s` },
      { label: "Convert result", detail: `${formatSpeedNumber(timeSeconds)} s = ${formatSpeedNumber(primary)} ${unitLabel}` },
    ],
    notes: [
      "Speed must be greater than zero when calculating time.",
      "Results are also shown in hours, minutes and seconds.",
    ],
  };
}
