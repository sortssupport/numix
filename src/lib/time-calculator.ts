export type TimeCalcMode =
  | "clock-add"
  | "clock-subtract"
  | "duration-add"
  | "duration-subtract"
  | "to-seconds"
  | "from-seconds"
  | "between"
  | "format";

export type ClockFormat = "24h" | "12h";
export type Meridiem = "AM" | "PM";

export type DurationParts = {
  hours: number;
  minutes: number;
  seconds: number;
};

export type ClockTime = {
  hours24: number;
  minutes: number;
  seconds: number;
};

export type TimeStep = {
  label: string;
  detail: string;
};

export type TimeCalculation = {
  mode: TimeCalcMode;
  headline: string;
  primary: string;
  secondary?: string;
  totalSeconds: number;
  signed: boolean;
  negative: boolean;
  dayOffset?: number;
  parts?: DurationParts & { days?: number };
  clock?: ClockTime;
  display12h?: string;
  display24h?: string;
  steps: TimeStep[];
  notes: string[];
};

export const TIME_MODE_OPTIONS: Array<{ id: TimeCalcMode; label: string; blurb: string }> = [
  { id: "clock-add", label: "Add to time", blurb: "Add a duration to a clock time, including past midnight." },
  { id: "clock-subtract", label: "Subtract from time", blurb: "Subtract a duration from a clock time, including before midnight." },
  { id: "duration-add", label: "Sum durations", blurb: "Add multiple hour / minute / second durations together." },
  { id: "duration-subtract", label: "Subtract durations", blurb: "Subtract one duration from another. Negative results are allowed." },
  { id: "to-seconds", label: "Time → seconds", blurb: "Convert hours, minutes and seconds into a total second count." },
  { id: "from-seconds", label: "Seconds → time", blurb: "Convert a total second count into hours, minutes and seconds." },
  { id: "between", label: "Between times", blurb: "Find the duration between two clock times, with midnight crossing." },
  { id: "format", label: "12h ↔ 24h", blurb: "Convert a time between 12-hour and 24-hour formats." },
];

const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;
const SECONDS_PER_DAY = 86_400;

function isNonNegInt(value: number) {
  return Number.isFinite(value) && Number.isInteger(value) && value >= 0;
}

function isInt(value: number) {
  return Number.isFinite(value) && Number.isInteger(value);
}

export function durationToSeconds({ hours, minutes, seconds }: DurationParts) {
  return hours * SECONDS_PER_HOUR + minutes * SECONDS_PER_MINUTE + seconds;
}

export function secondsToDuration(totalSeconds: number): DurationParts & { days: number; negative: boolean } {
  const negative = totalSeconds < 0;
  let remaining = Math.abs(totalSeconds);
  const days = Math.floor(remaining / SECONDS_PER_DAY);
  remaining %= SECONDS_PER_DAY;
  const hours = Math.floor(remaining / SECONDS_PER_HOUR);
  remaining %= SECONDS_PER_HOUR;
  const minutes = Math.floor(remaining / SECONDS_PER_MINUTE);
  const seconds = remaining % SECONDS_PER_MINUTE;
  return { days, hours, minutes, seconds, negative };
}

export function clockToSeconds(clock: ClockTime) {
  return clock.hours24 * SECONDS_PER_HOUR + clock.minutes * SECONDS_PER_MINUTE + clock.seconds;
}

