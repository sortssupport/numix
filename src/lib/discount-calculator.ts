export type DiscountType = "percent" | "fixed";

export type DiscountInputs = {
  originalPrice: number;
  primaryValue: number;
  primaryType: DiscountType;
  additionalValue: number | null;
  additionalType: DiscountType;
  gstPercent: number | null;
};

export type DiscountCalculation = {
  originalPrice: number;
  primaryDiscountAmount: number;
  additionalDiscountAmount: number;
  totalDiscountAmount: number;
  discountedPrice: number;
  totalSavings: number;
  effectiveDiscountPercent: number;
  gstAmount: number;
  finalPriceWithGst: number;
  hasAdditionalDiscount: boolean;
  hasGst: boolean;
};

const roundPaise = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

function applyDiscount(
  price: number,
  value: number,
  type: DiscountType,
): number {
  if (type === "percent") {
    return roundPaise(price * value / 100);
  }
  return roundPaise(Math.min(value, price));
}

export function calculateDiscount({
  originalPrice,
  primaryValue,
  primaryType,
  additionalValue,
  additionalType,
  gstPercent,
}: DiscountInputs): DiscountCalculation | null {
  if (
    !Number.isFinite(originalPrice)
    || !Number.isFinite(primaryValue)
    || originalPrice < 0
    || primaryValue < 0
    || (primaryType === "percent" && primaryValue > 100)
    || (additionalValue !== null && (!Number.isFinite(additionalValue) || additionalValue < 0))
    || (additionalValue !== null && additionalType === "percent" && additionalValue > 100)
    || (gstPercent !== null && (!Number.isFinite(gstPercent) || gstPercent < 0))
  ) {
    return null;
  }

  const primaryDiscountAmount = applyDiscount(originalPrice, primaryValue, primaryType);
  const priceAfterPrimary = roundPaise(Math.max(0, originalPrice - primaryDiscountAmount));

  const hasAdditionalDiscount = additionalValue !== null && additionalValue > 0;
  const additionalDiscountAmount = hasAdditionalDiscount
    ? applyDiscount(priceAfterPrimary, additionalValue!, additionalType)
    : 0;
  const discountedPrice = roundPaise(Math.max(0, priceAfterPrimary - additionalDiscountAmount));

  const totalDiscountAmount = roundPaise(primaryDiscountAmount + additionalDiscountAmount);
  const totalSavings = totalDiscountAmount;
  const effectiveDiscountPercent = originalPrice === 0
    ? 0
    : roundPaise(totalSavings / originalPrice * 100);

  const hasGst = gstPercent !== null && gstPercent > 0;
  const gstAmount = hasGst ? roundPaise(discountedPrice * gstPercent! / 100) : 0;
  const finalPriceWithGst = roundPaise(discountedPrice + gstAmount);

  return {
    originalPrice: roundPaise(originalPrice),
    primaryDiscountAmount,
    additionalDiscountAmount,
    totalDiscountAmount,
    discountedPrice,
    totalSavings,
    effectiveDiscountPercent,
    gstAmount,
    finalPriceWithGst,
    hasAdditionalDiscount,
    hasGst,
  };
}

export function formatDiscountRupees(value: number, fractionDigits = 2) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}
