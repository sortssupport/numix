"use client";

import { useCallback } from "react";
import { VOLUME_UNITS, convertVolume, type VolumeUnit } from "@/lib/volume-converter";
import { formatUnitNumber } from "@/lib/unit-format";
import { UnitPairConverter, type UnitConversionView } from "@/components/unit-pair-converter";

const GROUP_BADGE: Record<string, string> = {
  us: "US",
  imperial: "Imperial",
  metric: "Metric",
};

export function VolumeConverter() {
  const convert = useCallback((amount: number, from: string, to: string): UnitConversionView | null => {
    const result = convertVolume({ amount, from: from as VolumeUnit, to: to as VolumeUnit });
    if (!result) return null;
    return {
      formattedAmount: result.formattedAmount,
      formattedResult: result.formattedResult,
      fromShort: result.fromShort,
      toShort: result.toShort,
      factor: result.factor,
      inverseFactor: result.inverseFactor,
      baseLabel: "In litres",
      baseDisplay: `${formatUnitNumber(result.litres)} L`,
      formula: result.formula,
      steps: result.steps,
      comparison: result.comparison.map((row) => ({
        ...row,
        badge: GROUP_BADGE[row.group],
      })),
      notes: result.notes,
    };
  }, []);

  return (
    <UnitPairConverter
      toolSlug="volume-converter"
      title="Convert a volume"
      resultLabel="Converted volume"
      formulaPill="via litres"
      tableTitle="All-unit comparison table"
      defaults={{ amount: "1", from: "L", to: "us_gal" }}
      units={VOLUME_UNITS.map((unit) => ({
        ...unit,
        hint: unit.group === "us" ? "US" : unit.group === "imperial" ? "Imperial" : "Metric",
      }))}
      convert={convert}
    />
  );
}
