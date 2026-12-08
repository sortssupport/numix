export type LoanRepaymentFrequency = "monthly" | "quarterly" | "annually";

export const LOAN_FREQUENCY_OPTIONS: Array<{
  id: LoanRepaymentFrequency;
  label: string;
  periodsPerYear: number;
  monthsPerPeriod: number;
}> = [
  { id: "monthly", label: "Monthly", periodsPerYear: 12, monthsPerPeriod: 1 },
  { id: "quarterly", label: "Quarterly", periodsPerYear: 4, monthsPerPeriod: 3 },
  { id: "annually", label: "Annually", periodsPerYear: 1, monthsPerPeriod: 12 },
];

export type LoanInputs = {
  principal: number;
  annualRate: number;
  /** Total loan term expressed in whole months. */
  tenureMonths: number;
  frequency: LoanRepaymentFrequency;
  /** Optional extra principal repaid every calendar month; mapped into each repayment period. */
  additionalMonthly: number | null;
  /** ISO date (YYYY-MM-DD) used to estimate the payoff calendar date. */
  startDate: string;
};

export type LoanAmortizationRow = {
  period: number;
  paymentDate: string;
  openingBalance: number;
  payment: number;
  principal: number;
  interest: number;
  extra: number;
  closingBalance: number;
};

export type LoanCalculation = {
  principal: number;
  annualRate: number;
  tenureMonths: number;
  frequency: LoanRepaymentFrequency;
  periodsPerYear: number;
  monthsPerPeriod: number;
  scheduledPeriods: number;
  actualPeriods: number;
  periodRate: number;
  periodicPayment: number;
  additionalPerPeriod: number;
  hasExtraPayments: boolean;
  totalInterest: number;
  totalRepayment: number;
  totalExtra: number;
  payoffDate: string;
  paidOffEarly: boolean;
  schedule: LoanAmortizationRow[];
  assumptions: string[];
};

const roundPaise = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

function frequencyMeta(frequency: LoanRepaymentFrequency) {
  return LOAN_FREQUENCY_OPTIONS.find((item) => item.id === frequency)!;
}

function parseIsoDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year
    || date.getUTCMonth() !== month - 1
    || date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

function addMonthsUtc(date: Date, months: number) {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + months;
  const day = date.getUTCDate();
  const result = new Date(Date.UTC(year, month, 1));
  const lastDay = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate();
  result.setUTCDate(Math.min(day, lastDay));
  return result;
}

