/**
 * NUMIX calculation smoke + edge-case audit.
 * Run: npx tsx scripts/audit-smoke.mjs
 */
import { calculateEmi } from "../src/lib/emi-calculator.ts";
import { calculateGst } from "../src/lib/gst-calculator.ts";
import { calculatePercentage } from "../src/lib/percentage-calculator.ts";
import { calculateDiscount } from "../src/lib/discount-calculator.ts";
import { calculateSalary } from "../src/lib/salary-calculator.ts";
import { calculateIncomeTax } from "../src/lib/income-tax-calculator.ts";
import { incomeTaxYears } from "../src/lib/income-tax-rules.ts";
import { calculateSimpleInterest } from "../src/lib/interest-calculator.ts";
import { calculateCompoundInterest } from "../src/lib/compound-interest-calculator.ts";
import { calculateLoan } from "../src/lib/loan-calculator.ts";
import { calculateBmi } from "../src/lib/bmi-calculator.ts";
import { calculateDateDifference } from "../src/lib/date-difference-calculator.ts";
import { calculateDurationAdd, calculateBetween } from "../src/lib/time-calculator.ts";
import { calculateElectricityBill } from "../src/lib/electricity-bill-calculator.ts";
import { calculateSpeed } from "../src/lib/speed-calculator.ts";
import { convertCurrency } from "../src/lib/currency-converter.ts";
import { getFallbackRateBundle } from "../src/lib/currency-rates.ts";
import { calculateSavingsGoal } from "../src/lib/savings-goal-calculator.ts";
import { convertLength } from "../src/lib/length-converter.ts";
import { convertWeight } from "../src/lib/weight-converter.ts";
import { convertArea } from "../src/lib/area-converter.ts";
import { convertVolume } from "../src/lib/volume-converter.ts";
import { convertStorage } from "../src/lib/data-storage-converter.ts";
import { convertTimeZones } from "../src/lib/time-zone-converter.ts";
import { convertFromTimestamp } from "../src/lib/unix-timestamp-converter.ts";
import { convertNumberBase } from "../src/lib/number-base-converter.ts";
import { calculateAge } from "../src/lib/age-calculator.ts";
import { convertTemperature } from "../src/lib/temperature-converter.ts";
import { tools, getToolHref } from "../src/lib/tools.ts";

const results = [];

function approx(a, b, eps = 1e-4) {
  return Math.abs(Number(a) - Number(b)) <= eps;
}

function record(tool, caseName, pass, detail = "") {
  results.push({ tool, caseName, pass, detail: String(detail ?? "") });
  console.log(`${pass ? "PASS" : "FAIL"}  [${tool}] ${caseName}${detail ? ` — ${detail}` : ""}`);
}

function expect(tool, caseName, condition, detail = "") {
  record(tool, caseName, Boolean(condition), detail);
}

// Catalog size
expect("catalog", `tools count = ${tools.length}`, tools.length >= 25, `${tools.length} tools`);

// EMI: standard reducing-balance check
{
  const emi = calculateEmi({ loanAmount: 1_000_000, annualRate: 10, tenureMonths: 120, processingFee: 0 });
  expect("emi-calculator", "known EMI ~₹13,215.07", approx(emi?.monthlyEmi, 13215.07, 0.5), `got ${emi?.monthlyEmi}`);
  expect("emi-calculator", "negative principal rejected", calculateEmi({ loanAmount: -100, annualRate: 10, tenureMonths: 12, processingFee: 0 }) === null);
  expect("emi-calculator", "zero principal rejected", calculateEmi({ loanAmount: 0, annualRate: 10, tenureMonths: 12, processingFee: 0 }) === null);
}

// GST India
{
  const add = calculateGst(1000, 18, "add", "intra-state");
  expect("gst-calculator", "add 1000@18% GST=180", approx(add?.gstAmount, 180), `got ${add?.gstAmount}`);
  expect("gst-calculator", "intra-state CGST+SGST", approx(add?.cgst, 90) && approx(add?.sgst, 90));
  const remove = calculateGst(1180, 18, "remove", "inter-state");
  expect("gst-calculator", "remove 1180@18% base=1000", approx(remove?.taxableValue, 1000), `got ${remove?.taxableValue}`);
  expect("gst-calculator", "inter-state IGST", approx(remove?.igst, 180) && remove?.cgst === 0);
  expect("gst-calculator", "negative amount rejected", calculateGst(-1, 18, "add", "intra-state") === null);
}

