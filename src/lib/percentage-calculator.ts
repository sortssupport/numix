export type PercentageMode =
  | "percent-of"
  | "what-percent"
  | "increase"
  | "decrease"
  | "difference"
  | "original-value"
  | "add-percent"
  | "subtract-percent";

export type PercentageResult = {
  formula: string;
  steps: string[];
  answer: string;
};

type Values = Record<string, string>;

const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: 6 }).format(value);

function getNumber(values: Values, name: string) {
  const raw = values[name]?.trim();
  if (raw === undefined || raw === "") return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

function invalidNumber(name: string): PercentageResult {
  return { formula: "", steps: [], answer: `Enter a valid ${name}.` };
}

function nonNegativeMessage(): PercentageResult {
  return { formula: "", steps: [], answer: "Enter non-negative values." };
}

export function calculatePercentage(
  mode: PercentageMode,
  values: Values,
): PercentageResult | null {
  let first: number | null;
  let second: number | null;
  let percent: number | null;

  switch (mode) {
    case "percent-of": {
      percent = getNumber(values, "percent");
      const base = getNumber(values, "base");
      if (percent === null) return invalidNumber("percentage");
      if (base === null) return invalidNumber("number");
      if (percent < 0 || base < 0) return nonNegativeMessage();
      const result = percent / 100 * base;
      return {
        formula: "Result = (X ÷ 100) × Y",
        steps: [
          `${formatNumber(percent)} ÷ 100 = ${formatNumber(percent / 100)}`,
          `${formatNumber(percent / 100)} × ${formatNumber(base)} = ${formatNumber(result)}`,
        ],
        answer: `${formatNumber(percent)}% of ${formatNumber(base)} = ${formatNumber(result)}`,
      };
    }
    case "what-percent": {
      first = getNumber(values, "part");
      second = getNumber(values, "whole");
      if (first === null) return invalidNumber("part");
      if (second === null) return invalidNumber("whole");
      if (first < 0 || second < 0) return nonNegativeMessage();
      if (second === 0) {
        return {
          formula: "Percentage = (X ÷ Y) × 100",
          steps: [],
          answer: "Cannot calculate a percentage because the denominator (Y) is zero.",
        };
      }
      const result = first / second * 100;
      return {
        formula: "Percentage = (X ÷ Y) × 100",
        steps: [
          `${formatNumber(first)} ÷ ${formatNumber(second)} = ${formatNumber(first / second)}`,
          `${formatNumber(first / second)} × 100 = ${formatNumber(result)}%`,
        ],
        answer: `${formatNumber(first)} is ${formatNumber(result)}% of ${formatNumber(second)}`,
      };
    }
    case "increase":
    case "decrease": {
      first = getNumber(values, "original");
      second = getNumber(values, "newValue");
      if (first === null) return invalidNumber("original value");
      if (second === null) return invalidNumber("new value");
      if (first < 0 || second < 0) return nonNegativeMessage();
      if (first === 0) {
        return {
          formula: "Percentage change = ((new − original) ÷ original) × 100",
          steps: [],
          answer: "Cannot calculate a percentage change because the original value is zero.",
        };
      }
      if (mode === "increase" && second < first) {
        return {
          formula: "",
          steps: [],
          answer: "For a percentage increase, the new value must be greater than or equal to the original value.",
        };
      }
      if (mode === "decrease" && second > first) {
        return {
          formula: "",
          steps: [],
          answer: "For a percentage decrease, the new value must be less than or equal to the original value.",
        };
      }
      const difference = Math.abs(second - first);
      const result = difference / first * 100;
      const formula = mode === "increase"
        ? "Percentage increase = ((new value − original value) ÷ original value) × 100"
        : "Percentage decrease = ((original value − new value) ÷ original value) × 100";
      return {
        formula,
        steps: [
          `Change = ${formatNumber(difference)}`,
          `${formatNumber(difference)} ÷ ${formatNumber(first)} × 100 = ${formatNumber(result)}%`,
        ],
        answer: `${mode === "increase" ? "Increase" : "Decrease"}: ${formatNumber(result)}%`,
      };
    }
    case "difference": {
      first = getNumber(values, "valueA");
      second = getNumber(values, "valueB");
      if (first === null) return invalidNumber("first value");
      if (second === null) return invalidNumber("second value");
      if (first < 0 || second < 0) return nonNegativeMessage();
      const average = (first + second) / 2;
      if (average === 0) {
        return {
          formula: "Percentage difference = (|A − B| ÷ ((A + B) ÷ 2)) × 100",
          steps: [],
          answer: "Cannot calculate a percentage difference because the average of both values is zero.",
        };
      }
      const difference = Math.abs(first - second);
      const result = difference / average * 100;
      return {
        formula: "Percentage difference = (|A − B| ÷ ((A + B) ÷ 2)) × 100",
        steps: [
          `Absolute difference = |${formatNumber(first)} − ${formatNumber(second)}| = ${formatNumber(difference)}`,
          `Average = (${formatNumber(first)} + ${formatNumber(second)}) ÷ 2 = ${formatNumber(average)}`,
          `${formatNumber(difference)} ÷ ${formatNumber(average)} × 100 = ${formatNumber(result)}%`,
        ],
        answer: `Percentage difference = ${formatNumber(result)}%`,
      };
    }
    case "original-value": {
      percent = getNumber(values, "percent");
      const resultValue = getNumber(values, "resultValue");
      if (percent === null) return invalidNumber("percentage");
      if (resultValue === null) return invalidNumber("result value");
      if (percent < 0 || resultValue < 0) return nonNegativeMessage();
      if (percent === 0) {
        return {
          formula: "Original value = result value ÷ (percentage ÷ 100)",
          steps: [],
          answer: "Cannot find an original value from 0%: zero percent of any value is zero.",
        };
      }
      const fraction = percent / 100;
      const result = resultValue / fraction;
      return {
        formula: "Original value = result value ÷ (percentage ÷ 100)",
        steps: [
          `${formatNumber(percent)} ÷ 100 = ${formatNumber(fraction)}`,
          `${formatNumber(resultValue)} ÷ ${formatNumber(fraction)} = ${formatNumber(result)}`,
        ],
        answer: `Original value = ${formatNumber(result)}`,
      };
    }
    case "add-percent":
    case "subtract-percent": {
      const base = getNumber(values, "base");
      percent = getNumber(values, "percent");
      if (base === null) return invalidNumber("number");
      if (percent === null) return invalidNumber("percentage");
      if (base < 0 || percent < 0) return nonNegativeMessage();
      const change = base * percent / 100;
      const result = mode === "add-percent" ? base + change : base - change;
      const operator = mode === "add-percent" ? "+" : "−";
      const action = mode === "add-percent" ? "added" : "subtracted";
      return {
        formula: mode === "add-percent"
          ? "Result = number × (1 + percentage ÷ 100)"
          : "Result = number × (1 − percentage ÷ 100)",
        steps: [
          `${formatNumber(base)} × ${formatNumber(percent)} ÷ 100 = ${formatNumber(change)}`,
          `${formatNumber(base)} ${operator} ${formatNumber(change)} = ${formatNumber(result)}`,
        ],
        answer: `${formatNumber(percent)}% ${action}: ${formatNumber(result)}`,
      };
    }
  }
}
