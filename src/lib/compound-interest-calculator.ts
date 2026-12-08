export type CompoundFrequency = "yearly" | "half-yearly" | "quarterly" | "monthly" | "daily";
export type ContributionTiming = "beginning" | "end";

export const COMPOUND_FREQUENCY_OPTIONS: Array<{ id: CompoundFrequency; label: string; periodsPerYear: number }> = [
  { id: "yearly", label: "Annually", periodsPerYear: 1 },
  { id: "half-yearly", label: "Half-yearly", periodsPerYear: 2 },
  { id: "quarterly", label: "Quarterly", periodsPerYear: 4 },
  { id: "monthly", label: "Monthly", periodsPerYear: 12 },
  { id: "daily", label: "Daily", periodsPerYear: 365 },
];

export type CompoundInterestInputs = {
  principal: number;
  annualRate: number;
  years: number;
  compoundingFrequency: CompoundFrequency;
  contribution: number | null;
  contributionFrequency: CompoundFrequency;
  contributionTiming: ContributionTiming;
};

export type YearGrowthRow = {
  year: number;
  totalInvested: number;
  interestEarned: number;
  balance: number;
};

export type CompoundInterestCalculation = {
  principal: number;
  annualRate: number;
  years: number;
  compoundingFrequency: CompoundFrequency;
  compoundsPerYear: number;
  contribution: number;
  contributionFrequency: CompoundFrequency;
  contributionsPerYear: number;
  contributionTiming: ContributionTiming;
  hasContributions: boolean;
  totalInvested: number;
  interestEarned: number;
  finalValue: number;
  growthPercent: number;
  yearTable: YearGrowthRow[];
  assumptions: string[];
  formulaSummary: string;
};

const roundPaise = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

function periodsPerYear(frequency: CompoundFrequency) {
  const match = COMPOUND_FREQUENCY_OPTIONS.find((item) => item.id === frequency);
  return match?.periodsPerYear ?? 1;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const next = x % y;
    x = y;
    y = next;
  }
  return x || 1;
}

function lcm(a: number, b: number) {
  return Math.abs(a * b) / gcd(a, b);
}

/**
 * Simulate compound growth on a unified tick grid so contribution frequency
 * and compounding frequency can differ. Interest is applied only on
 * compounding ticks using nominal APR / n. Contributions are added at the
 * beginning or end of each contribution period.
 */
