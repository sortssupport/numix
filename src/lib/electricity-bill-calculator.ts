export type TariffMode = "custom" | "slab";
export type ConsumptionSource = "meter" | "manual";

export type TariffSlab = {
  /** How many kWh this slab covers. null = remaining / unlimited. */
  maxUnits: number | null;
  rate: number;
};

export type ElectricityBillInputs = {
  consumptionSource: ConsumptionSource;
  previousReading: number | null;
  currentReading: number | null;
  manualUnits: number | null;
  tariffMode: TariffMode;
  unitRate: number | null;
  slabs: TariffSlab[];
  fixedCharges: number;
  meterCharges: number;
  additionalCharges: number;
  taxAmount: number;
  taxPercent: number;
  subsidy: number;
};

export type SlabChargeRow = {
  index: number;
  label: string;
  units: number;
  rate: number;
  amount: number;
};

export type BillBreakdownRow = {
  id: string;
  label: string;
  amount: number;
  note?: string;
};

export type ElectricityBillCalculation = {
  consumptionSource: ConsumptionSource;
  tariffMode: TariffMode;
  previousReading: number | null;
  currentReading: number | null;
  consumedUnits: number;
  energyCharges: number;
  fixedCharges: number;
  meterCharges: number;
  additionalCharges: number;
  taxableSubtotal: number;
  taxFromPercent: number;
  taxAmount: number;
  totalTax: number;
  subtotalBeforeSubsidy: number;
  subsidy: number;
  subsidyApplied: number;
  estimatedBill: number;
  slabRows: SlabChargeRow[];
  breakdown: BillBreakdownRow[];
  notes: string[];
  disclaimer: string;
};

const roundMoney = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

const roundUnits = (value: number) =>
  Math.round((value + Number.EPSILON) * 1000) / 1000;

function isNonNegativeFinite(value: number) {
  return Number.isFinite(value) && value >= 0;
}

export function formatBillRupees(value: number, fractionDigits = 2) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

export function calculateSlabEnergyCharges(units: number, slabs: TariffSlab[]) {
  if (!Number.isFinite(units) || units < 0 || slabs.length === 0) return null;

  let remaining = units;
  let energyCharges = 0;
  const rows: SlabChargeRow[] = [];
  let cursor = 0;

  for (let index = 0; index < slabs.length; index += 1) {
    const slab = slabs[index];
    if (!isNonNegativeFinite(slab.rate)) return null;
    if (slab.maxUnits !== null && (!Number.isFinite(slab.maxUnits) || slab.maxUnits <= 0)) return null;

    const isLast = index === slabs.length - 1;
    // Non-final slabs must define a positive width. The final slab may be open-ended.
    if (!isLast && slab.maxUnits === null) return null;

    const applied = isLast && slab.maxUnits === null
      ? remaining
      : Math.min(remaining, slab.maxUnits ?? remaining);

    if (applied <= 0) continue;

    const amount = roundMoney(applied * slab.rate);
    const from = cursor;
    const to = cursor + applied;
    rows.push({
      index: index + 1,
      label: slab.maxUnits === null && isLast
        ? `Above ${roundUnits(from)} kWh`
        : `${roundUnits(from)} – ${roundUnits(to)} kWh`,
      units: roundUnits(applied),
      rate: slab.rate,
      amount,
    });
    energyCharges = roundMoney(energyCharges + amount);
    remaining = roundUnits(remaining - applied);
    cursor = to;
    if (remaining <= 0) break;
  }

  if (remaining > 0) {
    // Units left but no open-ended final slab.
    return null;
  }

  return { energyCharges, rows };
}