// Percentage
{
  const p = calculatePercentage("percent-of", { percent: "20", base: "150" });
  expect("percentage-calculator", "20% of 150", p?.answer?.includes("30"), p?.answer);
  const invalid = calculatePercentage("percent-of", { percent: "abc", base: "150" });
  expect("percentage-calculator", "invalid input message", Boolean(invalid?.answer && !invalid.formula), invalid?.answer);
}

// Discount
{
  const d = calculateDiscount({
    originalPrice: 1000,
    primaryValue: 15,
    primaryType: "percent",
    additionalValue: null,
    additionalType: "percent",
    gstPercent: null,
  });
  expect("discount-calculator", "15% off 1000 → 850", approx(d?.discountedPrice, 850), `got ${d?.discountedPrice}`);
}

// Simple interest (365-day convention)
{
  const si = calculateSimpleInterest({
    principal: 10000,
    annualRate: 5,
    timeValue: 2,
    timeUnit: "years",
    purpose: "investment",
  });
  expect("interest-calculator", "SI 10k@5%×2y = 1000", approx(si?.interest, 1000), `got ${si?.interest}`);
}

// Compound interest
{
  const ci = calculateCompoundInterest({
    principal: 10000,
    annualRate: 10,
    years: 2,
    compoundingFrequency: "yearly",
    contribution: null,
    contributionFrequency: "yearly",
    contributionTiming: "end",
  });
  expect("compound-interest-calculator", "CI 10k@10%×2 = 12100", approx(ci?.finalValue, 12100), `got ${ci?.finalValue}`);
}

// Loan
{
  const loan = calculateLoan({
    principal: 500000,
    annualRate: 12,
    tenureMonths: 60,
    frequency: "monthly",
    additionalMonthly: null,
    startDate: "2026-01-01",
  });
  expect("loan-calculator", "loan payment > 0", Boolean(loan && loan.periodicPayment > 0), `payment=${loan?.periodicPayment}`);
}

// BMI
{
  const bmi = calculateBmi({
    heightUnit: "cm",
    heightCm: 175,
    heightFeet: null,
    heightInches: null,
    weightUnit: "kg",
    weight: 70,
    age: 30,
    mode: "adult",
  });
  expect("bmi-calculator", "70kg/175cm ≈ 22.9", approx(bmi?.bmi, 22.9, 0.05), `got ${bmi?.bmi}`);
}

// Age leap year
{
  const age = calculateAge("2000-02-29", "2024-02-28");
  expect("age-calculator", "leap DOB before anniversary ok", age.ok === true, age.ok ? `years=${age.current?.years ?? age.years}` : age.error);
  const future = calculateAge("2099-01-01", "2026-01-01");
  expect("age-calculator", "future DOB rejected", age.ok === false || future.ok === false, future.ok ? "accepted" : future.error);
}

// Date difference leap
{
  const diff = calculateDateDifference({
    startIso: "2024-02-28",
    endIso: "2024-03-01",
    includeEndDate: false,
    businessDaysEnabled: false,
  });
  expect("date-difference-calculator", "28 Feb→1 Mar 2024 = 2 days", diff?.totalDays === 2, `got ${diff?.totalDays}`);
}

// Time
{
  const sum = calculateDurationAdd([
    { hours: 1, minutes: 30, seconds: 0 },
    { hours: 2, minutes: 45, seconds: 0 },
  ]);
  expect("time-calculator", "1:30+2:45 duration add", Boolean(sum && String(sum.primary).includes("4")), `primary=${sum?.primary}`);
  const between = calculateBetween({
    start: { hours24: 23, minutes: 0, seconds: 0 },
    end: { hours24: 1, minutes: 0, seconds: 0 },
    crossMidnight: true,
  });
  expect("time-calculator", "midnight cross 23:00→01:00 = 2h", Boolean(between && between.totalSeconds === 7200), `sec=${between?.totalSeconds}`);
}

