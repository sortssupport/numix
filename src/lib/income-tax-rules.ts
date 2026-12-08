/**
 * India income-tax rule configuration.
 *
 * Only financial years with officially verified slab / deduction / rebate /
 * surcharge / cess figures are listed here. Do not copy a prior year forward
 * unless a Finance Act, Budget memorandum, CBDT note or Income Tax Department
 * publication confirms the figures for that year.
 */

export type TaxRegime = "new" | "old";

export type TaxSlab = {
  /** Inclusive upper bound of the slab. null means no upper bound. */
  upTo: number | null;
  ratePercent: number;
};

export type RebateRule = {
  maxTotalIncome: number;
  maxRebate: number;
  /** When true, income just above the rebate threshold gets relief so tax does not exceed (income − threshold). */
  marginalRelief: boolean;
};

export type SurchargeBracket = {
  /** Total income must be strictly greater than this amount. */
  above: number;
  ratePercent: number;
};

export type RegimeRules = {
  slabs: TaxSlab[];
  /** Maximum standard deduction u/s 16(ia) for salaried / pension income. */
  standardDeductionMax: number;
  /** Most Chapter VI-A deductions are unavailable in the new regime. */
  allowsChapterViaDeductions: boolean;
  rebate87A: RebateRule;
  surchargeBrackets: SurchargeBracket[];
  sourceNotes: string[];
};

export type FinancialYearRules = {
  id: string;
  financialYear: string;
  assessmentYear: string;
  label: string;
  supported: true;
  cessPercent: number;
  regimes: Record<TaxRegime, RegimeRules>;
  sources: string[];
};

const cessPercent = 4;

const oldRegimeSurcharge: SurchargeBracket[] = [
  { above: 50_00_000, ratePercent: 10 },
  { above: 1_00_00_000, ratePercent: 15 },
  { above: 2_00_00_000, ratePercent: 25 },
  { above: 5_00_00_000, ratePercent: 37 },
];

/** New regime caps the highest ordinary surcharge at 25% (37% slab not applicable). */
const newRegimeSurcharge: SurchargeBracket[] = [
  { above: 50_00_000, ratePercent: 10 },
  { above: 1_00_00_000, ratePercent: 15 },
  { above: 2_00_00_000, ratePercent: 25 },
];

/**
 * FY 2024-25 / AY 2025-26
 * New-regime slabs: Finance (No. 2) Act, 2024 / Finance Bill 2025 memorandum (rates for AY 2025-26).
 * Standard deduction ₹75,000 (new) / ₹50,000 (old): Finance (No. 2) Bill, 2024 memorandum; CBDT ITR-4 validation rules AY 2025-26.
 * Rebate 87A: old ₹12,500 up to ₹5L; new ₹25,000 up to ₹7L with marginal relief.
 */
const fy2024_25: FinancialYearRules = {
  id: "2024-25",
  financialYear: "2024-25",
  assessmentYear: "2025-26",
  label: "FY 2024-25 (AY 2025-26)",
  supported: true,
  cessPercent,
  sources: [
    "Finance Bill, 2025 memorandum — rates of income-tax for AY 2025-26 (section 115BAC and Part I First Schedule)",
    "Finance (No. 2) Bill, 2024 memorandum — standard deduction u/s 16(ia) of ₹75,000 under new regime from AY 2025-26",
    "CBDT e-Filing ITR-4 Validation Rules AY 2025-26 — standard deduction ₹75,000 (new) / ₹50,000 (old)",
    "Income Tax Department FAQs — rebate u/s 87A under old and new regimes",
  ],
  regimes: {
    new: {
      slabs: [
        { upTo: 3_00_000, ratePercent: 0 },
        { upTo: 7_00_000, ratePercent: 5 },
        { upTo: 10_00_000, ratePercent: 10 },
        { upTo: 12_00_000, ratePercent: 15 },
        { upTo: 15_00_000, ratePercent: 20 },
        { upTo: null, ratePercent: 30 },
      ],
      standardDeductionMax: 75_000,
      allowsChapterViaDeductions: false,
      rebate87A: { maxTotalIncome: 7_00_000, maxRebate: 25_000, marginalRelief: true },
      surchargeBrackets: newRegimeSurcharge,
      sourceNotes: [
        "Default rates under section 115BAC(1A) for AY 2025-26",
        "Most Chapter VI-A deductions are not available under the new regime",
      ],
    },
    old: {
      slabs: [
        { upTo: 2_50_000, ratePercent: 0 },
        { upTo: 5_00_000, ratePercent: 5 },
        { upTo: 10_00_000, ratePercent: 20 },
        { upTo: null, ratePercent: 30 },
      ],
      standardDeductionMax: 50_000,
      allowsChapterViaDeductions: true,
      rebate87A: { maxTotalIncome: 5_00_000, maxRebate: 12_500, marginalRelief: false },
      surchargeBrackets: oldRegimeSurcharge,
      sourceNotes: [
        "Part I First Schedule rates for individuals below 60 years for AY 2025-26",
        "Senior / super-senior basic exemption limits under the old regime are not modelled here",
      ],
    },
  },
};