export function calculateElectricityBill(inputs: ElectricityBillInputs): ElectricityBillCalculation | null {
  const {
    consumptionSource,
    previousReading,
    currentReading,
    manualUnits,
    tariffMode,
    unitRate,
    slabs,
    fixedCharges,
    meterCharges,
    additionalCharges,
    taxAmount,
    taxPercent,
    subsidy,
  } = inputs;

  if (
    ![fixedCharges, meterCharges, additionalCharges, taxAmount, taxPercent, subsidy]
      .every(isNonNegativeFinite)
  ) {
    return null;
  }

  let consumedUnits: number;
  if (consumptionSource === "meter") {
    if (
      previousReading === null
      || currentReading === null
      || !isNonNegativeFinite(previousReading)
      || !isNonNegativeFinite(currentReading)
      || currentReading < previousReading
    ) {
      return null;
    }
    consumedUnits = roundUnits(currentReading - previousReading);
  } else {
    if (manualUnits === null || !isNonNegativeFinite(manualUnits)) return null;
    consumedUnits = roundUnits(manualUnits);
  }

  let energyCharges = 0;
  let slabRows: SlabChargeRow[] = [];

  if (tariffMode === "custom") {
    if (unitRate === null || !isNonNegativeFinite(unitRate)) return null;
    energyCharges = roundMoney(consumedUnits * unitRate);
    if (consumedUnits > 0) {
      slabRows = [{
        index: 1,
        label: "All consumed units",
        units: consumedUnits,
        rate: unitRate,
        amount: energyCharges,
      }];
    }
  } else {
    if (slabs.length === 0) return null;
    const slabResult = calculateSlabEnergyCharges(consumedUnits, slabs);
    if (!slabResult) return null;
    energyCharges = slabResult.energyCharges;
    slabRows = slabResult.rows;
  }

  const taxableSubtotal = roundMoney(
    energyCharges + fixedCharges + meterCharges + additionalCharges,
  );
  const taxFromPercent = roundMoney(taxableSubtotal * (taxPercent / 100));
  const totalTax = roundMoney(taxAmount + taxFromPercent);
  const subtotalBeforeSubsidy = roundMoney(taxableSubtotal + totalTax);
  const subsidyApplied = roundMoney(Math.min(subsidy, subtotalBeforeSubsidy));
  const estimatedBill = roundMoney(subtotalBeforeSubsidy - subsidyApplied);

  const breakdown: BillBreakdownRow[] = [
    {
      id: "energy",
      label: "Energy charges",
      amount: energyCharges,
      note: tariffMode === "custom"
        ? `${consumedUnits} kWh × ${formatBillRupees(unitRate ?? 0)}`
        : "From your slab rates",
    },
    { id: "fixed", label: "Fixed charges", amount: fixedCharges },
    { id: "meter", label: "Meter charges", amount: meterCharges },
    { id: "additional", label: "Additional charges", amount: additionalCharges },
    {
      id: "tax",
      label: "Taxes",
      amount: totalTax,
      note: taxPercent > 0
        ? `${formatBillRupees(taxAmount)} flat + ${taxPercent}% of ${formatBillRupees(taxableSubtotal)}`
        : undefined,
    },
    {
      id: "subsidy",
      label: "Subsidy / discount",
      amount: -subsidyApplied,
      note: subsidy > subtotalBeforeSubsidy
        ? "Subsidy limited to the bill subtotal"
        : undefined,
    },
  ];

  const notes = [
    consumptionSource === "meter"
      ? `Consumed units = current reading (${currentReading}) − previous reading (${previousReading}) = ${consumedUnits} kWh.`
      : `Consumed units were entered directly as ${consumedUnits} kWh.`,
    tariffMode === "custom"
      ? "Custom tariff mode uses a single rate for every consumed unit."
      : "Slab tariff mode applies your rates in order until consumption is fully allocated.",
    "Fixed charges, meter charges, additional charges and flat tax are added as entered.",
    taxPercent > 0
      ? `Percentage tax is applied to energy + fixed + meter + additional charges (before subsidy).`
      : "No percentage tax was applied.",
    "This is an estimate based on values you entered. It is not an official utility bill.",
  ];

  const disclaimer = "This calculator does not apply official state electricity tariffs unless you enter verified rates yourself. Slab and custom rates are user-defined estimates only and may differ from your utility’s bill.";

  return {
    consumptionSource,
    tariffMode,
    previousReading: consumptionSource === "meter" ? previousReading : null,
    currentReading: consumptionSource === "meter" ? currentReading : null,
    consumedUnits,
    energyCharges,
    fixedCharges: roundMoney(fixedCharges),
    meterCharges: roundMoney(meterCharges),
    additionalCharges: roundMoney(additionalCharges),
    taxableSubtotal,
    taxFromPercent,
    taxAmount: roundMoney(taxAmount),
    totalTax,
    subtotalBeforeSubsidy,
    subsidy: roundMoney(subsidy),
    subsidyApplied,
    estimatedBill,
    slabRows,
    breakdown,
    notes,
    disclaimer,
  };
}
