export type TimeZoneOption = {
  id: string;
  label: string;
  city: string;
  region: string;
};

/** Curated IANA zones covering India, USA, UK, UAE, Japan, Australia and other majors. */
export const TIME_ZONES: TimeZoneOption[] = [
  { id: "UTC", label: "UTC", city: "Coordinated Universal Time", region: "Global" },
  { id: "Asia/Kolkata", label: "India (IST)", city: "Kolkata / Mumbai / Delhi", region: "India" },
  { id: "Asia/Dubai", label: "UAE (GST)", city: "Dubai / Abu Dhabi", region: "UAE" },
  { id: "Asia/Tokyo", label: "Japan (JST)", city: "Tokyo", region: "Japan" },
  { id: "Asia/Singapore", label: "Singapore", city: "Singapore", region: "Asia" },
  { id: "Asia/Shanghai", label: "China", city: "Shanghai / Beijing", region: "Asia" },
  { id: "Asia/Hong_Kong", label: "Hong Kong", city: "Hong Kong", region: "Asia" },
  { id: "Europe/London", label: "United Kingdom", city: "London", region: "UK" },
  { id: "Europe/Paris", label: "Central Europe", city: "Paris / Berlin", region: "Europe" },
  { id: "Europe/Berlin", label: "Germany", city: "Berlin", region: "Europe" },
  { id: "Europe/Moscow", label: "Russia (MSK)", city: "Moscow", region: "Europe" },
  { id: "America/New_York", label: "USA Eastern", city: "New York", region: "USA" },
  { id: "America/Chicago", label: "USA Central", city: "Chicago", region: "USA" },
  { id: "America/Denver", label: "USA Mountain", city: "Denver", region: "USA" },
  { id: "America/Los_Angeles", label: "USA Pacific", city: "Los Angeles", region: "USA" },
  { id: "America/Phoenix", label: "USA Arizona", city: "Phoenix (no DST)", region: "USA" },
  { id: "America/Toronto", label: "Canada Eastern", city: "Toronto", region: "North America" },
  { id: "America/Sao_Paulo", label: "Brazil", city: "São Paulo", region: "South America" },
  { id: "Australia/Sydney", label: "Australia Eastern", city: "Sydney / Melbourne", region: "Australia" },
  { id: "Australia/Perth", label: "Australia Western", city: "Perth", region: "Australia" },
  { id: "Pacific/Auckland", label: "New Zealand", city: "Auckland", region: "Pacific" },
];

export type ZoneParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: string;
  offset: string;
  offsetMinutes: number;
  isDST: boolean | null;
  formatted: string;
  isoLocal: string;
};

export type TimeZoneConversion = {
  instant: Date;
  from: string;
  to: string;
  source: ZoneParts;
  destination: ZoneParts;
  utc: ZoneParts;
  offsetDifferenceMinutes: number;
  offsetDifferenceLabel: string;
  dstNote: string;
  notes: string[];
};

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function readParts(date: Date, timeZone: string): Omit<ZoneParts, "offsetMinutes" | "isDST" | "formatted" | "isoLocal" | "offset"> & { offset: string } {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    timeZoneName: "shortOffset",
  });
  const parts = formatter.formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";

  return {
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
    hour: Number(get("hour")),
    minute: Number(get("minute")),
    second: Number(get("second")),
    weekday: get("weekday"),
    offset: get("timeZoneName") || "GMT",
  };
}

/** Offset of `timeZone` at instant `date`, in milliseconds east of UTC. */
export function getTimeZoneOffsetMs(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((item) => item.type === type)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return asUtc - date.getTime();
}

/**
 * Interpret a wall-clock date/time in an IANA zone as a UTC Date.
 * Iterates to handle DST transitions correctly (no fixed offsets).
 */
export function zonedLocalToUtc(
  date: string,
  time: string,
  timeZone: string,
): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const timeMatch = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(time);
  if (!match || !timeMatch) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(timeMatch[1]);
  const minute = Number(timeMatch[2]);
  const second = Number(timeMatch[3] ?? "0");
  if ([year, month, day, hour, minute, second].some((n) => !Number.isFinite(n))) return null;

  const wallAsUtc = Date.UTC(year, month - 1, day, hour, minute, second);
  let utcMs = wallAsUtc;
  for (let i = 0; i < 4; i += 1) {
    const offset = getTimeZoneOffsetMs(new Date(utcMs), timeZone);
    utcMs = wallAsUtc - offset;
  }

  let result = new Date(utcMs);
  if (Number.isNaN(result.getTime())) return null;

  const check = readParts(result, timeZone);
  const roundTrips = check.year === year && check.month === month && check.day === day
    && check.hour === hour && check.minute === minute;
  if (!roundTrips) {
    // DST gap: apply the pre-transition offset so the time moves forward by the gap
    // (02:30 → 03:30), matching Temporal's "compatible" disambiguation.
    const offsetBefore = getTimeZoneOffsetMs(new Date(wallAsUtc - 86_400_000), timeZone);
    result = new Date(wallAsUtc - offsetBefore);
  }
  // Times inside a DST gap don't exist; the nearest valid instant is returned
  // and convertTimeZones reports the shift.
  return result;
}

