export type CalendarDate = {
  year: number;
  month: number;
  day: number;
};

export type AgeBreakdown = {
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  totalWeeks: number;
  totalDays: number;
};

export type AgeCalculation =
  | {
      ok: true;
      currentAge: AgeBreakdown;
      nextBirthday: string;
      daysUntilNextBirthday: number;
      customAge?: AgeBreakdown;
    }
  | { ok: false; error: string };

const millisecondsPerDay = 86_400_000;

function makeUtcDate({ year, month, day }: CalendarDate) {
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  return date;
}

function dayNumber(date: CalendarDate) {
  return makeUtcDate(date).getTime() / millisecondsPerDay;
}

function compareDates(left: CalendarDate, right: CalendarDate) {
  return dayNumber(left) - dayNumber(right);
}

function daysInMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function parseCalendarDate(value: string): CalendarDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return null;
  return { year, month, day };
}

function isLeapYear(year: number) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function birthdayInYear(birthDate: CalendarDate, year: number): CalendarDate {
  if (birthDate.month === 2 && birthDate.day === 29 && !isLeapYear(year)) {
    return { year, month: 2, day: 28 };
  }
  return { ...birthDate, year };
}

function addCalendarMonths(date: CalendarDate, amount: number): CalendarDate {
  const monthIndex = date.year * 12 + date.month - 1 + amount;
  const year = Math.floor(monthIndex / 12);
  const month = ((monthIndex % 12) + 12) % 12 + 1;
  return {
    year,
    month,
    day: Math.min(date.day, daysInMonth(year, month)),
  };
}

function toDateString({ year, month, day }: CalendarDate) {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function ageOn(birthDate: CalendarDate, asOfDate: CalendarDate): AgeBreakdown | null {
  if (compareDates(asOfDate, birthDate) < 0) return null;

  let years = asOfDate.year - birthDate.year;
  if (compareDates(asOfDate, birthdayInYear(birthDate, birthDate.year + years)) < 0) years -= 1;

  const yearAnchor = birthdayInYear(birthDate, birthDate.year + years);
  let months = Math.min(11, (asOfDate.year - yearAnchor.year) * 12 + asOfDate.month - yearAnchor.month);
  let monthAnchor = addCalendarMonths(
    { year: yearAnchor.year, month: birthDate.month, day: birthDate.day },
    months,
  );
  if (compareDates(monthAnchor, asOfDate) > 0) {
    months -= 1;
    monthAnchor = addCalendarMonths(
      { year: yearAnchor.year, month: birthDate.month, day: birthDate.day },
      months,
    );
  }

  const totalDays = compareDates(asOfDate, birthDate);
  const days = compareDates(asOfDate, monthAnchor);
  const totalMonths = years * 12 + months;
  return {
    years,
    months,
    days,
    totalMonths,
    totalWeeks: Math.floor(totalDays / 7),
    totalDays,
  };
}

export function calculateAge(
  birthDateValue: string,
  todayValue: string,
  customDateValue = "",
): AgeCalculation {
  const birthDate = parseCalendarDate(birthDateValue);
  const today = parseCalendarDate(todayValue);
  if (!birthDate) return { ok: false, error: "Enter a valid date of birth." };
  if (!today) return { ok: false, error: "The current date could not be determined. Try again." };
  if (compareDates(birthDate, today) > 0) {
    return { ok: false, error: "Date of birth cannot be in the future." };
  }

  const currentAge = ageOn(birthDate, today);
  if (!currentAge) return { ok: false, error: "Date of birth must be on or before today." };

  const currentYearBirthday = birthdayInYear(birthDate, today.year);
  const nextBirthday = compareDates(currentYearBirthday, today) >= 0
    ? currentYearBirthday
    : birthdayInYear(birthDate, today.year + 1);

  let customAge: AgeBreakdown | undefined;
  if (customDateValue) {
    const customDate = parseCalendarDate(customDateValue);
    if (!customDate) return { ok: false, error: "Enter a valid custom date." };
    customAge = ageOn(birthDate, customDate) ?? undefined;
    if (!customAge) return { ok: false, error: "The custom date must be on or after the date of birth." };
  }

  return {
    ok: true,
    currentAge,
    nextBirthday: toDateString(nextBirthday),
    daysUntilNextBirthday: compareDates(nextBirthday, today),
    customAge,
  };
}
