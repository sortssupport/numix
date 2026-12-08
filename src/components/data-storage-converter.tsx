"use client";

import { useCallback, useState } from "react";
import {
  STORAGE_MODE_OPTIONS,
  STORAGE_UNITS,
  convertStorage,
  type StorageMode,
  type StorageUnit,
} from "@/lib/data-storage-converter";
import { formatUnitNumber } from "@/lib/unit-format";
import { UnitPairConverter, type UnitConversionView } from "@/components/unit-pair-converter";

const FAMILY_BADGE: Record<string, string> = {
  si: "SI ×1000",
  iec: "IEC ×1024",
  common: "Exact",
};

export function DataStorageConverter() {
  const [mode, setMode] = useState<StorageMode>("si");

  const convert = useCallback((amount: number, from: string, to: string): UnitConversionView | null => {
    const result = convertStorage({
      amount,
      from: from as StorageUnit,
      to: to as StorageUnit,
      mode,
    });
    if (!result) return null;
    return {
      formattedAmount: result.formattedAmount,
      formattedResult: result.formattedResult,
      fromShort: result.fromShort,
      toShort: result.toShort,
      factor: result.factor,
      inverseFactor: result.inverseFactor,
      baseLabel: "In bytes",
      baseDisplay: `${formatUnitNumber(result.bytes)} B`,
      formula: result.formula,
      steps: result.steps,
      comparison: result.comparison.map((row) => ({
        ...row,
        badge: FAMILY_BADGE[row.family],
      })),
      notes: result.notes,
    };
  }, [mode]);

  return (
    <UnitPairConverter
      toolSlug="data-storage-converter"
      title="Convert a data size"
      resultLabel="Converted size"
      formulaPill="via bytes"
      tableTitle="Storage comparison table"
      defaults={{ amount: "1", from: "GB", to: "GiB" }}
      units={STORAGE_UNITS.map((unit) => ({
        ...unit,
        hint: unit.family === "si" ? "decimal" : unit.family === "iec" ? "binary" : undefined,
      }))}
      convert={convert}
      toolbar={(
        <div className="storage-mode-block">
          <div className="storage-mode-toggle" role="group" aria-label="Conversion naming mode">
            {STORAGE_MODE_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                className={mode === option.id ? "active" : ""}
                aria-pressed={mode === option.id}
                onClick={() => setMode(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="storage-mode-note">
            {STORAGE_MODE_OPTIONS.find((item) => item.id === mode)?.blurb}
            {" "}GB ≠ GiB and MB ≠ MiB — both remain available with their exact factors.
          </p>
        </div>
      )}
    />
  );
}
