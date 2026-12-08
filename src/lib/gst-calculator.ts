export type GstMode = "add" | "remove";
export type GstTransactionType = "intra-state" | "inter-state";

export type GstCalculation = {
  taxableValue: number;
  gstAmount: number;
  cgst: number;
  sgst: number;
  igst: number;
  finalAmount: number;
};

const roundPaise = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

export function calculateGst(
  amount: number,
  ratePercent: number,
  mode: GstMode,
  transactionType: GstTransactionType,
): GstCalculation | null {
  if (
    !Number.isFinite(amount)
    || !Number.isFinite(ratePercent)
    || amount < 0
    || ratePercent < 0
    || (mode !== "add" && mode !== "remove")
    || (transactionType !== "intra-state" && transactionType !== "inter-state")
  ) {
    return null;
  }

  const taxableValue = mode === "add"
    ? roundPaise(amount)
    : roundPaise(amount / (1 + ratePercent / 100));
  const finalAmount = mode === "add"
    ? roundPaise(taxableValue + taxableValue * ratePercent / 100)
    : roundPaise(amount);
  const gstAmount = roundPaise(finalAmount - taxableValue);
  const cgst = transactionType === "intra-state" ? roundPaise(gstAmount / 2) : 0;
  const sgst = transactionType === "intra-state" ? roundPaise(gstAmount - cgst) : 0;
  const igst = transactionType === "inter-state" ? gstAmount : 0;

  return { taxableValue, gstAmount, cgst, sgst, igst, finalAmount };
}

export function formatGstRupees(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}