function formatIsoDate(date: Date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatLoanDate(iso: string) {
  const date = parseIsoDate(iso);
  if (!date) return iso;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/** Standard amortizing payment for one period. Zero rate → equal principal slices. */
export function calculatePeriodicPayment(principal: number, periodRate: number, periods: number) {
  if (periods <= 0) return 0;
  if (periodRate === 0) return principal / periods;
  const growth = (1 + periodRate) ** periods;
  return principal * periodRate * growth / (growth - 1);
}

export function calculateLoan({
  principal,
  annualRate,
  tenureMonths,
  frequency,
  additionalMonthly,
  startDate,
}: LoanInputs): LoanCalculation | null {
  const start = parseIsoDate(startDate);
  const meta = frequencyMeta(frequency);
  const extraMonthly = additionalMonthly ?? 0;

  if (
    !start
    || !Number.isFinite(principal)
    || !Number.isFinite(annualRate)
    || !Number.isFinite(tenureMonths)
    || !Number.isFinite(extraMonthly)
    || principal <= 0
    || annualRate < 0
    || !Number.isInteger(tenureMonths)
    || tenureMonths < meta.monthsPerPeriod
    || tenureMonths % meta.monthsPerPeriod !== 0
    || extraMonthly < 0
  ) {
    return null;
  }

  const scheduledPeriods = tenureMonths / meta.monthsPerPeriod;
  const periodRate = annualRate / 100 / meta.periodsPerYear;
  const exactPayment = calculatePeriodicPayment(principal, periodRate, scheduledPeriods);
  const periodicPayment = roundPaise(exactPayment);
  const additionalPerPeriod = roundPaise(extraMonthly * meta.monthsPerPeriod);
  const hasExtraPayments = additionalPerPeriod > 0;

  let balance = roundPaise(principal);
  const schedule: LoanAmortizationRow[] = [];
  const hardCap = Math.max(scheduledPeriods, 1) + 600;

  for (let period = 1; period <= hardCap && balance > 0; period += 1) {
    const openingBalance = balance;
    const interest = roundPaise(openingBalance * periodRate);
    const dueWithInterest = roundPaise(openingBalance + interest);
    const plannedPayment = roundPaise(periodicPayment + additionalPerPeriod);
    const isFinalScheduled = !hasExtraPayments && period === scheduledPeriods;
    const payment = (isFinalScheduled || dueWithInterest <= plannedPayment)
      ? dueWithInterest
      : plannedPayment;
    const interestPortion = Math.min(interest, payment);
    const principalPortion = roundPaise(payment - interestPortion);
    const regularTowardPrincipal = Math.max(0, roundPaise(Math.min(principalPortion, Math.max(0, periodicPayment - interestPortion))));
    const extra = roundPaise(Math.max(0, principalPortion - regularTowardPrincipal));
    balance = Math.max(0, roundPaise(openingBalance - principalPortion));
    const paymentDate = formatIsoDate(addMonthsUtc(start, period * meta.monthsPerPeriod));

    schedule.push({
      period,
      paymentDate,
      openingBalance,
      payment: roundPaise(payment),
      principal: principalPortion,
      interest: interestPortion,
      extra,
      closingBalance: balance,
    });

    if (!hasExtraPayments && period >= scheduledPeriods) break;
  }

  if (schedule.length === 0) return null;

  const totalInterest = roundPaise(schedule.reduce((sum, row) => sum + row.interest, 0));
  const totalRepayment = roundPaise(schedule.reduce((sum, row) => sum + row.payment, 0));
  const totalExtra = roundPaise(schedule.reduce((sum, row) => sum + row.extra, 0));
  const actualPeriods = schedule.length;
  const payoffDate = schedule[schedule.length - 1].paymentDate;
  const paidOffEarly = actualPeriods < scheduledPeriods;

  const assumptions = [
    `Periodic interest rate = annual rate ÷ ${meta.periodsPerYear} (nominal APR / n for ${meta.label.toLowerCase()} repayments).`,
    annualRate === 0
      ? "Zero-interest loan: each installment is an equal share of principal with no interest component."
      : `Scheduled installment uses PMT = P × r × (1 + r)^n ÷ ((1 + r)^n − 1) with n = ${scheduledPeriods} ${meta.label.toLowerCase()} periods.`,
    hasExtraPayments
      ? `Additional monthly repayment of the entered amount is applied as ₹${additionalPerPeriod.toFixed(2)} extra principal within each ${meta.label.toLowerCase()} installment (${meta.monthsPerPeriod} × monthly extra).`
      : "No additional monthly repayment was included.",
    "Amounts are rounded to the nearest paise each period. The final installment is adjusted so the closing balance reaches zero.",
    "Payoff date assumes the first repayment falls one full repayment period after the chosen start date.",
    "Fees, taxes, payment holidays and rate changes are not modelled.",
  ];

  return {
    principal: roundPaise(principal),
    annualRate,
    tenureMonths,
    frequency,
    periodsPerYear: meta.periodsPerYear,
    monthsPerPeriod: meta.monthsPerPeriod,
    scheduledPeriods,
    actualPeriods,
    periodRate,
    periodicPayment,
    additionalPerPeriod,
    hasExtraPayments,
    totalInterest,
    totalRepayment,
    totalExtra,
    payoffDate,
    paidOffEarly,
    schedule,
    assumptions,
  };
}

export function formatLoanRupees(value: number, fractionDigits = 2) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

export function buildLoanCsv(calculation: LoanCalculation) {
  const header = [
    "Period",
    "Payment date",
    "Opening balance",
    "Payment",
    "Principal",
    "Interest",
    "Extra principal",
    "Closing balance",
  ];
  const lines = calculation.schedule.map((row) => [
    row.period,
    row.paymentDate,
    row.openingBalance.toFixed(2),
    row.payment.toFixed(2),
    row.principal.toFixed(2),
    row.interest.toFixed(2),
    row.extra.toFixed(2),
    row.closingBalance.toFixed(2),
  ].join(","));
  return `${header.join(",")}\n${lines.join("\n")}\n`;
}

export function todayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
