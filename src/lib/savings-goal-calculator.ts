export type SavingsGoalInputs = {
  target: number;
  current: number;
  monthlyContribution: number;
  /** Optional annual interest rate percent. 0 or null = no interest. */
  annualRatePercent: number | null;
};

export type SavingsGoalCalculation = {
  target: number;
  current: number;
  monthlyContribution: number;
  annualRatePercent: number;
  remaining: number;
  progressPercent: number;
  months: number;
  yearsLabel: string;
  projectedBalance: number;
  alreadyReached: boolean;
  steps: Array<{ label: string; detail: string }>;
  notes: string[];
};

const roundMoney = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

export function formatMoneyPlain(value: number) {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(value);
}

export function calculateSavingsGoal(inputs: SavingsGoalInputs): SavingsGoalCalculation | null {
  const {
    target,
    current,
    monthlyContribution,
    annualRatePercent,
  } = inputs;

  if (
    !Number.isFinite(target)
    || !Number.isFinite(current)
    || !Number.isFinite(monthlyContribution)
    || target <= 0
    || current < 0
    || monthlyContribution < 0
  ) {
    return null;
  }

  const rate = annualRatePercent === null || !Number.isFinite(annualRatePercent)
    ? 0
    : annualRatePercent;
  if (rate < 0) return null;

  const remaining = Math.max(0, roundMoney(target - current));
  const progressPercent = Math.min(100, roundMoney((current / target) * 100));
  const monthlyRate = rate / 1200;

  if (current >= target) {
    return {
      target: roundMoney(target),
      current: roundMoney(current),
      monthlyContribution: roundMoney(monthlyContribution),
      annualRatePercent: rate,
      remaining: 0,
      progressPercent: 100,
      months: 0,
      yearsLabel: "Goal already reached",
      projectedBalance: roundMoney(current),
      alreadyReached: true,
      steps: [
        { label: "Progress", detail: `${formatMoneyPlain(current)} already meets or exceeds ${formatMoneyPlain(target)}.` },
      ],
      notes: [
        "Estimate only. Actual returns vary with fees, taxes and rate changes.",
        "All values stay in browser memory and are never stored.",
      ],
    };
  }

  if (monthlyContribution === 0 && monthlyRate === 0) {
    return null;
  }

  let balance = current;
  let months = 0;
  const maxMonths = 12_000;

  while (balance < target && months < maxMonths) {
    if (monthlyRate > 0) {
      balance = balance * (1 + monthlyRate);
    }
    balance += monthlyContribution;
    months += 1;
  }

  if (balance < target) {
    return null;
  }

  const years = months / 12;
  const yearsLabel = months < 12
    ? `${months} month${months === 1 ? "" : "s"}`
    : `${months} months (~${formatMoneyPlain(years)} years)`;

  return {
    target: roundMoney(target),
    current: roundMoney(current),
    monthlyContribution: roundMoney(monthlyContribution),
    annualRatePercent: rate,
    remaining,
    progressPercent,
    months,
    yearsLabel,
    projectedBalance: roundMoney(balance),
    alreadyReached: false,
    steps: [
      { label: "Remaining", detail: `${formatMoneyPlain(target)} − ${formatMoneyPlain(current)} = ${formatMoneyPlain(remaining)}` },
      {
        label: "Monthly model",
        detail: rate > 0
          ? `Each month: balance × (1 + ${rate}%/12) + ${formatMoneyPlain(monthlyContribution)}`
          : `Each month: balance + ${formatMoneyPlain(monthlyContribution)} (no interest)`,
      },
      { label: "Estimate", detail: `Goal reached in ${months} month${months === 1 ? "" : "s"} with projected balance ${formatMoneyPlain(balance)}.` },
    ],
    notes: [
      "Interest is applied monthly before the contribution (end-of-month contribution style).",
      "Estimate only — not investment advice. Rates and contributions are assumed constant.",
      "Values stay in memory only. Nothing is saved or sent to a server.",
    ],
  };
}
