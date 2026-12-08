export type ToolCategory = "Financial" | "Everyday" | "Converters & Utilities";

export type ToolField = {
  id: string;
  label: string;
  type: "number" | "text" | "date" | "datetime-local" | "time" | "select";
  placeholder?: string;
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: string;
  options?: { label: string; value: string }[];
};

export type Tool = {
  slug: string;
  name: string;
  category: ToolCategory;
  description: string;
  icon: string;
  fields: ToolField[];
  formula: string;
  example: string;
  howTo: string[];
};

const field = (
  id: string,
  label: string,
  type: ToolField["type"] = "number",
  options?: ToolField["options"],
  extra: Partial<ToolField> = {},
): ToolField => ({ id, label, type, options, ...extra });

const units = (values: string[]) =>
  values.map((value) => ({ label: value, value }));

export const tools: Tool[] = [
  {
    slug: "emi-calculator",
    name: "EMI Calculator",
    category: "Financial",
    description: "Estimate a fixed monthly loan payment and total interest.",
    icon: "calculator",
    fields: [
      field("principal", "Loan amount", "number", undefined, { unit: "your currency", min: 0.01 }),
      field("annualRate", "Annual interest rate", "number", undefined, { unit: "%", min: 0, step: 0.01 }),
      field("years", "Loan term", "number", undefined, { unit: "years", min: 0.01, step: 0.1 }),
    ],
    formula: "EMI = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1), where P is the principal, r is the monthly interest rate (annual rate ÷ 12 ÷ 100), and n is the number of monthly installments. For a zero-interest loan, EMI = P ÷ n.",
    example: "A ₹10,00,000 loan at 8.5% per year over 10 years has a monthly EMI of approximately ₹12,398. For a zero-interest loan of ₹1,20,000 over 12 months, EMI is ₹10,000.",
    howTo: ["Enter the amount borrowed.", "Enter the annual interest rate and loan term.", "Review the estimated monthly payment and total interest."],
  },
  {
    slug: "gst-calculator",
    name: "GST Calculator",
    category: "Financial",
    description: "Add or remove GST with an itemized CGST, SGST or IGST breakdown in rupees.",
    icon: "receipt",
    fields: [
      field("amount", "Amount", "number", undefined, { unit: "your currency", min: 0, step: 0.01 }),
      field("rate", "GST rate", "number", undefined, { unit: "%", min: 0, step: 0.01 }),
      field("mode", "Calculation", "select", [
        { label: "Add GST to amount", value: "add" },
        { label: "Remove GST from total", value: "remove" },
      ], { defaultValue: "add" }),
    ],
    formula: "Add GST: GST = taxable value × rate ÷ 100. Remove GST: taxable value = tax-inclusive amount ÷ (1 + rate ÷ 100). Intra-state GST is split into CGST and SGST; inter-state GST is shown as IGST.",
    example: "At a selected example rate of 18%, ₹1,000 before tax becomes ₹1,180. If ₹1,180 already includes 18% GST, the taxable value is ₹1,000.",
    howTo: ["Enter the amount and choose an example GST rate, or enter a custom rate.", "Choose Add GST or Remove GST and the transaction type.", "Review the taxable value, GST components and final amount. Confirm the applicable rate for your product or service."],
  },
  {
    slug: "salary-calculator",
    name: "Salary Calculator",
    category: "Financial",
    description: "Estimate Indian take-home from CTC or detailed components with PF and optional tax.",
    icon: "wallet",
    fields: [
      field("gross", "Gross monthly salary", "number", undefined, { unit: "₹", min: 0, step: 0.01 }),
      field("taxRate", "Estimated tax rate", "number", undefined, { unit: "%", min: 0, max: 100, step: 0.1 }),
      field("deductions", "Other monthly deductions", "number", undefined, { unit: "₹", min: 0, step: 0.01 }),
    ],
    formula: "Take-home = gross − employee deductions. Employer PF is a CTC cost, not an employee deduction. Tax is optional and never auto-exempted.",
    example: "A ₹12,00,000 CTC with monthly employee PF ₹1,800 and professional tax ₹200 yields roughly ₹96,200 estimated monthly take-home before income tax.",
    howTo: ["Choose simplified CTC or detailed components.", "Enter employer CTC items and employee deductions separately.", "Optionally add a tax estimate, then review take-home."],
  },
  {
    slug: "income-tax-calculator",
    name: "Income Tax Calculator",
    category: "Financial",
    description: "Estimate Indian income tax from verified FY slabs under the new or old regime.",
    icon: "landmark",
    fields: [
      field("income", "Annual taxable income", "number", undefined, { unit: "₹", min: 0, step: 0.01 }),
      field("rate", "Effective tax rate", "number", undefined, { unit: "%", min: 0, max: 100, step: 0.1 }),
    ],
    formula: "Taxable income = income − standard deduction − eligible deductions (old regime). Apply verified slabs, section 87A rebate, surcharge and 4% cess. Only supported financial years are configured.",
    example: "Under FY 2025-26 new-regime rules, ₹12,75,000 salary with ₹75,000 standard deduction can reduce taxable income to ₹12,00,000 where rebate may wipe out slab tax.",
    howTo: ["Choose a supported financial year and regime.", "Enter salary, other income and deductions.", "Review taxable income, rebate, surcharge, cess and monthly tax."],
  },
  {
    slug: "interest-calculator",
    name: "Interest Calculator",
    category: "Financial",
    description: "Calculate simple interest for investments or borrowing in days, months or years.",
    icon: "percent",
    fields: [
      field("principal", "Principal", "number", undefined, { unit: "₹", min: 0, step: 0.01 }),
      field("rate", "Annual interest rate", "number", undefined, { unit: "%", min: 0, step: 0.01 }),
      field("years", "Time", "number", undefined, { unit: "years", min: 0, step: 0.1 }),
    ],
    formula: "Simple Interest = (Principal × Rate × Time) ÷ 100. Time uses Actual/365 for days and months ÷ 12. No compounding.",
    example: "₹1,00,000 at 7.5% for 2 years earns ₹15,000 simple interest. ₹50,000 at 12% for 18 months costs ₹9,000.",
    howTo: ["Choose investment or borrowing.", "Enter principal, annual rate and time in days, months or years.", "Review interest, total amount and calculation steps."],
  },
  {
    slug: "compound-interest-calculator",
    name: "Compound Interest Calculator",
    category: "Financial",
    description: "Project compound growth with optional recurring contributions and a year-wise table.",
    icon: "chart",
    fields: [
      field("principal", "Starting amount", "number", undefined, { unit: "₹", min: 0, step: 0.01 }),
      field("rate", "Annual interest rate", "number", undefined, { unit: "%", min: 0, step: 0.01 }),
      field("years", "Time", "number", undefined, { unit: "years", min: 0, step: 0.1 }),
      field("frequency", "Compounding frequency", "select", [
        { label: "Annually", value: "1" },
        { label: "Half-yearly", value: "2" },
        { label: "Quarterly", value: "4" },
        { label: "Monthly", value: "12" },
        { label: "Daily", value: "365" },
      ], { defaultValue: "12" }),
    ],
    formula: "A = P(1 + r/n)^(nt) for a single deposit. Recurring contributions are added at the beginning or end of each contribution period on the same compounding timeline.",
    example: "₹1,00,000 at 8% compounded monthly for 10 years grows to about ₹2,21,964 without contributions.",
    howTo: ["Enter principal, rate and duration.", "Choose compounding and optional contribution settings.", "Review final value, growth table and assumptions."],
  },
  {
    slug: "loan-calculator",
    name: "Loan Calculator",
    category: "Financial",
    description: "Estimate periodic loan repayments, interest, payoff date and amortization with CSV download.",
    icon: "bank",
    fields: [
      field("principal", "Loan principal", "number", undefined, { unit: "₹", min: 1, step: 1000 }),
      field("annualRate", "Annual interest rate", "number", undefined, { unit: "%", min: 0, step: 0.01 }),
      field("months", "Loan term", "number", undefined, { unit: "months", min: 1, step: 1 }),
      field("frequency", "Repayment frequency", "select", [
        { label: "Monthly", value: "monthly" },
        { label: "Quarterly", value: "quarterly" },
        { label: "Annually", value: "annually" },
      ], { defaultValue: "monthly" }),
    ],
    formula: "PMT = P × r × (1 + r)^n ÷ ((1 + r)^n − 1), with r = annual rate ÷ periods per year. Zero-rate loans use P ÷ n. Optional extra monthly repayments reduce principal sooner.",
    example: "₹10,00,000 at 9% for 5 years with monthly repayments is about ₹20,758 per month.",
    howTo: ["Enter principal, rate and duration.", "Choose repayment frequency and optional extra monthly repayment.", "Review installment, payoff date, amortization table and download CSV if needed."],
  },
  {
    slug: "age-calculator",
    name: "Age Calculator",
    category: "Everyday",
    description: "Find an exact age in years, months and days.",
    icon: "cake",
    fields: [
      field("birthDate", "Date of birth", "date"),
      field("asOfDate", "Age on", "date"),
    ],
    formula: "Age is calculated from calendar years, months and days. Total days and weeks use exact UTC calendar-day differences. A February 29 birthday is observed on February 28 in non-leap years.",
    example: "Someone born on 29 February 2000 turns 21 on 28 February 2021 under the calculator's non-leap-year birthday convention.",
    howTo: ["Choose your date of birth.", "Choose the date to calculate your age on.", "Read the age in years, months and days."],
  },
  {
    slug: "percentage-calculator",
    name: "Percentage Calculator",
    category: "Everyday",
    description: "Solve eight percentage problems with formulas, steps and instant answers.",
    icon: "percent",
    fields: [
      field("percentage", "Percentage", "number", undefined, { unit: "%", min: 0, step: 0.01 }),
      field("value", "Number", "number", undefined, { min: 0, step: 0.01 }),
    ],
    formula: "Modes include (X ÷ 100) × Y, (X ÷ Y) × 100, percentage increase/decrease, percentage difference, reversing a percentage, and adding or subtracting a percentage.",
    example: "15% of 200 is 30. Raising 80 to 100 is a 25% increase. Adding 15% to 200 gives 230.",
    howTo: ["Choose a calculation mode.", "Enter the values for that mode.", "Review the formula, steps and final answer."],
  },
  {
    slug: "discount-calculator",
    name: "Discount Calculator",
    category: "Everyday",
    description: "Calculate successive percentage or fixed discounts, savings and optional GST in rupees.",
    icon: "tag",
    fields: [
      field("price", "Original price", "number", undefined, { unit: "₹", min: 0, step: 0.01 }),
      field("discount", "Discount", "number", undefined, { unit: "%", min: 0, max: 100, step: 0.01 }),
    ],
    formula: "Apply each discount to the remaining price. Effective discount % = (total savings ÷ original price) × 100. Optional GST is added on the discounted price.",
    example: "₹4,999 with 20% off then 5% off becomes ₹3,799.24 — about 24% effective savings.",
    howTo: ["Enter the original price.", "Choose percentage or fixed discounts.", "Optionally add a second discount and GST, then review savings."],
  },
  {
    slug: "bmi-calculator",
    name: "BMI Calculator",
    category: "Everyday",
    description: "Calculate BMI from metric or imperial measures, with adult categories and clear child-mode limits.",
    icon: "activity",
    fields: [
      field("weight", "Weight", "number", undefined, { unit: "kg", min: 0.1, step: 0.1 }),
      field("height", "Height", "number", undefined, { unit: "cm", min: 1, step: 0.1 }),
    ],
    formula: "BMI = weight in kilograms ÷ (height in metres)². Adult results use WHO screening thresholds. Child percentile charts are not applied. BMI is a screening measure, not a diagnosis.",
    example: "At 70 kg and 175 cm, BMI is approximately 22.9 (adult healthy weight).",
    howTo: ["Choose adult or child/teen mode.", "Enter height and weight in your preferred units.", "Review BMI, the visual scale and adult reference range when applicable."],
  },
  {
    slug: "date-difference-calculator",
    name: "Date Difference Calculator",
    category: "Everyday",
    description: "Measure days, weeks, months and years between dates, with business days and add/subtract modes.",
    icon: "calendar",
    fields: [
      field("startDate", "Start date", "date"),
      field("endDate", "End date", "date"),
    ],
    formula: "Total days use exact calendar-day differences. Years/months/days follow month lengths and leap years. Business days count Monday–Friday only. Add/subtract modes shift a base date by whole years, months and days.",
    example: "1 January to 8 January is 7 days, or 8 days when the end date is included.",
    howTo: ["Choose difference, add or subtract mode.", "Enter dates and optional include-end-date / business-day settings.", "Review totals, weekday counts and the resulting date instantly."],
  },
  {
    slug: "time-calculator",
    name: "Time Calculator",
    category: "Everyday",
    description: "Add, subtract and convert hours, minutes and seconds, including midnight-aware clock math.",
    icon: "clock",
    fields: [
      field("time", "Starting time", "time"),
      field("hours", "Hours", "number", undefined, { min: 0, step: 1 }),
      field("minutes", "Minutes", "number", undefined, { min: 0, step: 1 }),
      field("seconds", "Seconds", "number", undefined, { min: 0, step: 1 }),
    ],
    formula: "Total seconds = hours × 3600 + minutes × 60 + seconds. Clock shifts wrap with modulo 86,400. Between-times can add 86,400 when crossing midnight.",
    example: "09:30:00 plus 2h 45m is 12:15:00. 3661 seconds is 1h 1m 1s.",
    howTo: ["Choose a mode.", "Enter times or durations with the hour/minute/second controls.", "Review the instant result and calculation steps."],
  },
  {
    slug: "electricity-bill-calculator",
    name: "Electricity Bill Calculator",
    category: "Everyday",
    description: "Estimate electricity charges from meter readings or kWh with custom or user-defined slab rates.",
    icon: "zap",
    fields: [
      field("units", "Energy used", "number", undefined, { unit: "kWh", min: 0, step: 0.01 }),
      field("rate", "Rate per unit", "number", undefined, { unit: "₹ / kWh", min: 0, step: 0.01 }),
      field("fixedCharge", "Fixed charges", "number", undefined, { unit: "₹", min: 0, step: 0.01 }),
    ],
    formula: "Consumed units = current − previous reading (or entered kWh). Energy charges use a flat rate or user-defined slabs. Estimated bill = energy + fixed + meter + additional + taxes − subsidy. Not an official utility tariff calculator.",
    example: "1200 to 1450 meter readings give 250 kWh. At ₹6.50/kWh, energy charges are ₹1,625 before other charges.",
    howTo: ["Enter meter readings or kWh.", "Choose custom or slab tariff rates you provide.", "Add charges, taxes and subsidy, then review the estimate breakdown."],
  },
  {
    slug: "speed-calculator",
    name: "Speed Calculator",
    category: "Everyday",
    description: "Calculate speed, distance or time with conversions across km, miles, hours, km/h, m/s and mph.",
    icon: "activity",
    fields: [
      field("distance", "Distance", "number", undefined, { unit: "km", min: 0, step: 0.01 }),
      field("time", "Time", "number", undefined, { unit: "hours", min: 0, step: 0.01 }),
      field("speed", "Speed", "number", undefined, { unit: "km/h", min: 0, step: 0.01 }),
    ],
    formula: "Speed = Distance ÷ Time. Distance = Speed × Time. Time = Distance ÷ Speed. Values are converted via metres and seconds.",
    example: "100 km in 2 hours is 50 km/h (about 13.89 m/s or 31.07 mph).",
    howTo: ["Choose whether to find speed, distance or time.", "Enter the known values and units.", "Review the result, conversions and calculation steps."],
  },
  {
    slug: "currency-converter",
    name: "Currency Converter",
    category: "Converters & Utilities",
    description: "Convert amounts between INR, USD, EUR, GBP, AED, JPY and every Frankfurter fiat currency with browser-fetched reference rates and a dated indicative fallback.",
    icon: "coins",
    fields: [
      field("amount", "Amount", "number", undefined, { min: 0, step: 0.01 }),
      field("from", "From currency", "select", units(["USD", "EUR", "GBP", "INR", "AED", "JPY", "CAD", "AUD"]), { defaultValue: "USD" }),
      field("to", "To currency", "select", units(["USD", "EUR", "GBP", "INR", "AED", "JPY", "CAD", "AUD"]), { defaultValue: "INR" }),
    ],
    formula: "Converted amount = amount × (toRate ÷ fromRate) using USD-based rates. Live rates are fetched in the browser from a public FX API; offline mode uses a dated static fallback labelled indicative.",
    example: "100 USD converts to INR using the active rate set. Fallback results show source, snapshot date and an indicative label.",
    howTo: ["Enter an amount and choose from/to currencies.", "Swap currencies if needed and review the result.", "Check the rate source and timestamp; fallback rates are never described as live."],
  },
  {
    slug: "length-converter",
    name: "Length Converter",
    category: "Converters & Utilities",
    description: "Convert millimetres, centimetres, metres, kilometres, inches, feet, yards, miles and nautical miles with exact constants and an all-unit table.",
    icon: "ruler",
    fields: [
      field("value", "Value", "number", undefined, { step: 0.01 }),
      field("from", "From", "select", units(["mm", "cm", "m", "km", "in", "ft", "yd", "mi", "nmi"]), { defaultValue: "m" }),
      field("to", "To", "select", units(["mm", "cm", "m", "km", "in", "ft", "yd", "mi", "nmi"]), { defaultValue: "ft" }),
    ],
    formula: "Converted length = amount × (metres per source unit ÷ metres per destination unit). Factors use exact international constants.",
    example: "1 metre = 3.28084 feet. The same length also appears across mm, cm, km, in, yd, mi and nmi in the comparison table.",
    howTo: ["Enter a length amount.", "Choose from and to units, or swap them.", "Read the result, formula and all-unit comparison table."],
  },
  {
    slug: "weight-converter",
    name: "Weight Converter",
    category: "Converters & Utilities",
    description: "Convert micrograms, milligrams, grams, kilograms, metric tonnes, ounces, pounds and stone with exact SI-based factors.",
    icon: "scale",
    fields: [
      field("value", "Value", "number", undefined, { step: 0.01 }),
      field("from", "From", "select", units(["ug", "mg", "g", "kg", "tonne", "oz", "lb", "st"]), { defaultValue: "kg" }),
      field("to", "To", "select", units(["ug", "mg", "g", "kg", "tonne", "oz", "lb", "st"]), { defaultValue: "lb" }),
    ],
    formula: "Converted mass = amount × (kilograms per source unit ÷ kilograms per destination unit). Factors use exact SI and international avoirdupois constants.",
    example: "1 kilogram = 2.20462 pounds. The same mass also appears across µg, mg, g, t, oz and st in the conversion table.",
    howTo: ["Enter a mass amount.", "Choose from and to units, or swap them.", "Read the result, formula and all-unit conversion table."],
  },
  {
    slug: "temperature-converter",
    name: "Temperature Converter",
    category: "Converters & Utilities",
    description: "Convert Celsius, Fahrenheit and Kelvin with absolute-zero validation and formula steps.",
    icon: "thermometer",
    fields: [
      field("value", "Temperature", "number", undefined, { step: 0.1 }),
      field("from", "From", "select", units(["C", "F", "K"]), { defaultValue: "C" }),
      field("to", "To", "select", units(["C", "F", "K"]), { defaultValue: "F" }),
    ],
    formula: "Convert through Celsius: °C = (°F − 32) × 5/9; °C = K − 273.15. Values below absolute zero are rejected.",
    example: "0 °C = 32 °F = 273.15 K.",
    howTo: ["Enter a temperature.", "Choose from and to scales or swap them.", "Read the result and formula steps."],
  },
  {
    slug: "area-converter",
    name: "Area Converter",
    category: "Converters & Utilities",
    description: "Convert mm², cm², m², km², hectares, acres, in², ft², yd² and mi² with exact constants and a reference table.",
    icon: "panels",
    fields: [
      field("value", "Value", "number", undefined, { step: 0.01 }),
      field("from", "From", "select", units(["mm2", "cm2", "m2", "km2", "ha", "acre", "in2", "ft2", "yd2", "mi2"]), { defaultValue: "m2" }),
      field("to", "To", "select", units(["mm2", "cm2", "m2", "km2", "ha", "acre", "in2", "ft2", "yd2", "mi2"]), { defaultValue: "ft2" }),
    ],
    formula: "Converted area = amount × (m² per source unit ÷ m² per destination unit).",
    example: "1 m² = 10.7639 ft².",
    howTo: ["Enter an area.", "Choose from and to units or swap them.", "Read the result and reference table."],
  },
  {
    slug: "volume-converter",
    name: "Volume Converter",
    category: "Converters & Utilities",
    description: "Convert millilitres, litres, cubic metres, cubic inches/feet, US gallons/quarts/cups and imperial gallons with clear US vs Imperial labels.",
    icon: "flask",
    fields: [
      field("value", "Value", "number", undefined, { step: 0.01 }),
      field("from", "From", "select", units(["mL", "L", "cm3", "m3", "in3", "ft3", "us_gal", "us_qt", "us_cup", "imp_gal"]), { defaultValue: "L" }),
      field("to", "To", "select", units(["mL", "L", "cm3", "m3", "in3", "ft3", "us_gal", "us_qt", "us_cup", "imp_gal"]), { defaultValue: "us_gal" }),
    ],
    formula: "Converted volume = amount × (litres per source unit ÷ litres per destination unit). US and imperial gallons stay distinct.",
    example: "1 L ≈ 0.264172 US gal and ≈ 0.219969 Imp gal.",
    howTo: ["Enter a volume.", "Choose from and to units, watching US vs Imperial labels.", "Read the result and comparison table."],
  },
  {
    slug: "data-storage-converter",
    name: "Data Storage Converter",
    category: "Converters & Utilities",
    description: "Convert bits, bytes, KB/MB/GB/TB/PB and KiB/MiB/GiB/TiB with SI (×1000) and IEC (×1024) modes that keep GB distinct from GiB.",
    icon: "hard-drive",
    fields: [
      field("value", "Value", "number", undefined, { min: 0, step: 0.01 }),
      field("from", "From", "select", units(["bit", "B", "KB", "MB", "GB", "TB", "PB", "KiB", "MiB", "GiB", "TiB"]), { defaultValue: "GB" }),
      field("to", "To", "select", units(["bit", "B", "KB", "MB", "GB", "TB", "PB", "KiB", "MiB", "GiB", "TiB"]), { defaultValue: "GiB" }),
    ],
    formula: "Converted size = amount × (bytes per source ÷ bytes per destination). KB uses 1000; KiB uses 1024.",
    example: "1 GB = 10⁹ B while 1 GiB = 2³⁰ B ≈ 1.0737×10⁹ B.",
    howTo: ["Choose SI or IEC mode for guidance.", "Enter a size and pick from/to units.", "Compare GB vs GiB in the table."],
  },
  {
    slug: "time-zone-converter",
    name: "Time Zone Converter",
    category: "Converters & Utilities",
    description: "Convert date and time between IANA zones for India, USA, UK, UAE, Japan, Australia and more with DST-aware Intl offsets.",
    icon: "globe",
    fields: [
      field("dateTime", "Date", "date"),
      field("time", "Time", "time"),
      field("from", "From time zone", "select", units(["UTC", "America/New_York", "America/Los_Angeles", "Europe/London", "Asia/Dubai", "Asia/Kolkata", "Asia/Tokyo", "Australia/Sydney"]), { defaultValue: "Asia/Kolkata" }),
      field("to", "To time zone", "select", units(["UTC", "America/New_York", "America/Los_Angeles", "Europe/London", "Asia/Dubai", "Asia/Kolkata", "Asia/Tokyo", "Australia/Sydney"]), { defaultValue: "America/New_York" }),
    ],
    formula: "Interpret the wall time in the source IANA zone to a UTC instant, then format it in the destination zone. Offsets come from Intl for that instant.",
    example: "Noon in Asia/Kolkata maps to a different New York clock depending on whether Eastern is on standard or daylight time.",
    howTo: ["Choose a date and time.", "Select source and destination IANA zones (or swap).", "Read destination time, UTC offsets and DST status."],
  },
  {
    slug: "unix-timestamp-converter",
    name: "Unix Timestamp Converter",
    category: "Converters & Utilities",
    description: "Convert Unix timestamps to readable UTC/local dates and back, with explicit seconds vs milliseconds handling.",
    icon: "binary",
    fields: [
      field("timestamp", "Unix timestamp", "number", undefined, { step: 1 }),
      field("unit", "Timestamp unit", "select", [
        { label: "Seconds", value: "seconds" },
        { label: "Milliseconds", value: "milliseconds" },
      ], { defaultValue: "seconds" }),
    ],
    formula: "Unix time counts seconds since 1970-01-01 00:00:00 UTC. Choose seconds or milliseconds explicitly — units are never swapped silently.",
    example: "Timestamp 0 is 1970-01-01T00:00:00.000Z.",
    howTo: ["Enter a timestamp or a date/time.", "Choose seconds/milliseconds or UTC/local.", "Copy ISO 8601, seconds and milliseconds."],
  },
  {
    slug: "number-base-converter",
    name: "Number Base Converter",
    category: "Converters & Utilities",
    description: "Convert integers between binary, octal, decimal, hex and custom bases 2–36 with exact BigInt math and step-by-step explanations.",
    icon: "binary",
    fields: [
      field("value", "Whole number", "text", undefined, { placeholder: "e.g. FF, 1010 or 255" }),
      field("from", "From base", "select", [
        { label: "Binary (2)", value: "2" },
        { label: "Octal (8)", value: "8" },
        { label: "Decimal (10)", value: "10" },
        { label: "Hexadecimal (16)", value: "16" },
      ], { defaultValue: "10" }),
      field("to", "To base", "select", [
        { label: "Binary (2)", value: "2" },
        { label: "Octal (8)", value: "8" },
        { label: "Decimal (10)", value: "10" },
        { label: "Hexadecimal (16)", value: "16" },
      ], { defaultValue: "16" }),
    ],
    formula: "Parse the integer in the source base with BigInt, then emit digits in the destination base. Fractions are not supported.",
    example: "Decimal 255 is hexadecimal FF and binary 11111111.",
    howTo: ["Enter an integer valid for the source base.", "Choose source and destination bases (or custom 2–36).", "Review all bases and the worked steps."],
  },
  {
    slug: "savings-goal-calculator",
    name: "Savings Goal Calculator",
    category: "Financial",
    description: "Estimate time to reach a savings target with current balance, monthly contributions, optional interest, remaining amount and progress.",
    icon: "target",
    fields: [
      field("goal", "Savings goal", "number", undefined, { unit: "your currency", min: 0.01, step: 0.01 }),
      field("current", "Current savings", "number", undefined, { unit: "your currency", min: 0, step: 0.01 }),
      field("contribution", "Monthly contribution", "number", undefined, { unit: "your currency", min: 0.01, step: 0.01 }),
      field("rate", "Annual interest rate", "number", undefined, { unit: "%", min: 0, step: 0.01 }),
    ],
    formula: "Each month, the balance earns the monthly rate and then receives the entered contribution. The estimate assumes a constant rate and contribution.",
    example: "Saving 200 each month toward a 2,400 goal with no interest takes 12 months if starting from zero.",
    howTo: ["Enter your target and current savings.", "Enter a monthly contribution and expected annual rate.", "Review the estimated number of months; actual returns can vary."],
  },
];

/** "Calculators" groups every non-converter category; the rest map 1:1 to a ToolCategory. */
export type ToolFilter = "All tools" | "Calculators" | ToolCategory;

export const categories: ToolFilter[] = [
  "All tools",
  "Calculators",
  "Financial",
  "Everyday",
  "Converters & Utilities",
];

export function matchesFilter(tool: Tool, filter: ToolFilter) {
  if (filter === "All tools") return true;
  if (filter === "Calculators") return tool.category !== "Converters & Utilities";
  return tool.category === filter;
}

export function countForFilter(filter: ToolFilter) {
  return tools.filter((tool) => matchesFilter(tool, filter)).length;
}

export function getTool(slug: string) {
  return tools.find((tool) => tool.slug === slug);
}

/** Every slug ends in -calculator or -converter and has a page at the matching route. */
export function getToolHref(slug: string) {
  return slug.endsWith("-converter") ? `/converters/${slug}` : `/calculators/${slug}`;
}