// Speed
{
  const s = calculateSpeed({
    mode: "speed",
    distance: 100,
    distanceUnit: "km",
    time: 2,
    timeUnit: "h",
    speed: null,
    speedUnit: "kmh",
  });
  expect("speed-calculator", "100km/2h = 50", approx(s?.primaryValue, 50), `got ${s?.primaryValue}`);
  expect("speed-calculator", "zero time rejected", calculateSpeed({
    mode: "speed", distance: 100, distanceUnit: "km", time: 0, timeUnit: "h", speed: null, speedUnit: "kmh",
  }) === null);
}

// Currency (local math + indicative fallback — live API covered by currency-api tests)
{
  const bundle = getFallbackRateBundle();
  const usdInr = convertCurrency({ amount: 100, from: "USD", to: "INR", bundle });
  expect("currency-converter", "100 USD→INR = 9255 fallback", approx(usdInr?.result, 9255, 0.01), `got ${usdInr?.result}`);
  expect("currency-converter", "indicative fallback", usdInr?.indicative === true);
  const inrUsd = convertCurrency({ amount: 9255, from: "INR", to: "USD", bundle });
  expect("currency-converter", "INR→USD inverse of fallback", approx(inrUsd?.result, 100, 0.05), `got ${inrUsd?.result}`);
  const usdEur = convertCurrency({ amount: 100, from: "USD", to: "EUR", bundle });
  expect("currency-converter", "100 USD→EUR fallback", approx(usdEur?.result, 92.15, 0.01), `got ${usdEur?.result}`);
  const jpyInr = convertCurrency({ amount: 1000, from: "JPY", to: "INR", bundle });
  expect("currency-converter", "JPY→INR via USD cross", Boolean(jpyInr && jpyInr.result > 0), `got ${jpyInr?.result}`);
  expect("currency-converter", "negative amount rejected", convertCurrency({ amount: -1, from: "USD", to: "INR", bundle }) === null);
}

// Unit converters
{
  expect("length-converter", "1 m = 3.28084 ft", approx(convertLength({ amount: 1, from: "m", to: "ft" })?.result, 3.28084, 1e-5));
  expect("weight-converter", "1 kg = 2.204623 lb", approx(convertWeight({ amount: 1, from: "kg", to: "lb" })?.result, 2.204623, 1e-6));
  expect("area-converter", "1 m² = 10.76391 ft²", approx(convertArea({ amount: 1, from: "m2", to: "ft2" })?.result, 10.76391, 1e-5));
  const us = convertVolume({ amount: 1, from: "L", to: "us_gal" })?.result;
  const imp = convertVolume({ amount: 1, from: "L", to: "imp_gal" })?.result;
  expect("volume-converter", "US gal ≠ Imp gal", !approx(us, imp, 1e-6), `us=${us} imp=${imp}`);
  expect("data-storage-converter", "1 GB bytes ≠ 1 GiB bytes", !approx(
    convertStorage({ amount: 1, from: "GB", to: "B", mode: "si" })?.result,
    convertStorage({ amount: 1, from: "GiB", to: "B", mode: "iec" })?.result,
  ));
  expect("data-storage-converter", "negative rejected", convertStorage({ amount: -1, from: "MB", to: "KB", mode: "si" }) === null);
}

// Time zones / DST
{
  const winter = convertTimeZones({ date: "2026-01-15", time: "12:00", from: "America/New_York", to: "UTC" });
  const summer = convertTimeZones({ date: "2026-07-15", time: "12:00", from: "America/New_York", to: "UTC" });
  expect("time-zone-converter", "NY winter UTC−5", winter?.source.offsetMinutes === -300, `${winter?.source.offsetMinutes}`);
  expect("time-zone-converter", "NY summer UTC−4", summer?.source.offsetMinutes === -240, `${summer?.source.offsetMinutes}`);
  const gap = convertTimeZones({ date: "2026-03-08", time: "02:30", from: "America/New_York", to: "UTC" });
  expect("time-zone-converter", "DST gap 02:30 moves forward to 03:30", gap?.source.isoLocal === "2026-03-08T03:30:00", gap?.source.isoLocal);
  expect("time-zone-converter", "DST gap is reported", Boolean(gap?.dstNote.includes("does not exist")), gap?.dstNote);
  expect("time-zone-converter", "normal time has no gap note", !winter?.dstNote.includes("does not exist"), winter?.dstNote);
  const indW = convertTimeZones({ date: "2026-01-15", time: "12:00", from: "Asia/Kolkata", to: "UTC" });
  const indS = convertTimeZones({ date: "2026-07-15", time: "12:00", from: "Asia/Kolkata", to: "UTC" });
  expect("time-zone-converter", "India fixed +5:30", indW?.source.offsetMinutes === 330 && indS?.source.offsetMinutes === 330);
}

