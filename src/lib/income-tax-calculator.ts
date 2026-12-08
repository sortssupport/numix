import {
  getIncomeTaxYear,
  type TaxRegime,
  type TaxSlab,
} from "@/lib/income-tax-rules";
import type { RegimeRules } from "@/lib/income-tax-rules";

export type IncomeTaxInputs = {
  financialYearId: string;
  regime: TaxRegime;
  salaryIncome: number;
  otherIncome: number;
  eligibleDeductions: number;
  standardDeduction: number;
};

export type SlabBreakdownRow = {
  from: number;
  to: number | null;
  ratePercent: number;
  taxableInSlab: number;
  taxInSlab: number;
};

export type IncomeTaxCalculation = {
  financialYear: string;
  assessmentYear: string;
  regime: TaxRegime;
  ruleLabel: string;
  sources: string[];
  annualIncome: number;
  salaryIncome: number;
  otherIncome: number;
  standardDeductionApplied: number;
  eligibleDeductionsApplied: number;
  taxableIncome: number;
  slabBreakdown: SlabBreakdownRow[];
  taxBeforeRebate: number;
  rebate: number;
  taxAfterRebate: number;
  surchargeRatePercent: number;
  surcharge: number;
  cessPercent: number;
  cess: number;
  finalTax: number;
  monthlyTax: number;
  notes: string[];
};

const roundPaise = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

function slabTax(taxableIncome: number, slabs: TaxSlab[]) {
  const breakdown: SlabBreakdownRow[] = [];
  let previous = 0;
  let tax = 0;

  for (const slab of slabs) {
    const upper = slab.upTo;
    const sliceEnd = upper === null ? taxableIncome : Math.min(taxableIncome, upper);
    const taxableInSlab = Math.max(0, sliceEnd - previous);
    const taxInSlab = roundPaise(taxableInSlab * slab.ratePercent / 100);
    breakdown.push({
      from: previous,
      to: upper,
      ratePercent: slab.ratePercent,
      taxableInSlab: roundPaise(taxableInSlab),
      taxInSlab,
    });
    tax = roundPaise(tax + taxInSlab);
    if (upper === null || taxableIncome <= upper) break;
    previous = upper;
  }

  return { tax, breakdown };
}

function computeRebate(
  taxableIncome: number,
  taxBeforeRebate: number,
  regime: RegimeRules,
) {
  const { maxTotalIncome, maxRebate, marginalRelief } = regime.rebate87A;

  if (taxableIncome <= maxTotalIncome) {
    return roundPaise(Math.min(taxBeforeRebate, maxRebate));
  }

  if (!marginalRelief || taxBeforeRebate <= 0) return 0;

  const excessIncome = taxableIncome - maxTotalIncome;
  const reliefNeeded = taxBeforeRebate - excessIncome;
  return roundPaise(Math.max(0, Math.min(taxBeforeRebate, reliefNeeded)));
}

function surchargeWithMarginalRelief(
  taxableIncome: number,
  taxAfterRebate: number,
  slabs: TaxSlab[],
  brackets: RegimeRules["surchargeBrackets"],
) {
  if (taxAfterRebate <= 0) {
    return { ratePercent: 0, surcharge: 0 };
  }

  let ratePercent = 0;
  let threshold = 0;
  let rateAtThreshold = 0;
  for (const bracket of brackets) {
    if (taxableIncome > bracket.above) {
      rateAtThreshold = ratePercent;
      ratePercent = bracket.ratePercent;
      threshold = bracket.above;
    }
  }

  if (ratePercent === 0) {
    return { ratePercent: 0, surcharge: 0 };
  }

  let surcharge = roundPaise(taxAfterRebate * ratePercent / 100);
  // Tax payable at the threshold includes the surcharge of the band below it
  // (e.g. 10% at ₹1 Cr), so relief caps against tax + that surcharge.
  const slabTaxAtThreshold = slabTax(threshold, slabs).tax;
  const taxAtThreshold = roundPaise(slabTaxAtThreshold * (1 + rateAtThreshold / 100));
  const maxPayable = roundPaise(taxAtThreshold + (taxableIncome - threshold));
  const withoutRelief = roundPaise(taxAfterRebate + surcharge);
  if (withoutRelief > maxPayable) {
    surcharge = roundPaise(Math.max(0, maxPayable - taxAfterRebate));
  }

  return { ratePercent, surcharge };
}