export function calculateCompoundInterest({
  principal,
  annualRate,
  years,
  compoundingFrequency,
  contribution,
  contributionFrequency,
  contributionTiming,
}: CompoundInterestInputs): CompoundInterestCalculation | null {
  if (
    !Number.isFinite(principal)
    || !Number.isFinite(annualRate)
    || !Number.isFinite(years)
    || principal < 0
    || annualRate < 0
    || years <= 0
    || (contribution !== null && (!Number.isFinite(contribution) || contribution < 0))
  ) {
    return null;
  }

  const compoundsPerYear = periodsPerYear(compoundingFrequency);
  const contributionsPerYear = periodsPerYear(contributionFrequency);
  const recurring = contribution ?? 0;
  const hasContributions = recurring > 0;

  const ticksPerYear = lcm(compoundsPerYear, hasContributions ? contributionsPerYear : compoundsPerYear);
  const compoundEvery = ticksPerYear / compoundsPerYear;
  const contributeEvery = hasContributions ? ticksPerYear / contributionsPerYear : 0;
  const totalTicks = Math.round(years * ticksPerYear);
  const simulatedYears = totalTicks / ticksPerYear;
  const ratePerCompound = annualRate / 100 / compoundsPerYear;

  let balance = principal;
  let invested = principal;
  const yearTable: YearGrowthRow[] = [];

  // Unified tick grid: for each tick interval, beginning contributions are
  // added at the start, interest on compounding boundaries, then end contributions.
  // This matches ordinary annuity (end) and annuity-due (beginning) when frequencies align.
  for (let tick = 1; tick <= totalTicks; tick += 1) {
    if (
      hasContributions
      && contributionTiming === "beginning"
      && (tick - 1) % contributeEvery === 0
    ) {
      balance = roundPaise(balance + recurring);
      invested = roundPaise(invested + recurring);
    }

    if (tick % compoundEvery === 0) {
      balance = roundPaise(balance * (1 + ratePerCompound));
    }

    if (
      hasContributions
      && contributionTiming === "end"
      && tick % contributeEvery === 0
    ) {
      balance = roundPaise(balance + recurring);
      invested = roundPaise(invested + recurring);
    }

    if (tick % ticksPerYear === 0) {
      const year = tick / ticksPerYear;
      yearTable.push({
        year,
        totalInvested: invested,
        interestEarned: roundPaise(balance - invested),
        balance: roundPaise(balance),
      });
    }
  }

  // If duration is not a whole number of years, still record the final state.
  if (yearTable.length === 0 || yearTable[yearTable.length - 1]?.year !== years) {
    const lastYear = Number(years.toFixed(4));
    const already = yearTable.some((row) => Math.abs(row.year - lastYear) < 1e-9);
    if (!already) {
      yearTable.push({
        year: lastYear,
        totalInvested: invested,
        interestEarned: roundPaise(balance - invested),
        balance: roundPaise(balance),
      });
    }
  }

  const finalValue = roundPaise(balance);
  const totalInvested = roundPaise(invested);
  const interestEarned = roundPaise(finalValue - totalInvested);
  const growthPercent = totalInvested === 0
    ? 0
    : roundPaise(interestEarned / totalInvested * 100);

  const compoundLabel = COMPOUND_FREQUENCY_OPTIONS.find((item) => item.id === compoundingFrequency)?.label ?? compoundingFrequency;
  const contributionLabel = COMPOUND_FREQUENCY_OPTIONS.find((item) => item.id === contributionFrequency)?.label ?? contributionFrequency;

  const assumptions = [
    `Nominal annual rate is divided evenly across ${compoundsPerYear} compounding period${compoundsPerYear === 1 ? "" : "s"} per year (APR / n, compounded ${compoundLabel.toLowerCase()}).`,
    "Daily compounding uses 365 periods per year (not 365.25).",
    simulatedYears === years
      ? "Duration is converted into whole ticks on a grid that reconciles compounding and contribution frequencies."
      : `The entered ${years}-year term is not a whole number of periods, so it was simulated as ${Number(simulatedYears.toFixed(4))} years.`,
    hasContributions
      ? `Recurring contributions of the entered amount are added ${contributionTiming === "beginning" ? "at the beginning" : "at the end"} of each ${contributionLabel.toLowerCase()} contribution period.`
      : "No recurring contributions were included.",
    "Fees, taxes, withdrawals and rate changes are not modelled.",
    "Balances are rounded half-up to the nearest paise at each interest and contribution step.",
  ];

  const formulaSummary = hasContributions
    ? `Initial deposit compounds as A = P(1 + r/n)^(nt). Recurring contributions are projected on the same timeline with ${contributionTiming === "beginning" ? "beginning-of-period" : "end-of-period"} timing.`
    : "A = P(1 + r/n)^(nt), where P is principal, r is annual rate as a decimal, n is compounding periods per year, and t is time in years.";

  return {
    principal: roundPaise(principal),
    annualRate,
    years,
    compoundingFrequency,
    compoundsPerYear,
    contribution: recurring,
    contributionFrequency,
    contributionsPerYear,
    contributionTiming,
    hasContributions,
    totalInvested,
    interestEarned,
    finalValue,
    growthPercent,
    yearTable,
    assumptions,
    formulaSummary,
  };
}

/** Closed-form check helper for single-deposit cases (no contributions). */
export function futureValueSingleDeposit(principal: number, annualRatePercent: number, years: number, compoundsPerYear: number) {
  const rate = annualRatePercent / 100;
  return principal * (1 + rate / compoundsPerYear) ** (compoundsPerYear * years);
}

export function formatCompoundRupees(value: number, fractionDigits = 2) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}
