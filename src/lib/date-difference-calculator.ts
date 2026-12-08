export type CalendarDate = {
  year: number;
  month: number;
  day: number;
};

export type DateCalcMode = "difference" | "add" | "subtract";

export type DateBreakdown = {
  years: number;
  months: number;
  days: number;
  totalMonths: number;
};

export type DateDifferenceResult = {
  mode: "difference";
  start: CalendarDate;
  end: CalendarDate;
  startIso: string;
  endIso: string;
  includeEndDate: boolean;
  reversed: boolean;
  totalDays: number;
  totalWeeks: number;
  remainingDaysAfterWeeks: number;
  breakdown: DateBreakdown;
  weekdays: number;
  weekendDays: number;
  businessDays: number;
  businessDaysEnabled: boolean;
  notes: string[];
};

export type DateShiftResult = {
  mode: "add" | "subtract";
  base: CalendarDate;
  baseIso: string;
  years: number;
  months: number;
  days: number;
  result: CalendarDate;
  resultIso: string;
  resultWeekday: string;
  notes: string[];
};

export type DateCalculation = DateDifferenceResult | DateShiftResult;

const MS_PER_DAY = 86_400_000;
const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

function daysInMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function isLeapYear(year: number) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function makeUtcDate({ year, month, day }: CalendarDate) {
  return new Date(Date.UTC(year, month - 1, day));
}

function dayNumber(date: CalendarDate) {
  return makeUtcDate(date).getTime() / MS_PER_DAY;
}

function compareDates(left: CalendarDate, right: CalendarDate) {
  return dayNumber(left) - dayNumber(right);
}

export function toIsoDate({ year, month, day }: CalendarDate) {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function parseIsoDate(value: string): CalendarDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return null;
  return { year, month, day };
}

export function formatDisplayDate(iso: string) {
  const date = parseIsoDate(iso);
  if (!date) return iso;
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(makeUtcDate(date));
}

export function todayIsoDate() {
  const now = new Date();
  return toIsoDate({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  });
}

function addCalendarDays(date: CalendarDate, amount: number): CalendarDate {
  const next = makeUtcDate(date);
  next.setUTCDate(next.getUTCDate() + amount);
  return {
    year: next.getUTCFullYear(),
    month: next.getUTCMonth() + 1,
    day: next.getUTCDate(),
  };
}

function addCalendarMonths(date: CalendarDate, amount: number): CalendarDate {
  const monthIndex = date.year * 12 + (date.month - 1) + amount;
  const year = Math.floor(monthIndex / 12);
  const month = ((monthIndex % 12) + 12) % 12 + 1;
  return {
    year,
    month,
    day: Math.min(date.day, daysInMonth(year, month)),
  };
}

export function shiftCalendarDate(
  date: CalendarDate,
  years: number,
  months: number,
  days: number,
  direction: 1 | -1,
): CalendarDate {
  let result = date;
  result = addCalendarMonths(result, direction * (years * 12 + months));
  result = addCalendarDays(result, direction * days);
  return result;
}

function weekdayIndex(date: CalendarDate) {
  return makeUtcDate(date).getUTCDay();
}

function isWeekend(date: CalendarDate) {
  const day = weekdayIndex(date);
  return day === 0 || day === 6;
}