export function secondsOfDayToClock(totalSeconds: number): ClockTime {
  const normalized = ((totalSeconds % SECONDS_PER_DAY) + SECONDS_PER_DAY) % SECONDS_PER_DAY;
  const hours24 = Math.floor(normalized / SECONDS_PER_HOUR);
  const minutes = Math.floor((normalized % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE);
  const seconds = normalized % SECONDS_PER_MINUTE;
  return { hours24, minutes, seconds };
}

export function to12Hour(hours24: number): { hours12: number; meridiem: Meridiem } {
  const meridiem: Meridiem = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return { hours12, meridiem };
}

export function from12Hour(hours12: number, meridiem: Meridiem): number | null {
  if (!Number.isInteger(hours12) || hours12 < 1 || hours12 > 12) return null;
  if (meridiem === "AM") return hours12 === 12 ? 0 : hours12;
  return hours12 === 12 ? 12 : hours12 + 12;
}

export function formatClock(clock: ClockTime, format: ClockFormat = "24h") {
  const mm = String(clock.minutes).padStart(2, "0");
  const ss = String(clock.seconds).padStart(2, "0");
  if (format === "24h") {
    return `${String(clock.hours24).padStart(2, "0")}:${mm}:${ss}`;
  }
  const { hours12, meridiem } = to12Hour(clock.hours24);
  return `${hours12}:${mm}:${ss} ${meridiem}`;
}

export function formatDuration(parts: DurationParts & { days?: number }, negative = false) {
  const chunks: string[] = [];
  if (parts.days && parts.days > 0) chunks.push(`${parts.days}d`);
  chunks.push(`${parts.hours}h`, `${parts.minutes}m`, `${parts.seconds}s`);
  const body = chunks.join(" ");
  return negative ? `−${body}` : body;
}

export function parseClockInput(inputs: {
  format: ClockFormat;
  hours: number;
  minutes: number;
  seconds: number;
  meridiem?: Meridiem;
}): ClockTime | null {
  const { format, hours, minutes, seconds, meridiem } = inputs;
  if (!isNonNegInt(minutes) || minutes > 59) return null;
  if (!isNonNegInt(seconds) || seconds > 59) return null;

  if (format === "24h") {
    if (!isNonNegInt(hours) || hours > 23) return null;
    return { hours24: hours, minutes, seconds };
  }

  if (!meridiem) return null;
  const hours24 = from12Hour(hours, meridiem);
  if (hours24 === null) return null;
  return { hours24, minutes, seconds };
}

export function parseDurationInput(parts: DurationParts): DurationParts | null {
  if (![parts.hours, parts.minutes, parts.seconds].every(isNonNegInt)) return null;
  if (parts.minutes > 59 || parts.seconds > 59) return null;
  return parts;
}

/** Allow larger hour fields when treating input as a duration total (for sum rows). */
export function parseLooseDuration(parts: DurationParts): DurationParts | null {
  if (![parts.hours, parts.minutes, parts.seconds].every(isNonNegInt)) return null;
  if (parts.minutes > 59 || parts.seconds > 59) return null;
  return parts;
}

function dayOffsetLabel(offset: number) {
  if (offset === 0) return "same calendar day";
  if (offset === 1) return "+1 day (after midnight)";
  if (offset === -1) return "−1 day (before midnight)";
  return offset > 0 ? `+${offset} days` : `${offset} days`;
}

export function calculateClockShift(inputs: {
  mode: "clock-add" | "clock-subtract";
  clock: ClockTime;
  duration: DurationParts;
}): TimeCalculation | null {
  const duration = parseLooseDuration(inputs.duration);
  if (!duration) return null;
  const durationSeconds = durationToSeconds(duration);
  const startSeconds = clockToSeconds(inputs.clock);
  const signedDelta = inputs.mode === "clock-add" ? durationSeconds : -durationSeconds;
  const raw = startSeconds + signedDelta;
  const dayOffset = Math.floor(raw / SECONDS_PER_DAY);
  const resultClock = secondsOfDayToClock(raw);
  const resultSeconds = clockToSeconds(resultClock);

  const steps: TimeStep[] = [
    { label: "Start time", detail: `${formatClock(inputs.clock, "24h")} (${formatClock(inputs.clock, "12h")}) = ${startSeconds} seconds past midnight` },
    {
      label: inputs.mode === "clock-add" ? "Add duration" : "Subtract duration",
      detail: `${formatDuration(duration)} = ${durationSeconds} seconds`,
    },
    {
      label: "Combine",
      detail: `${startSeconds} ${signedDelta >= 0 ? "+" : "−"} ${durationSeconds} = ${raw} seconds`,
    },
    {
      label: "Normalize to clock",
      detail: `Result ${formatClock(resultClock, "24h")} (${formatClock(resultClock, "12h")}), ${dayOffsetLabel(dayOffset)}`,
    },
  ];

  return {
    mode: inputs.mode,
    headline: "Resulting time",
    primary: formatClock(resultClock, "24h"),
    secondary: `${formatClock(resultClock, "12h")} · ${dayOffsetLabel(dayOffset)}`,
    totalSeconds: resultSeconds,
    signed: false,
    negative: false,
    dayOffset,
    clock: resultClock,
    display12h: formatClock(resultClock, "12h"),
    display24h: formatClock(resultClock, "24h"),
    steps,
    notes: [
      "Clock results wrap within a 24-hour day.",
      "A non-zero day offset means the result crosses midnight forward or backward.",
    ],
  };
}

export function calculateDurationAdd(durations: DurationParts[]): TimeCalculation | null {
  if (durations.length < 1) return null;
  const parsed = durations.map(parseLooseDuration);
  if (parsed.some((item) => item === null)) return null;
  const safe = parsed as DurationParts[];
  const totalSeconds = safe.reduce((sum, item) => sum + durationToSeconds(item), 0);
  const parts = secondsToDuration(totalSeconds);

  const steps: TimeStep[] = safe.map((item, index) => ({
    label: `Duration ${index + 1}`,
    detail: `${formatDuration(item)} = ${durationToSeconds(item)} seconds`,
  }));
  steps.push({
    label: "Sum",
    detail: `${safe.map((item) => durationToSeconds(item)).join(" + ")} = ${totalSeconds} seconds`,
  });
  steps.push({
    label: "Normalize",
    detail: formatDuration({ hours: parts.hours + parts.days * 24, minutes: parts.minutes, seconds: parts.seconds }),
  });

  return {
    mode: "duration-add",
    headline: "Total duration",
    primary: formatDuration({ hours: parts.hours + parts.days * 24, minutes: parts.minutes, seconds: parts.seconds }),
    secondary: parts.days > 0 ? `${parts.days} day(s) + ${parts.hours}h ${parts.minutes}m ${parts.seconds}s` : `${totalSeconds} total seconds`,
    totalSeconds,
    signed: false,
    negative: false,
    parts: { hours: parts.hours + parts.days * 24, minutes: parts.minutes, seconds: parts.seconds, days: parts.days },
    steps,
    notes: [
      "Minutes and seconds on each row must be 0–59.",
      "Hours may exceed 23 when entering long durations.",
    ],
  };
}

export function calculateDurationSubtract(left: DurationParts, right: DurationParts): TimeCalculation | null {
  const a = parseLooseDuration(left);
  const b = parseLooseDuration(right);
  if (!a || !b) return null;
  const leftSeconds = durationToSeconds(a);
  const rightSeconds = durationToSeconds(b);
  const totalSeconds = leftSeconds - rightSeconds;
  const parts = secondsToDuration(totalSeconds);
  const normalizedHours = parts.hours + parts.days * 24;

  const steps: TimeStep[] = [
    { label: "First duration", detail: `${formatDuration(a)} = ${leftSeconds} seconds` },
    { label: "Second duration", detail: `${formatDuration(b)} = ${rightSeconds} seconds` },
    { label: "Subtract", detail: `${leftSeconds} − ${rightSeconds} = ${totalSeconds} seconds` },
    {
      label: "Normalize",
      detail: formatDuration({ hours: normalizedHours, minutes: parts.minutes, seconds: parts.seconds }, parts.negative),
    },
  ];

  return {
    mode: "duration-subtract",
    headline: parts.negative ? "Negative duration" : "Resulting duration",
    primary: formatDuration({ hours: normalizedHours, minutes: parts.minutes, seconds: parts.seconds }, parts.negative),
    secondary: `${totalSeconds} total seconds`,
    totalSeconds,
    signed: true,
    negative: parts.negative,
    parts: { hours: normalizedHours, minutes: parts.minutes, seconds: parts.seconds, days: parts.days },
    steps,
    notes: [
      "If the second duration is larger, the result is negative.",
      "Negative durations are shown with a minus sign and kept as exact second totals.",
    ],
  };
}

export function calculateToSeconds(duration: DurationParts): TimeCalculation | null {
  const parsed = parseLooseDuration(duration);
  if (!parsed) return null;
  const totalSeconds = durationToSeconds(parsed);
  return {
    mode: "to-seconds",
    headline: "Total seconds",
    primary: String(totalSeconds),
    secondary: formatDuration(parsed),
    totalSeconds,
    signed: false,
    negative: false,
    parts: parsed,
    steps: [
      { label: "Hours", detail: `${parsed.hours} × 3600 = ${parsed.hours * SECONDS_PER_HOUR}` },
      { label: "Minutes", detail: `${parsed.minutes} × 60 = ${parsed.minutes * SECONDS_PER_MINUTE}` },
      { label: "Seconds", detail: `${parsed.seconds}` },
      { label: "Total", detail: `${parsed.hours * SECONDS_PER_HOUR} + ${parsed.minutes * SECONDS_PER_MINUTE} + ${parsed.seconds} = ${totalSeconds}` },
    ],
    notes: ["Formula: total seconds = hours × 3600 + minutes × 60 + seconds."],
  };
}

export function calculateFromSeconds(totalSecondsInput: number): TimeCalculation | null {
  if (!isInt(totalSecondsInput)) return null;
  const parts = secondsToDuration(totalSecondsInput);
  const normalizedHours = parts.hours + parts.days * 24;
  return {
    mode: "from-seconds",
    headline: "Converted duration",
    primary: formatDuration({ hours: normalizedHours, minutes: parts.minutes, seconds: parts.seconds }, parts.negative),
    secondary: parts.days > 0
      ? `${parts.days} day(s), ${parts.hours}h ${parts.minutes}m ${parts.seconds}s`
      : undefined,
    totalSeconds: totalSecondsInput,
    signed: true,
    negative: parts.negative,
    parts: { hours: normalizedHours, minutes: parts.minutes, seconds: parts.seconds, days: parts.days },
    steps: [
      { label: "Absolute seconds", detail: String(Math.abs(totalSecondsInput)) },
      { label: "Days", detail: `${Math.floor(Math.abs(totalSecondsInput) / SECONDS_PER_DAY)} (remainder handled next)` },
      { label: "Hours / minutes / seconds", detail: `${normalizedHours}h ${parts.minutes}m ${parts.seconds}s` },
      ...(parts.negative ? [{ label: "Sign", detail: "Original total was negative, so the duration is negative." }] : []),
    ],
    notes: [
      "Negative second totals produce a negative duration.",
      "Values of 86,400 seconds or more also report whole days.",
    ],
  };
}

export function calculateBetween(inputs: {
  start: ClockTime;
  end: ClockTime;
  crossMidnight: boolean;
}): TimeCalculation | null {
  const startSeconds = clockToSeconds(inputs.start);
  const endSeconds = clockToSeconds(inputs.end);
  let delta = endSeconds - startSeconds;
  let crossed = false;

  if (delta < 0) {
    if (!inputs.crossMidnight) {
      return {
        mode: "between",
        headline: "End is earlier",
        primary: "—",
        secondary: "Enable crossing midnight, or choose an end time after the start time.",
        totalSeconds: delta,
        signed: true,
        negative: true,
        steps: [
          { label: "Start", detail: `${formatClock(inputs.start, "24h")} = ${startSeconds}s` },
          { label: "End", detail: `${formatClock(inputs.end, "24h")} = ${endSeconds}s` },
          { label: "Difference", detail: `${endSeconds} − ${startSeconds} = ${delta} seconds (negative)` },
        ],
        notes: [
          "Without midnight crossing, a negative span means the end clock time is earlier on the same day.",
        ],
      };
    }
    delta += SECONDS_PER_DAY;
    crossed = true;
  } else if (delta === 0 && inputs.crossMidnight) {
    // Same clock times with crossing treated as a full 24-hour period.
    delta = SECONDS_PER_DAY;
    crossed = true;
  }

  const parts = secondsToDuration(delta);
  return {
    mode: "between",
    headline: "Duration between times",
    primary: formatDuration({ hours: parts.hours + parts.days * 24, minutes: parts.minutes, seconds: parts.seconds }),
    secondary: crossed
      ? `Crosses midnight · ${delta} seconds`
      : `${delta} seconds`,
    totalSeconds: delta,
    signed: false,
    negative: false,
    dayOffset: crossed ? 1 : 0,
    parts: { hours: parts.hours + parts.days * 24, minutes: parts.minutes, seconds: parts.seconds, days: parts.days },
    steps: [
      { label: "Start", detail: `${formatClock(inputs.start, "24h")} (${formatClock(inputs.start, "12h")}) = ${startSeconds}s` },
      { label: "End", detail: `${formatClock(inputs.end, "24h")} (${formatClock(inputs.end, "12h")}) = ${endSeconds}s` },
      {
        label: crossed ? "Adjust for midnight" : "Subtract",
        detail: crossed
          ? `${endSeconds} − ${startSeconds} + 86400 = ${delta} seconds`
          : `${endSeconds} − ${startSeconds} = ${delta} seconds`,
      },
      {
        label: "Normalize",
        detail: formatDuration({ hours: parts.hours + parts.days * 24, minutes: parts.minutes, seconds: parts.seconds }),
      },
    ],
    notes: [
      crossed
        ? "The end time is treated as falling on the next calendar day."
        : "Both times are treated as occurring on the same calendar day.",
      "Identical start and end with midnight crossing counts as a full 24 hours.",
    ],
  };
}

export function calculateFormatConvert(clock: ClockTime): TimeCalculation | null {
  return {
    mode: "format",
    headline: "Converted formats",
    primary: formatClock(clock, "24h"),
    secondary: formatClock(clock, "12h"),
    totalSeconds: clockToSeconds(clock),
    signed: false,
    negative: false,
    clock,
    display12h: formatClock(clock, "12h"),
    display24h: formatClock(clock, "24h"),
    steps: [
      { label: "24-hour", detail: formatClock(clock, "24h") },
      { label: "12-hour", detail: formatClock(clock, "12h") },
      {
        label: "Rule",
        detail: clock.hours24 === 0
          ? "00 hours maps to 12 AM"
          : clock.hours24 === 12
            ? "12 hours maps to 12 PM"
            : clock.hours24 > 12
              ? `${clock.hours24} − 12 = ${clock.hours24 - 12} PM`
              : `${clock.hours24} AM`,
      },
    ],
    notes: [
      "12:00 AM is midnight (00:00). 12:00 PM is noon (12:00).",
      "Minutes and seconds are unchanged by the format conversion.",
    ],
  };
}