// Unix
{
  const u = convertFromTimestamp("0", "seconds");
  expect("unix-timestamp-converter", "epoch 0", u.isValid && u.isoUtc === "1970-01-01T00:00:00.000Z", u.isValid ? u.isoUtc : u.error);
  expect("unix-timestamp-converter", "invalid rejected", !convertFromTimestamp("nope", "seconds").isValid);
  const warn = convertFromTimestamp("1700000000000", "seconds");
  const warnText = warn.isValid ? warn.warnings.join(" ") : warn.error;
  expect(
    "unix-timestamp-converter",
    "ms-looking warns under seconds unit",
    /millisecond/i.test(warnText),
    warnText,
  );
}

// Number base
{
  const hex = convertNumberBase({ value: "255", fromBase: 10, toBase: 16 });
  expect("number-base-converter", "255→FF", !("error" in hex) && hex.output === "FF");
  expect("number-base-converter", "fraction rejected", "error" in convertNumberBase({ value: "3.14", fromBase: 10, toBase: 2 }));
  const neg = convertNumberBase({ value: "-10", fromBase: 10, toBase: 2 });
  expect("number-base-converter", "negative −1010", !("error" in neg) && neg.output === "-1010", !("error" in neg) ? neg.output : neg.error);
}

// Temperature + savings basics
{
  const out = convertTemperature({ amount: 0, from: "C", to: "F" });
  expect("temperature-converter", "0°C→32°F", !("error" in out) && out.result === 32, "error" in out ? out.error : out.result);
  const abs = convertTemperature({ amount: -300, from: "C", to: "K" });
  expect("temperature-converter", "below absolute zero rejected", "error" in abs && abs.error.toLowerCase().includes("absolute"));
  const months = calculateSavingsGoal({ target: 2400, current: 0, monthlyContribution: 200, annualRatePercent: 0 });
  expect("savings-goal-calculator", "12 months estimate", months?.months === 12, `got ${months?.months}`);
}

// Savings goal dedicated calculator
{
  const plan = calculateSavingsGoal({
    target: 240_000,
    current: 40_000,
    monthlyContribution: 10_000,
    annualRatePercent: 0,
  });
  expect("savings-goal-calculator", "20 months remaining path", plan?.months === 20, `got ${plan?.months}`);
  expect("savings-goal-calculator", "remaining 200000", approx(plan?.remaining, 200_000), `got ${plan?.remaining}`);
  expect("savings-goal-calculator", "progress ~16.67%", approx(plan?.progressPercent, 16.67, 0.01), `got ${plan?.progressPercent}`);
  const done = calculateSavingsGoal({
    target: 10_000,
    current: 12_000,
    monthlyContribution: 0,
    annualRatePercent: 0,
  });
  expect("savings-goal-calculator", "already reached", done?.alreadyReached === true);
}

// Salary
{
  const salary = calculateSalary({
    mode: "simplified",
    annualCtc: 1_200_000,
    basic: 40_000,
    hra: 20_000,
    specialAllowance: 20_000,
    otherAllowances: 0,
    variablePay: null,
    employeePf: 4800,
    employerPf: 4800,
    otherEmployerContributions: 0,
    professionalTax: 200,
    otherDeductions: 0,
    estimatedMonthlyTax: null,
  });
  expect("salary-calculator", "take-home computed", Boolean(salary && salary.monthlyTakeHome > 0), `takeHome=${salary?.monthlyTakeHome}`);
}

