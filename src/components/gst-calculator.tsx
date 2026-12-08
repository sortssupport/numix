"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Copy, RotateCcw, ShieldCheck } from "lucide-react";
import {
  calculateGst,
  formatGstRupees,
  type GstMode,
  type GstTransactionType,
} from "@/lib/gst-calculator";
import { markToolUsed } from "@/lib/recent-tools";

const exampleRates = [0, 3, 5, 12, 18, 28];

export function GstCalculator() {
  const [amount, setAmount] = useState("");
  const [rateChoice, setRateChoice] = useState("18");
  const [customRate, setCustomRate] = useState("");
  const [mode, setMode] = useState<GstMode>("add");
  const [transactionType, setTransactionType] = useState<GstTransactionType>("intra-state");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const rate = rateChoice === "custom"
    ? customRate.trim() === "" ? Number.NaN : Number(customRate)
    : Number(rateChoice);
  const amountValue = amount === "" ? Number.NaN : Number(amount);
  const calculation = useMemo(() => {
    if (!Number.isFinite(amountValue) || !Number.isFinite(rate)) return null;
    return calculateGst(amountValue, rate, mode, transactionType);
  }, [amountValue, mode, rate, transactionType]);

  useEffect(() => {
    markToolUsed("gst-calculator");
  }, []);

  useEffect(() => {
    if (copyState === "idle") return;
    const timeout = window.setTimeout(() => setCopyState("idle"), 2200);
    return () => window.clearTimeout(timeout);
  }, [copyState]);

  const resultText = useMemo(() => {
    if (!calculation) return "";
    return [
      `Calculation: ${mode === "add" ? "Add GST" : "Remove GST"} (${transactionType === "intra-state" ? "Intra-state" : "Inter-state"})`,
      `GST rate: ${rate}%`,
      `Original taxable value: ${formatGstRupees(calculation.taxableValue)}`,
      `GST amount: ${formatGstRupees(calculation.gstAmount)}`,
      `CGST: ${formatGstRupees(calculation.cgst)}`,
      `SGST: ${formatGstRupees(calculation.sgst)}`,
      `IGST: ${formatGstRupees(calculation.igst)}`,
      `Final amount including GST: ${formatGstRupees(calculation.finalAmount)}`,
    ].join("\n");
  }, [calculation, mode, rate, transactionType]);

  const reset = () => {
    setAmount("");
    setRateChoice("18");
    setCustomRate("");
    setMode("add");
    setTransactionType("intra-state");
    setCopyState("idle");
  };

  const copyResult = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(`GST Calculator\n${resultText}`);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  const chooseRate = (value: string) => {
    setRateChoice(value);
    setCopyState("idle");
  };

  return (
    <section className="calculator-panel gst-calculator-panel" aria-label="GST calculator inputs">
      <div className="calculator-panel-heading">
        <div>
          <h2>Enter transaction details</h2>
        </div>
      </div>

      <div className="gst-form">
        <label className="calculator-field">
          <span className="field-label">{mode === "add" ? "Original amount (before GST)" : "Amount (including GST)"}</span>
          <span className="field-control has-unit">
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value);
                setCopyState("idle");
              }}
              placeholder="Enter amount"
              aria-label={mode === "add" ? "Original amount before GST" : "Amount including GST"}
            />
            <span className="field-unit">₹ INR</span>
          </span>
        </label>

        <fieldset className="gst-fieldset">
          <legend className="field-label">GST percentage <span className="optional-label">Selectable examples</span></legend>
          <div className="gst-rate-options">
            {exampleRates.map((exampleRate) => (
              <button
                type="button"
                key={exampleRate}
                className={`gst-rate-chip${rateChoice === String(exampleRate) ? " active" : ""}`}
                aria-pressed={rateChoice === String(exampleRate)}
                onClick={() => chooseRate(String(exampleRate))}
              >
                {exampleRate}%
              </button>
            ))}
            <button
              type="button"
              className={`gst-rate-chip${rateChoice === "custom" ? " active" : ""}`}
              aria-pressed={rateChoice === "custom"}
              onClick={() => chooseRate("custom")}
            >
              Custom
            </button>
          </div>
          {rateChoice === "custom" && (
            <label className="calculator-field custom-gst-rate">
              <span className="field-label">Custom GST percentage</span>
              <span className="field-control has-unit">
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={customRate}
                  onChange={(event) => {
                    setCustomRate(event.target.value);
                    setCopyState("idle");
                  }}
                  placeholder="Enter a rate"
                  aria-label="Custom GST percentage"
                />
                <span className="field-unit">%</span>
              </span>
            </label>
          )}
          <p className="gst-rate-note">These are selectable example rates only. GST rates vary by product and service; verify the rate that applies to your transaction.</p>
        </fieldset>

        <fieldset className="gst-fieldset">
          <legend className="field-label">Calculation mode</legend>
          <div className="gst-segmented-control" role="group" aria-label="Calculation mode">
            <button type="button" className={mode === "add" ? "active" : ""} aria-pressed={mode === "add"} onClick={() => { setMode("add"); setCopyState("idle"); }}>Add GST</button>
            <button type="button" className={mode === "remove" ? "active" : ""} aria-pressed={mode === "remove"} onClick={() => { setMode("remove"); setCopyState("idle"); }}>Remove GST</button>
          </div>
        </fieldset>

        <fieldset className="gst-fieldset">
          <legend className="field-label">Transaction type</legend>
          <div className="gst-segmented-control" role="group" aria-label="Transaction type">
            <button type="button" className={transactionType === "intra-state" ? "active" : ""} aria-pressed={transactionType === "intra-state"} onClick={() => { setTransactionType("intra-state"); setCopyState("idle"); }}>Intra-state</button>
            <button type="button" className={transactionType === "inter-state" ? "active" : ""} aria-pressed={transactionType === "inter-state"} onClick={() => { setTransactionType("inter-state"); setCopyState("idle"); }}>Inter-state</button>
          </div>
        </fieldset>
      </div>

      <div className="calculator-actions">
        <button
          type="button"
          className="primary-button"
          disabled={!calculation}
          onClick={() => document.getElementById("gst-calculation-result")?.scrollIntoView({ behavior: "smooth", block: "nearest" })}
        >
          <Check size={16} /> View breakdown
        </button>
        <button type="button" className="reset-button" onClick={reset}><RotateCcw size={15} /> Reset</button>
      </div>

      <div className={`result-panel gst-result-panel${calculation ? " has-result" : ""}`} id="gst-calculation-result" aria-live="polite" aria-atomic="true">
        <div className="result-heading">
          <div><span className="result-icon"><Check size={17} /></span><span className="result-title">Itemized calculation</span></div>
          {calculation && <button className="copy-button" type="button" onClick={copyResult} aria-label="Copy GST calculation"><Copy size={15} /> {copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : "Copy"}</button>}
        </div>
        {calculation ? (
          <>
            <div className="gst-breakdown">
              <div><span>Original taxable value</span><strong>{formatGstRupees(calculation.taxableValue)}</strong></div>
              <div><span>GST rate</span><strong>{rate}%</strong></div>
              <div><span>GST amount</span><strong>{formatGstRupees(calculation.gstAmount)}</strong></div>
              {transactionType === "intra-state" ? (
                <>
                  <div className="gst-component"><span>CGST ({rate / 2}%)</span><strong>{formatGstRupees(calculation.cgst)}</strong></div>
                  <div className="gst-component"><span>SGST ({rate / 2}%)</span><strong>{formatGstRupees(calculation.sgst)}</strong></div>
                  <div className="gst-component"><span>IGST</span><strong>{formatGstRupees(calculation.igst)}</strong></div>
                </>
              ) : (
                <>
                  <div className="gst-component"><span>CGST</span><strong>{formatGstRupees(calculation.cgst)}</strong></div>
                  <div className="gst-component"><span>SGST</span><strong>{formatGstRupees(calculation.sgst)}</strong></div>
                  <div className="gst-component"><span>IGST ({rate}%)</span><strong>{formatGstRupees(calculation.igst)}</strong></div>
                </>
              )}
              <div className="gst-final-total"><span>Final amount including GST</span><strong>{formatGstRupees(calculation.finalAmount)}</strong></div>
            </div>
            <p className="gst-math-note">
              {mode === "add"
                ? `${formatGstRupees(calculation.taxableValue)} + ${formatGstRupees(calculation.gstAmount)} GST`
                : `${formatGstRupees(calculation.finalAmount)} ÷ (1 + ${rate}% ÷ 100) = ${formatGstRupees(calculation.taxableValue)} taxable value`}
            </p>
          </>
        ) : (
          <p className="result-hint">{rateChoice === "custom" && customRate === "" ? "Enter a custom GST percentage and amount to see the itemized calculation." : "Enter an amount to see the itemized calculation."}</p>
        )}
        {copyState === "error" && <p className="copy-error" role="status">Clipboard access is unavailable. You can select and copy the breakdown manually.</p>}
      </div>
      <div className="calculator-privacy"><ShieldCheck size={16} /> Your amount is processed here and is never saved.</div>
    </section>
  );
}