export function calculateIncomeTax(inputs: IncomeTaxInputs): IncomeTaxCalculation | null {
  const year = getIncomeTaxYear(inputs.financialYearId);
  if (!year) return null;

  const {
    regime,
    salaryIncome,
    otherIncome,
    eligibleDeductions,
    standardDeduction,
  } = inputs;

  if (
    ![salaryIncome, otherIncome, eligibleDeductions, standardDeduction].every(
      (value) => Number.isFinite(value) && value >= 0,
    )
  ) {
    return null;
  }

  const regimeRules = year.regimes[regime];
  const annualIncome = roundPaise(salaryIncome + otherIncome);
  const standardDeductionApplied = roundPaise(
    Math.min(standardDeduction, regimeRules.standardDeductionMax, salaryIncome),
  );
  const eligibleDeductionsApplied = regimeRules.allowsChapterViaDeductions
    ? roundPaise(eligibleDeductions)
    : 0;

  const taxableIncome = roundPaise(
    Math.max(0, annualIncome - standardDeductionApplied - eligibleDeductionsApplied),
  );

  const { tax: taxBeforeRebate, breakdown: slabBreakdown } = slabTax(
    taxableIncome,
    regimeRules.slabs,
  );
  const rebate = computeRebate(taxableIncome, taxBeforeRebate, regimeRules);
  const taxAfterRebate = roundPaise(Math.max(0, taxBeforeRebate - rebate));
  const { ratePercent: surchargeRatePercent, surcharge } = surchargeWithMarginalRelief(
    taxableIncome,
    taxAfterRebate,
    regimeRules.slabs,
    regimeRules.surchargeBrackets,
  );
  const taxPlusSurcharge = roundPaise(taxAfterRebate + surcharge);
  const cess = roundPaise(taxPlusSurcharge * year.cessPercent / 100);
  const finalTax = roundPaise(taxPlusSurcharge + cess);
  const monthlyTax = roundPaise(finalTax / 12);

  const notes = [
    ...regimeRules.sourceNotes,
    "Health and Education Cess is 4% on income-tax inclusive of surcharge.",
    "This is an estimate for resident individuals below 60 years. Special-rate incomes, age-based old-regime slabs, and employer NPS u/s 80CCD(2) are not modelled automatically.",
  ];

  if (!regimeRules.allowsChapterViaDeductions && eligibleDeductions > 0) {
    notes.unshift("Eligible deductions you entered are not applied under the new regime in this calculator.");
  }

  return {
    financialYear: year.financialYear,
    assessmentYear: year.assessmentYear,
    regime,
    ruleLabel: year.label,
    sources: year.sources,
    annualIncome,
    salaryIncome: roundPaise(salaryIncome),
    otherIncome: roundPaise(otherIncome),
    standardDeductionApplied,
    eligibleDeductionsApplied,
    taxableIncome,
    slabBreakdown,
    taxBeforeRebate: roundPaise(taxBeforeRebate),
    rebate,
    taxAfterRebate,
    surchargeRatePercent,
    surcharge,
    cessPercent: year.cessPercent,
    cess,
    finalTax,
    monthlyTax,
    notes,
  };
}

export function formatIncomeTaxRupees(value: number, fractionDigits = 2) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

export function describeSlab(row: SlabBreakdownRow) {
  if (row.to === null) {
    return `Above ${formatIncomeTaxRupees(row.from, 0)}`;
  }
  if (row.from === 0) {
    return `Up to ${formatIncomeTaxRupees(row.to, 0)}`;
  }
  return `${formatIncomeTaxRupees(row.from, 0)} – ${formatIncomeTaxRupees(row.to, 0)}`;
}

export type { TaxRegime };