/** Calendar Y/M/D span from earlier to later date (later exclusive of borrowing logic like age). */
function calendarBreakdown(earlier: CalendarDate, later: CalendarDate): DateBreakdown {
  let years = later.year - earlier.year;
  let months = later.month - earlier.month;
  let days = later.day - earlier.day;

  if (days < 0) {
    months -= 1;
    const previousMonth = later.month === 1
      ? { year: later.year - 1, month: 12 }
      : { year: later.year, month: later.month - 1 };
    days += daysInMonth(previousMonth.year, previousMonth.month);
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return {
    years,
    months,
    days,
    totalMonths: years * 12 + months,
  };
}

function countDayTypes(earlier: CalendarDate, later: CalendarDate, includeEndDate: boolean) {
  const startNum = dayNumber(earlier);
  const endNum = dayNumber(later);
  const lastNum = includeEndDate ? endNum : endNum - 1;

  let weekdays = 0;
  let weekendDays = 0;

  if (lastNum >= startNum) {
    for (let n = startNum; n <= lastNum; n += 1) {
      const date = addCalendarDays(earlier, n - startNum);
      if (isWeekend(date)) weekendDays += 1;
      else weekdays += 1;
    }
  }

  return { weekdays, weekendDays, businessDays: weekdays };
}

export function calculateDateDifference(inputs: {
  startIso: string;
  endIso: string;
  includeEndDate: boolean;
  businessDaysEnabled: boolean;
}): DateDifferenceResult | null {
  const start = parseIsoDate(inputs.startIso);
  const end = parseIsoDate(inputs.endIso);
  if (!start || !end) return null;

  const reversed = compareDates(end, start) < 0;
  const earlier = reversed ? end : start;
  const later = reversed ? start : end;
  const exclusiveDays = Math.abs(dayNumber(later) - dayNumber(earlier));
  const totalDays = inputs.includeEndDate ? exclusiveDays + 1 : exclusiveDays;
  const breakdown = inputs.includeEndDate
    ? calendarBreakdown(earlier, addCalendarDays(later, 1))
    : calendarBreakdown(earlier, later);

  const dayTypes = countDayTypes(earlier, later, inputs.includeEndDate);

  const notes = [
    inputs.includeEndDate
      ? "Total days include both the start date and the end date."
      : "Total days count the gap between the dates and exclude the end date.",
    "Years, months and days use calendar month lengths and leap years (UTC calendar dates).",
    "Weekdays are Monday–Friday. Weekend days are Saturday and Sunday.",
    inputs.businessDaysEnabled
      ? "Business days count Monday–Friday only. Public holidays and regional working-day rules are not applied."
      : "Business-day counting is turned off; enable it to see Monday–Friday totals.",
    reversed ? "The end date is earlier than the start date; totals use the absolute span." : "Dates are ordered from start to end.",
  ];

  return {
    mode: "difference",
    start,
    end,
    startIso: toIsoDate(start),
    endIso: toIsoDate(end),
    includeEndDate: inputs.includeEndDate,
    reversed,
    totalDays,
    totalWeeks: Math.floor(totalDays / 7),
    remainingDaysAfterWeeks: totalDays % 7,
    breakdown,
    weekdays: dayTypes.weekdays,
    weekendDays: dayTypes.weekendDays,
    businessDays: dayTypes.businessDays,
    businessDaysEnabled: inputs.businessDaysEnabled,
    notes,
  };
}

export function calculateDateShift(inputs: {
  mode: "add" | "subtract";
  baseIso: string;
  years: number;
  months: number;
  days: number;
}): DateShiftResult | null {
  const base = parseIsoDate(inputs.baseIso);
  if (!base) return null;
  if (
    ![inputs.years, inputs.months, inputs.days].every((value) => Number.isFinite(value) && value >= 0 && Number.isInteger(value))
  ) {
    return null;
  }

  const direction: 1 | -1 = inputs.mode === "add" ? 1 : -1;
  const result = shiftCalendarDate(base, inputs.years, inputs.months, inputs.days, direction);
  const resultIso = toIsoDate(result);

  const notes = [
    inputs.mode === "add"
      ? "Months are added on the calendar; if the target month is shorter, the day is clamped to the last valid date (for example 31 January + 1 month → 28 or 29 February)."
      : "Months are subtracted on the calendar with the same end-of-month clamping rules as addition.",
    "Leap years are handled with the Gregorian calendar (UTC date parts).",
    "No time-of-day or time zone conversion is applied beyond calendar dates.",
  ];

  return {
    mode: inputs.mode,
    base,
    baseIso: toIsoDate(base),
    years: inputs.years,
    months: inputs.months,
    days: inputs.days,
    result,
    resultIso,
    resultWeekday: WEEKDAY_NAMES[weekdayIndex(result)],
    notes,
  };
}

export { isLeapYear, daysInMonth };
