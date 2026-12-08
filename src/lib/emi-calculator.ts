export type EmiInputs = {
  loanAmount: number;
  annualRate: number;
  tenureMonths: number;
  processingFee: number;
};

export type AmortizationRow = {
  month: number;
  openingBalance: number;
  emi: number;
  principal: number;
  interest: number;
  closingBalance: number;
};

export type EmiCalculation = {
  monthlyEmi: number;
  totalInterest: number;
  totalRepayment: number;
  totalOutflow: number;
  schedule: AmortizationRow[];
};

const roundPaise = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

export function calculateEmi({
  loanAmount,
  annualRate,
  tenureMonths,
  processingFee,
}: EmiInputs): EmiCalculation | null {
  if (
    !Number.isFinite(loanAmount)
    || !Number.isFinite(annualRate)
    || !Number.isFinite(tenureMonths)
    || !Number.isFinite(processingFee)
    || loanAmount <= 0
    || annualRate < 0
    || !Number.isInteger(tenureMonths)
    || tenureMonths < 1
    || processingFee < 0
  ) {
    return null;
  }

  const monthlyRate = annualRate / 1200;
  const exactEmi = monthlyRate === 0
    ? loanAmount / tenureMonths
    : loanAmount * monthlyRate * (1 + monthlyRate) ** tenureMonths
      / ((1 + monthlyRate) ** tenureMonths - 1);
  const regularEmi = roundPaise(exactEmi);
  let balance = roundPaise(loanAmount);
  const schedule: AmortizationRow[] = [];

  for (let month = 1; month <= tenureMonths; month += 1) {
    const openingBalance = balance;
    const interest = roundPaise(openingBalance * monthlyRate);
    const isFinalMonth = month === tenureMonths;
    const principal = isFinalMonth
      ? openingBalance
      : Math.min(openingBalance, roundPaise(regularEmi - interest));
    const emi = roundPaise(principal + interest);
    balance = Math.max(0, roundPaise(openingBalance - principal));
    schedule.push({
      month,
      openingBalance,
      emi,
      principal,
      interest,
      closingBalance: balance,
    });
  }

  const totalInterest = roundPaise(schedule.reduce((total, row) => total + row.interest, 0));
  const totalRepayment = roundPaise(schedule.reduce((total, row) => total + row.emi, 0));

  return {
    monthlyEmi: regularEmi,
    totalInterest,
    totalRepayment,
    totalOutflow: roundPaise(totalRepayment + processingFee),
    schedule,
  };
}

export function formatIndianRupees(value: number, fractionDigits = 0) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}