// Income tax India
{
  const yearId = incomeTaxYears?.[0]?.id ?? "2025-26";
  const tax = calculateIncomeTax({
    financialYearId: yearId,
    regime: "new",
    salaryIncome: 1_200_000,
    otherIncome: 0,
    eligibleDeductions: 0,
    standardDeduction: 75_000,
  });
  expect("income-tax-calculator", "new regime FY tax returns", Boolean(tax && tax.finalTax >= 0), tax ? `finalTax=${tax.finalTax} year=${tax.financialYear}` : `yearId=${yearId}`);

  // Surcharge marginal relief must include the lower band's surcharge at the threshold.
  const taxOn = (income, regime = "new") => calculateIncomeTax({
    financialYearId: "2025-26",
    regime,
    salaryIncome: 0,
    otherIncome: income,
    eligibleDeductions: 0,
    standardDeduction: 0,
  });
  const atOneCrore = taxOn(1_00_00_000);
  const justAboveOneCrore = taxOn(1_00_10_000);
  expect("income-tax-calculator", "surcharge relief above ₹1 Cr uses 10% band at threshold", justAboveOneCrore?.surcharge === 265_000, `surcharge=${justAboveOneCrore?.surcharge}`);
  for (const regime of ["new", "old"]) {
    for (const threshold of [50_00_000, 1_00_00_000, 2_00_00_000, 5_00_00_000]) {
      const below = taxOn(threshold, regime);
      const above = taxOn(threshold + 10_000, regime);
      expect("income-tax-calculator", `${regime} regime tax does not drop above ₹${threshold}`, Boolean(below && above && above.finalTax >= below.finalTax), `below=${below?.finalTax} above=${above?.finalTax}`);
    }
  }
  expect("income-tax-calculator", "₹1 Cr baseline", atOneCrore?.finalTax === 2_951_520, `finalTax=${atOneCrore?.finalTax}`);
}

// Electricity
{
  const bill = calculateElectricityBill({
    consumptionSource: "manual",
    previousReading: null,
    currentReading: null,
    manualUnits: 200,
    tariffMode: "custom",
    unitRate: 6,
    slabs: [],
    fixedCharges: 50,
    meterCharges: 0,
    additionalCharges: 0,
    taxAmount: 0,
    taxPercent: 0,
    subsidy: 0,
  });
  expect("electricity-bill-calculator", "200×6+50=1250", approx(bill?.estimatedBill, 1250), `got ${bill?.estimatedBill}`);
}

// Route mapping completeness for dedicated UX
const dedicated = new Set([
  "emi-calculator", "gst-calculator", "salary-calculator", "income-tax-calculator",
  "interest-calculator", "compound-interest-calculator", "loan-calculator", "age-calculator",
  "percentage-calculator", "discount-calculator", "bmi-calculator", "date-difference-calculator",
  "time-calculator", "electricity-bill-calculator", "speed-calculator", "currency-converter",
  "length-converter", "weight-converter", "temperature-converter", "area-converter", "volume-converter",
  "data-storage-converter", "time-zone-converter", "unix-timestamp-converter", "number-base-converter",
  "savings-goal-calculator",
]);
for (const tool of tools) {
  const href = getToolHref(tool.slug);
  const isDedicated = existsSync(new URL(`../src/app${href}/page.tsx`, import.meta.url));
  expect(tool.slug, "dedicated route mapped", isDedicated, href);
}
expect("catalog", "all tools dedicated (no generic leftovers)", tools.every((t) => dedicated.has(t.slug)), `${tools.length} tools`);

const failed = results.filter((r) => !r.pass);
const byTool = {};
for (const r of results) {
  byTool[r.tool] ??= { pass: 0, fail: 0 };
  byTool[r.tool][r.pass ? "pass" : "fail"] += 1;
}

console.log("\n=== SUMMARY ===");
console.log(`Total assertions: ${results.length}`);
console.log(`Passed: ${results.length - failed.length}`);
console.log(`Failed: ${failed.length}`);
if (failed.length) {
  console.log("\nFAILED:");
  for (const f of failed) console.log(` - [${f.tool}] ${f.caseName}: ${f.detail}`);
}

import { existsSync, writeFileSync } from "node:fs";
writeFileSync("scripts/audit-results.json", JSON.stringify({ results, failed, byTool, at: new Date().toISOString() }, null, 2));
process.exitCode = failed.length ? 1 : 0;
