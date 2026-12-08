export type InterestTimeUnit = "days" | "months" | "years";
export type InterestPurpose = "investment" | "borrowing";

/**
 * Day-count convention used by this calculator:
 * - Years are used as entered.
 * - Months convert as months ÷ 12.
 * - Days convert as days ÷ 365 (Actual/365).
 *
 * Leap days are not weighted separately. This is not an Actual/360 or
 * 30/360 commercial bank convention. Compounding is never applied.
 */
export const DAY_COUNT_CONVENTION = {
  id: "actual-365",
  label: "Actual/365",
  daysPerYear: 365,
  monthsPerYear: 12,
  description:
    "Time in years = days ÷ 365, or months ÷ 12, or years as entered. Leap days are not given special weight. Compounding is excluded.",
} as const;

export type SimpleInterestInputs = {
  principal: number;
  annualRate: number;
  timeValue: number;
  timeUnit: InterestTimeUnit;
  purpose: InterestPurpose;
};

export type SimpleInterestCalculation = {
  principal: number;
  annualRate: number;
  timeValue: number;
  timeUnit: InterestTimeUnit;
  purpose: InterestPurpose;
  timeInYears: number;
  effectivePeriodLabel: string;
  interest: number;
  totalAmount: number;
  formula: string;
  steps: string[];
  dayCountConvention: typeof DAY_COUNT_CONVENTION;
};

const roundPaise = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

const formatNumber = (value: number, maximumFractionDigits = 6) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits }).format(value);

export function timeToYears(timeValue: number, timeUnit: InterestTimeUnit) {
  if (timeUnit === "years") return timeValue;
  if (timeUnit === "months") return timeValue / DAY_COUNT_CONVENTION.monthsPerYear;
  return timeValue / DAY_COUNT_CONVENTION.daysPerYear;
}

export function describeEffectivePeriod(timeValue: number, timeUnit: InterestTimeUnit, timeInYears: number) {
  const unitLabel = timeUnit === "days" ? "day" : timeUnit === "months" ? "month" : "year";
  const plural = timeValue === 1 ? unitLabel : `${unitLabel}s`;
  return `${formatNumber(timeValue)} ${plural} (= ${formatNumber(timeInYears, 6)} year${timeInYears === 1 ? "" : "s"} under ${DAY_COUNT_CONVENTION.label})`;
}

export function calculateSimpleInterest({
  principal,
  annualRate,
  timeValue,
  timeUnit,
  purpose,
}: SimpleInterestInputs): SimpleInterestCalculation | null {
  if (
    !Number.isFinite(principal)
    || !Number.isFinite(annualRate)
    || !Number.isFinite(timeValue)
    || principal < 0
    || annualRate < 0
    || timeValue < 0
    || (timeUnit !== "days" && timeUnit !== "months" && timeUnit !== "years")
    || (purpose !== "investment" && purpose !== "borrowing")
  ) {
    return null;
  }

  const timeInYears = timeToYears(timeValue, timeUnit);
  const interest = roundPaise(principal * annualRate * timeInYears / 100);
  const totalAmount = roundPaise(principal + interest);
  const effectivePeriodLabel = describeEffectivePeriod(timeValue, timeUnit, timeInYears);
  const interestVerb = purpose === "investment" ? "earned" : "payable";

  const conversionStep = timeUnit === "years"
    ? `Time in years (T) = ${formatNumber(timeValue)}`
    : timeUnit === "months"
      ? `Time in years (T) = ${formatNumber(timeValue)} ÷ 12 = ${formatNumber(timeInYears, 6)}`
      : `Time in years (T) = ${formatNumber(timeValue)} ÷ 365 = ${formatNumber(timeInYears, 6)}`;

  return {
    principal: roundPaise(principal),
    annualRate,
    timeValue,
    timeUnit,
    purpose,
    timeInYears,
    effectivePeriodLabel,
    interest,
    totalAmount,
    formula: "Simple Interest = (Principal × Rate × Time) ÷ 100",
    steps: [
      conversionStep,
      `SI = (${formatNumber(principal, 2)} × ${formatNumber(annualRate)} × ${formatNumber(timeInYears, 6)}) ÷ 100`,
      `SI = ${formatNumber(interest, 2)} (${interestVerb})`,
      `Total amount = Principal + Interest = ${formatNumber(principal, 2)} + ${formatNumber(interest, 2)} = ${formatNumber(totalAmount, 2)}`,
    ],
    dayCountConvention: DAY_COUNT_CONVENTION,
  };
}

export function formatInterestRupees(value: number, fractionDigits = 2) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}