/**
 * FY 2025-26 / AY 2026-27
 * New-regime slabs and ₹60,000 / ₹12L rebate: Finance Bill, 2025; Income Tax Department ITR-2 FAQs; incometaxindia.gov.in threshold limits.
 * Standard deduction ₹75,000 (new) / ₹50,000 (old): incometaxindia.gov.in threshold limits for AY 2026-27.
 */
const fy2025_26: FinancialYearRules = {
  id: "2025-26",
  financialYear: "2025-26",
  assessmentYear: "2026-27",
  label: "FY 2025-26 (AY 2026-27)",
  supported: true,
  cessPercent,
  sources: [
    "PIB press release PRID 2098406 (1 Feb 2025) — revised new-regime slabs and ₹12 lakh rebate announcement",
    "Finance Bill, 2025 memorandum — section 115BAC rates from AY 2026-27 and rebate u/s 87A increase to ₹60,000 / ₹12,00,000",
    "Income Tax Department ITR-2 FAQs — new-regime slabs and rebate for AY 2026-27",
    "incometaxindia.gov.in threshold limits (as amended) — standard deduction ₹75,000 (new) / ₹50,000 (old); rebate limits for AY 2026-27",
  ],
  regimes: {
    new: {
      slabs: [
        { upTo: 4_00_000, ratePercent: 0 },
        { upTo: 8_00_000, ratePercent: 5 },
        { upTo: 12_00_000, ratePercent: 10 },
        { upTo: 16_00_000, ratePercent: 15 },
        { upTo: 20_00_000, ratePercent: 20 },
        { upTo: 24_00_000, ratePercent: 25 },
        { upTo: null, ratePercent: 30 },
      ],
      standardDeductionMax: 75_000,
      allowsChapterViaDeductions: false,
      rebate87A: { maxTotalIncome: 12_00_000, maxRebate: 60_000, marginalRelief: true },
      surchargeBrackets: newRegimeSurcharge,
      sourceNotes: [
        "Default rates under section 115BAC(1A) for AY 2026-27",
        "Rebate u/s 87A up to ₹60,000 where total income does not exceed ₹12,00,000, with marginal relief above that threshold",
      ],
    },
    old: {
      slabs: [
        { upTo: 2_50_000, ratePercent: 0 },
        { upTo: 5_00_000, ratePercent: 5 },
        { upTo: 10_00_000, ratePercent: 20 },
        { upTo: null, ratePercent: 30 },
      ],
      standardDeductionMax: 50_000,
      allowsChapterViaDeductions: true,
      rebate87A: { maxTotalIncome: 5_00_000, maxRebate: 12_500, marginalRelief: false },
      surchargeBrackets: oldRegimeSurcharge,
      sourceNotes: [
        "Old-regime individual rates below 60 years for AY 2026-27 (unchanged basic structure)",
        "Senior / super-senior basic exemption limits under the old regime are not modelled here",
      ],
    },
  },
};

/** Supported years only — never invent or silently reuse prior-year rules. */
export const incomeTaxYears: FinancialYearRules[] = [fy2025_26, fy2024_25];

export function getIncomeTaxYear(id: string) {
  return incomeTaxYears.find((year) => year.id === id);
}

export function getDefaultIncomeTaxYearId() {
  return incomeTaxYears[0]?.id ?? "2025-26";
}
