"use client";

import { useCallback } from "react";
import { AREA_UNITS, convertArea, type AreaUnit } from "@/lib/area-converter";
import { formatUnitNumber } from "@/lib/unit-format";
import { UnitPairConverter, type UnitConversionView } from "@/components/unit-pair-converter";

export function AreaConverter() {
  const convert = useCallback((amount: number, from: string, to: string): UnitConversionView | null => {
    const result = convertArea({ amount, from: from as AreaUnit, to: to as AreaUnit });
    if (!result) return null;
    return {
      formattedAmount: result.formattedAmount,
      formattedResult: result.formattedResult,
      fromShort: result.fromShort,
      toShort: result.toShort,
      factor: result.factor,
      inverseFactor: result.inverseFactor,
      baseLabel: "In square metres",
      baseDisplay: `${formatUnitNumber(result.squareMeters)} m²`,
      formula: result.formula,
      steps: result.steps,
      comparison: result.comparison,
      notes: result.notes,
    };
  }, []);

  return (
    <UnitPairConverter
      toolSlug="area-converter"
      title="Convert an area"
      resultLabel="Converted area"
      formulaPill="via m²"
      tableTitle="Conversion reference table"
      defaults={{ amount: "1", from: "m2", to: "ft2" }}
      units={AREA_UNITS}
      convert={convert}
    />
  );
}
