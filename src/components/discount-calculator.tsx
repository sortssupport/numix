"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Copy, RotateCcw, ShieldCheck } from "lucide-react";
import {
  calculateDiscount,
  formatDiscountRupees,
  type DiscountType,
} from "@/lib/discount-calculator";
import { markToolUsed } from "@/lib/recent-tools";

const defaults = {
  originalPrice: "4999",
  primaryValue: "20",
  primaryType: "percent" as DiscountType,
  additionalValue: "5",
  additionalType: "percent" as DiscountType,
  useAdditional: true,
  gstPercent: "",
  useGst: false,
};

function parseOptional(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : Number.NaN;
}

function TypeToggle({
  value,
  onChange,
  label,
}: {
  value: DiscountType;
  onChange: (value: DiscountType) => void;
  label: string;
}) {
  return (
    <div className="discount-type-toggle" role="group" aria-label={label}>
      <button
        type="button"
        className={value === "percent" ? "active" : ""}
        aria-pressed={value === "percent"}
        onClick={() => onChange("percent")}
      >
        %
      </button>
      <button
        type="button"
        className={value === "fixed" ? "active" : ""}
        aria-pressed={value === "fixed"}
        onClick={() => onChange("fixed")}
      >
        ₹
      </button>
    </div>
  );
}