function isLikelyDST(date: Date, timeZone: string): boolean | null {
  if (timeZone === "UTC") return false;
  try {
    const january = new Date(Date.UTC(date.getUTCFullYear(), 0, 1, 12));
    const july = new Date(Date.UTC(date.getUTCFullYear(), 6, 1, 12));
    const janOffset = getTimeZoneOffsetMs(january, timeZone);
    const julOffset = getTimeZoneOffsetMs(july, timeZone);
    if (janOffset === julOffset) return false;
    const current = getTimeZoneOffsetMs(date, timeZone);
    // Northern DST: summer offset greater (more east / less west). Southern: opposite.
    const summerOffset = Math.max(janOffset, julOffset);
    return current === summerOffset;
  } catch {
    return null;
  }
}

export function describeZone(date: Date, timeZone: string): ZoneParts {
  const base = readParts(date, timeZone);
  const offsetMinutes = getTimeZoneOffsetMs(date, timeZone) / 60_000;
  const isoLocal = `${base.year}-${pad(base.month)}-${pad(base.day)}T${pad(base.hour)}:${pad(base.minute)}:${pad(base.second)}`;
  const formatted = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    timeZoneName: "shortOffset",
  }).format(date);

  return {
    ...base,
    offset: base.offset,
    offsetMinutes,
    isDST: isLikelyDST(date, timeZone),
    formatted,
    isoLocal,
  };
}

export function formatOffsetMinutes(minutes: number) {
  const sign = minutes >= 0 ? "+" : "-";
  const abs = Math.abs(minutes);
  const h = Math.floor(abs / 60);
  const m = Math.round(abs % 60);
  return `UTC${sign}${pad(h)}:${pad(m)}`;
}

export function convertTimeZones(inputs: {
  date: string;
  time: string;
  from: string;
  to: string;
}): TimeZoneConversion | null {
  const { date, time, from, to } = inputs;
  const instant = zonedLocalToUtc(date, time, from);
  if (!instant) return null;

  const source = describeZone(instant, from);
  const destination = describeZone(instant, to);
  const utc = describeZone(instant, "UTC");
  const offsetDifferenceMinutes = destination.offsetMinutes - source.offsetMinutes;
  const absDiff = Math.abs(offsetDifferenceMinutes);
  const diffH = Math.floor(absDiff / 60);
  const diffM = Math.round(absDiff % 60);
  const aheadBehind = offsetDifferenceMinutes === 0
    ? "same offset"
    : offsetDifferenceMinutes > 0
      ? `${diffH}h${diffM ? ` ${diffM}m` : ""} ahead of source`
      : `${diffH}h${diffM ? ` ${diffM}m` : ""} behind source`;

  const dstBits: string[] = [];
  const enteredWallTime = `${date}T${time.length === 5 ? `${time}:00` : time}`;
  if (source.isoLocal !== enteredWallTime) {
    dstBits.push(`${date} ${time.slice(0, 5)} does not exist in ${from} because clocks jump forward for daylight saving; it was read as ${source.isoLocal.replace("T", " ").slice(0, 16)}`);
  }
  if (source.isDST === true) dstBits.push(`${from} is observing daylight saving at this instant`);
  if (source.isDST === false && from !== "UTC") dstBits.push(`${from} is on standard time at this instant`);
  if (destination.isDST === true) dstBits.push(`${to} is observing daylight saving at this instant`);
  if (destination.isDST === false && to !== "UTC") dstBits.push(`${to} is on standard time at this instant`);
  if (source.isDST !== destination.isDST && source.isDST !== null && destination.isDST !== null) {
    dstBits.push("Source and destination differ in DST status — offsets are taken from IANA rules for this date, not fixed year-round values.");
  }

  return {
    instant,
    from,
    to,
    source,
    destination,
    utc,
    offsetDifferenceMinutes,
    offsetDifferenceLabel: aheadBehind,
    dstNote: dstBits.join(". ") || "Neither zone shows a DST difference for this instant (or the zone does not observe DST).",
    notes: [
      "Conversion uses the browser Intl IANA database — no fixed UTC offsets are assumed for DST zones.",
      "Offsets shown are valid for the selected date and time only; they can change across DST transitions.",
      "Phoenix and similar zones may never observe DST even when nearby regions do.",
    ],
  };
}

export function nowLocalInputs() {
  const now = new Date();
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  return { date, time };
}
