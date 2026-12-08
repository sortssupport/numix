export type SalaryMode = "simplified" | "detailed";

export type SalaryInputs = {
  mode: SalaryMode;
  annualCtc: number;
  basic: number;
  hra: number;
  specialAllowance: number;
  otherAllowances: number;
  variablePay: number | null;
  employeePf: number;
  employerPf: number;
  otherEmployerContributions: number;
  professionalTax: number;
  otherDeductions: number;
  estimatedMonthlyTax: number | null;
};

export type SalaryCalculation = {
  monthlyGross: number;
  annualGross: number;
  monthlyEmployeeDeductions: number;
  annualEmployeeDeductions: number;
  monthlyTakeHome: number;
  annualTakeHome: number;
  monthlyEmployerContributions: number;
  annualEmployerContributions: number;
  annualCtc: number;
  monthlyVariablePay: number;
  monthlyEstimatedTax: number;
  hasVariablePay: boolean;
  hasEstimatedTax: boolean;
  employerBreakdown: Array<{ label: string; monthly: number; annual: number }>;
  employeeDeductionBreakdown: Array<{ label: string; monthly: number; annual: number }>;
  grossBreakdown: Array<{ label: string; monthly: number; annual: number }>;
};

const roundPaise = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

const annualize = (monthly: number) => roundPaise(monthly * 12);

function isNonNegativeFinite(value: number) {
  return Number.isFinite(value) && value >= 0;
}

export function calculateSalary(inputs: SalaryInputs): SalaryCalculation | null {
  const {
    mode,
    annualCtc,
    basic,
    hra,
    specialAllowance,
    otherAllowances,
    variablePay,
    employeePf,
    employerPf,
    otherEmployerContributions,
    professionalTax,
    otherDeductions,
    estimatedMonthlyTax,
  } = inputs;

  const required = [
    employeePf,
    employerPf,
    otherEmployerContributions,
    professionalTax,
    otherDeductions,
  ];

  if (mode === "simplified") {
    if (!isNonNegativeFinite(annualCtc) || !required.every(isNonNegativeFinite)) return null;
  } else {
    if (
      ![basic, hra, specialAllowance, otherAllowances].every(isNonNegativeFinite)
      || !required.every(isNonNegativeFinite)
    ) {
      return null;
    }
  }

  if (variablePay !== null && !isNonNegativeFinite(variablePay)) return null;
  if (estimatedMonthlyTax !== null && !isNonNegativeFinite(estimatedMonthlyTax)) return null;

  const monthlyVariablePay = variablePay ?? 0;
  const monthlyEstimatedTax = estimatedMonthlyTax ?? 0;
  const hasVariablePay = variablePay !== null && variablePay > 0;
  const hasEstimatedTax = estimatedMonthlyTax !== null && estimatedMonthlyTax > 0;

  const monthlyEmployerPf = employerPf;
  const monthlyOtherEmployer = otherEmployerContributions;
  const monthlyEmployerContributions = roundPaise(monthlyEmployerPf + monthlyOtherEmployer);
  const annualEmployerContributions = annualize(monthlyEmployerContributions);

  let monthlyGross: number;
  let derivedAnnualCtc: number;
  let grossBreakdown: Array<{ label: string; monthly: number; annual: number }> = [];

  if (mode === "simplified") {
    const annualGrossFromCtc = roundPaise(Math.max(0, annualCtc - annualEmployerContributions));
    monthlyGross = roundPaise(annualGrossFromCtc / 12);
    derivedAnnualCtc = roundPaise(annualCtc);

    grossBreakdown = [
      { label: "Gross from CTC (excluding employer contributions)", monthly: monthlyGross, annual: annualGrossFromCtc },
    ];
    if (hasVariablePay) {
      grossBreakdown.push({
        label: "Variable pay (included in gross for this estimate)",
        monthly: roundPaise(monthlyVariablePay),
        annual: annualize(monthlyVariablePay),
      });
      // In simplified mode, variable is assumed already inside CTC/gross.
      // We only surface it in the breakdown when provided; we do not add it twice.
    }
  } else {
    const fixedGross = roundPaise(basic + hra + specialAllowance + otherAllowances);
    monthlyGross = roundPaise(fixedGross + monthlyVariablePay);
    derivedAnnualCtc = roundPaise(annualize(monthlyGross) + annualEmployerContributions);

    grossBreakdown = [
      { label: "Basic salary", monthly: roundPaise(basic), annual: annualize(basic) },
      { label: "HRA", monthly: roundPaise(hra), annual: annualize(hra) },
      { label: "Special allowance", monthly: roundPaise(specialAllowance), annual: annualize(specialAllowance) },
      { label: "Other allowances", monthly: roundPaise(otherAllowances), annual: annualize(otherAllowances) },
    ];
    if (hasVariablePay) {
      grossBreakdown.push({
        label: "Variable pay",
        monthly: roundPaise(monthlyVariablePay),
        annual: annualize(monthlyVariablePay),
      });
    }
  }

  const annualGross = annualize(monthlyGross);

  const employeeDeductionBreakdown = [
    { label: "Employee PF", monthly: roundPaise(employeePf), annual: annualize(employeePf) },
    { label: "Professional tax", monthly: roundPaise(professionalTax), annual: annualize(professionalTax) },
    { label: "Other deductions", monthly: roundPaise(otherDeductions), annual: annualize(otherDeductions) },
  ];
  if (hasEstimatedTax) {
    employeeDeductionBreakdown.push({
      label: "Estimated income tax (optional)",
      monthly: roundPaise(monthlyEstimatedTax),
      annual: annualize(monthlyEstimatedTax),
    });
  }

  const monthlyEmployeeDeductions = roundPaise(
    employeePf + professionalTax + otherDeductions + monthlyEstimatedTax,
  );
  const annualEmployeeDeductions = annualize(monthlyEmployeeDeductions);
  const monthlyTakeHome = roundPaise(Math.max(0, monthlyGross - monthlyEmployeeDeductions));
  const annualTakeHome = annualize(monthlyTakeHome);

  const employerBreakdown = [
    { label: "Employer PF", monthly: roundPaise(monthlyEmployerPf), annual: annualize(monthlyEmployerPf) },
  ];
  if (monthlyOtherEmployer > 0) {
    employerBreakdown.push({
      label: "Other employer contributions",
      monthly: roundPaise(monthlyOtherEmployer),
      annual: annualize(monthlyOtherEmployer),
    });
  }

  return {
    monthlyGross,
    annualGross,
    monthlyEmployeeDeductions,
    annualEmployeeDeductions,
    monthlyTakeHome,
    annualTakeHome,
    monthlyEmployerContributions,
    annualEmployerContributions,
    annualCtc: derivedAnnualCtc,
    monthlyVariablePay: roundPaise(monthlyVariablePay),
    monthlyEstimatedTax: roundPaise(monthlyEstimatedTax),
    hasVariablePay,
    hasEstimatedTax,
    employerBreakdown,
    employeeDeductionBreakdown,
    grossBreakdown,
  };
}

export function formatSalaryRupees(value: number, fractionDigits = 2) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}