export function DiscountCalculator() {
  const [originalPrice, setOriginalPrice] = useState(defaults.originalPrice);
  const [primaryValue, setPrimaryValue] = useState(defaults.primaryValue);
  const [primaryType, setPrimaryType] = useState<DiscountType>(defaults.primaryType);
  const [additionalValue, setAdditionalValue] = useState(defaults.additionalValue);
  const [additionalType, setAdditionalType] = useState<DiscountType>(defaults.additionalType);
  const [useAdditional, setUseAdditional] = useState(defaults.useAdditional);
  const [gstPercent, setGstPercent] = useState(defaults.gstPercent);
  const [useGst, setUseGst] = useState(defaults.useGst);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const priceNumber = Number(originalPrice);
  const primaryNumber = Number(primaryValue);
  const additionalParsed = useAdditional ? parseOptional(additionalValue) : null;
  const gstParsed = useGst ? parseOptional(gstPercent) : null;

  const calculation = useMemo(() => {
    if (!Number.isFinite(priceNumber) || !Number.isFinite(primaryNumber)) return null;
    if (additionalParsed !== null && Number.isNaN(additionalParsed)) return null;
    if (gstParsed !== null && Number.isNaN(gstParsed)) return null;
    return calculateDiscount({
      originalPrice: priceNumber,
      primaryValue: primaryNumber,
      primaryType,
      additionalValue: additionalParsed,
      additionalType,
      gstPercent: gstParsed,
    });
  }, [additionalParsed, additionalType, gstParsed, priceNumber, primaryNumber, primaryType]);

  const validationMessage = useMemo(() => {
    if (originalPrice.trim() === "" || primaryValue.trim() === "") {
      return "Enter the original price and a primary discount to see the breakdown.";
    }
    if (!Number.isFinite(priceNumber) || priceNumber < 0) return "Enter a valid non-negative original price.";
    if (!Number.isFinite(primaryNumber) || primaryNumber < 0) return "Enter a valid non-negative primary discount.";
    if (primaryType === "percent" && primaryNumber > 100) return "Percentage discounts cannot exceed 100%.";
    if (useAdditional && additionalValue.trim() !== "") {
      if (Number.isNaN(additionalParsed as number) || (additionalParsed as number) < 0) {
        return "Enter a valid non-negative additional discount, or leave it blank.";
      }
      if (additionalType === "percent" && (additionalParsed as number) > 100) {
        return "Additional percentage discounts cannot exceed 100%.";
      }
    }
    if (useGst && gstPercent.trim() !== "") {
      if (Number.isNaN(gstParsed as number) || (gstParsed as number) < 0) {
        return "Enter a valid non-negative GST percentage, or leave it blank.";
      }
    }
    return null;
  }, [
    additionalParsed,
    additionalType,
    additionalValue,
    gstParsed,
    gstPercent,
    originalPrice,
    priceNumber,
    primaryNumber,
    primaryType,
    primaryValue,
    useAdditional,
    useGst,
  ]);

  useEffect(() => {
    markToolUsed("discount-calculator");
  }, []);

  useEffect(() => {
    if (copyState === "idle") return;
    const timeout = window.setTimeout(() => setCopyState("idle"), 2200);
    return () => window.clearTimeout(timeout);
  }, [copyState]);

  const reset = () => {
    setOriginalPrice(defaults.originalPrice);
    setPrimaryValue(defaults.primaryValue);
    setPrimaryType(defaults.primaryType);
    setAdditionalValue(defaults.additionalValue);
    setAdditionalType(defaults.additionalType);
    setUseAdditional(defaults.useAdditional);
    setGstPercent(defaults.gstPercent);
    setUseGst(defaults.useGst);
    setCopyState("idle");
  };

  const resultText = useMemo(() => {
    if (!calculation) return "";
    return [
      `Original price: ${formatDiscountRupees(calculation.originalPrice)}`,
      `Primary discount: ${formatDiscountRupees(calculation.primaryDiscountAmount)}`,
      calculation.hasAdditionalDiscount
        ? `Additional discount: ${formatDiscountRupees(calculation.additionalDiscountAmount)}`
        : null,
      `Total discount amount: ${formatDiscountRupees(calculation.totalDiscountAmount)}`,
      `Final discounted price: ${formatDiscountRupees(calculation.discountedPrice)}`,
      `Total savings: ${formatDiscountRupees(calculation.totalSavings)}`,
      `Effective discount: ${calculation.effectiveDiscountPercent}%`,
      calculation.hasGst
        ? `GST amount: ${formatDiscountRupees(calculation.gstAmount)}`
        : null,
      `Final price${calculation.hasGst ? " including GST" : ""}: ${formatDiscountRupees(calculation.finalPriceWithGst)}`,
    ].filter(Boolean).join("\n");
  }, [calculation]);

  const copyResult = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(`Discount Calculator\n${resultText}`);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  const comparisonMax = calculation
    ? Math.max(calculation.originalPrice, calculation.finalPriceWithGst, 1)
    : 1;

  return (
    <section className="calculator-panel discount-calculator-panel" aria-label="Discount calculator">
      <div className="calculator-panel-heading">
        <div>
          <h2>Enter offer details</h2>
        </div>
      </div>

      <div className="discount-layout">
        <div className="discount-form">
          <label className="calculator-field">
            <span className="field-label">Original product price</span>
            <span className="field-control has-unit">
              <span className="discount-currency" aria-hidden="true">₹</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={originalPrice}
                onChange={(event) => {
                  setOriginalPrice(event.target.value);
                  setCopyState("idle");
                }}
                placeholder="e.g. 4999"
                aria-label="Original product price in rupees"
              />
              <span className="field-unit">INR</span>
            </span>
          </label>

          <div className="discount-field-row">
            <label className="calculator-field">
              <span className="field-label">Primary discount</span>
              <span className="field-control has-unit">
                {primaryType === "fixed" && <span className="discount-currency" aria-hidden="true">₹</span>}
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  max={primaryType === "percent" ? 100 : undefined}
                  step="0.01"
                  value={primaryValue}
                  onChange={(event) => {
                    setPrimaryValue(event.target.value);
                    setCopyState("idle");
                  }}
                  placeholder={primaryType === "percent" ? "e.g. 20" : "e.g. 500"}
                  aria-label="Primary discount value"
                />
                <span className="field-unit">{primaryType === "percent" ? "%" : "INR"}</span>
              </span>
            </label>
            <TypeToggle
              label="Primary discount type"
              value={primaryType}
              onChange={(value) => {
                setPrimaryType(value);
                setCopyState("idle");
              }}
            />
          </div>

          <div className="discount-optional-block">
            <label className="discount-optional-toggle">
              <input
                type="checkbox"
                checked={useAdditional}
                onChange={(event) => {
                  setUseAdditional(event.target.checked);
                  setCopyState("idle");
                }}
              />
              <span>Additional discount <span className="optional-label">Optional</span></span>
            </label>
            {useAdditional && (
              <div className="discount-field-row">
                <label className="calculator-field">
                  <span className="field-label">Additional discount</span>
                  <span className="field-control has-unit">
                    {additionalType === "fixed" && <span className="discount-currency" aria-hidden="true">₹</span>}
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      max={additionalType === "percent" ? 100 : undefined}
                      step="0.01"
                      value={additionalValue}
                      onChange={(event) => {
                        setAdditionalValue(event.target.value);
                        setCopyState("idle");
                      }}
                      placeholder={additionalType === "percent" ? "e.g. 5" : "e.g. 100"}
                      aria-label="Additional discount value"
                    />
                    <span className="field-unit">{additionalType === "percent" ? "%" : "INR"}</span>
                  </span>
                </label>
                <TypeToggle
                  label="Additional discount type"
                  value={additionalType}
                  onChange={(value) => {
                    setAdditionalType(value);
                    setCopyState("idle");
                  }}
                />
              </div>
            )}
            <p className="discount-note">
              Successive discounts are applied one after another on the reduced price, not added together.
            </p>
          </div>

          <div className="discount-optional-block">
            <label className="discount-optional-toggle">
              <input
                type="checkbox"
                checked={useGst}
                onChange={(event) => {
                  setUseGst(event.target.checked);
                  setCopyState("idle");
                }}
              />
              <span>GST percentage <span className="optional-label">Optional</span></span>
            </label>
            {useGst && (
              <label className="calculator-field">
                <span className="field-label">GST on discounted price</span>
                <span className="field-control has-unit">
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    value={gstPercent}
                    onChange={(event) => {
                      setGstPercent(event.target.value);
                      setCopyState("idle");
                    }}
                    placeholder="e.g. 18"
                    aria-label="Optional GST percentage"
                  />
                  <span className="field-unit">%</span>
                </span>
              </label>
            )}
            <p className="discount-note">
              GST rates vary by product. Enter a rate only when it applies to your purchase.
            </p>
          </div>
        </div>

        <div className="discount-summary">
          <div className="discount-summary-top">
            <span className="discount-summary-icon"><Check size={17} /></span>
            <span>Final discounted price</span>
          </div>
          {calculation ? (
            <>
              <strong className="discount-main-amount">{formatDiscountRupees(calculation.discountedPrice)}</strong>
              <span className="discount-summary-caption">
                You save {formatDiscountRupees(calculation.totalSavings)} ({calculation.effectiveDiscountPercent}% effective)
              </span>
              <div className="discount-summary-divider" />
              <dl className="discount-summary-list">
                <div><dt>Original price</dt><dd>{formatDiscountRupees(calculation.originalPrice)}</dd></div>
                <div><dt>Primary discount</dt><dd>−{formatDiscountRupees(calculation.primaryDiscountAmount)}</dd></div>
                {calculation.hasAdditionalDiscount && (
                  <div><dt>Additional discount</dt><dd>−{formatDiscountRupees(calculation.additionalDiscountAmount)}</dd></div>
                )}
                <div><dt>Total savings</dt><dd>{formatDiscountRupees(calculation.totalSavings)}</dd></div>
                {calculation.hasGst && (
                  <div><dt>GST amount</dt><dd>+{formatDiscountRupees(calculation.gstAmount)}</dd></div>
                )}
              </dl>
              <div className="discount-summary-total">
                <span>{calculation.hasGst ? "Price including GST" : "Pay now"}</span>
                <strong>{formatDiscountRupees(calculation.finalPriceWithGst)}</strong>
              </div>
            </>
          ) : (
            <p className="discount-invalid">{validationMessage}</p>
          )}
        </div>
      </div>

      <div className="calculator-actions discount-actions">
        <button type="button" className="reset-button" onClick={reset}>
          <RotateCcw size={15} /> Reset
        </button>
        <button type="button" className="primary-button" disabled={!calculation} onClick={copyResult}>
          <Copy size={15} /> {copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : "Copy summary"}
        </button>
      </div>
      {copyState === "error" && (
        <p className="copy-error" role="status">
          Clipboard access is unavailable. You can select and copy the summary manually.
        </p>
      )}

      {calculation && (
        <section className="discount-comparison" aria-labelledby="comparison-heading">
          <div className="discount-comparison-heading">
            <div>
              <h3 id="comparison-heading">Price comparison</h3>
            </div>
            <span className="discount-effective-pill">
              {calculation.effectiveDiscountPercent}% effective off
            </span>
          </div>

          <div className="discount-bar-list" role="img" aria-label="Visual comparison of original, discounted and final prices">
            <div className="discount-bar-row">
              <div className="discount-bar-meta">
                <span>Original price</span>
                <strong>{formatDiscountRupees(calculation.originalPrice)}</strong>
              </div>
              <div className="discount-bar-track">
                <span className="discount-bar original-bar" style={{ width: `${(calculation.originalPrice / comparisonMax) * 100}%` }} />
              </div>
            </div>
            <div className="discount-bar-row">
              <div className="discount-bar-meta">
                <span>After discounts</span>
                <strong>{formatDiscountRupees(calculation.discountedPrice)}</strong>
              </div>
              <div className="discount-bar-track">
                <span className="discount-bar discounted-bar" style={{ width: `${(calculation.discountedPrice / comparisonMax) * 100}%` }} />
              </div>
            </div>
            {calculation.hasGst && (
              <div className="discount-bar-row">
                <div className="discount-bar-meta">
                  <span>Including GST</span>
                  <strong>{formatDiscountRupees(calculation.finalPriceWithGst)}</strong>
                </div>
                <div className="discount-bar-track">
                  <span className="discount-bar gst-bar" style={{ width: `${(calculation.finalPriceWithGst / comparisonMax) * 100}%` }} />
                </div>
              </div>
            )}
          </div>

          <div className="discount-savings-strip">
            <div>
              <span>Discount amount</span>
              <strong>{formatDiscountRupees(calculation.totalDiscountAmount)}</strong>
            </div>
            <div>
              <span>Total savings</span>
              <strong>{formatDiscountRupees(calculation.totalSavings)}</strong>
            </div>
            <div>
              <span>Effective discount</span>
              <strong>{calculation.effectiveDiscountPercent}%</strong>
            </div>
            <div>
              <span>{calculation.hasGst ? "Final with GST" : "Final price"}</span>
              <strong>{formatDiscountRupees(calculation.finalPriceWithGst)}</strong>
            </div>
          </div>
        </section>
      )}

      <div className="calculator-privacy">
        <ShieldCheck size={16} /> Your prices stay in this browser and are never saved.
      </div>
    </section>
  );
}
