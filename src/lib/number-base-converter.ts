export type NumberBaseMode = 2 | 8 | 10 | 16 | "custom";

export type NumberBaseConversion = {
  input: string;
  fromBase: number;
  toBase: number;
  negative: boolean;
  decimal: bigint;
  output: string;
  allBases: Array<{ base: number; label: string; value: string }>;
  steps: Array<{ label: string; detail: string }>;
  notes: string[];
};

export type NumberBaseError = {
  error: string;
};

const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function isValidBase(base: number) {
  return Number.isInteger(base) && base >= 2 && base <= 36;
}

export function digitValue(ch: string) {
  const upper = ch.toUpperCase();
  const index = DIGITS.indexOf(upper);
  return index;
}

export function parseBigIntInBase(raw: string, base: number): { value: bigint; negative: boolean } | { error: string } {
  if (!isValidBase(base)) return { error: "Base must be an integer from 2 to 36." };
  const trimmed = raw.trim().replace(/\s+/g, "");
  if (!trimmed) return { error: "Enter a number." };
  if (trimmed.includes(".") || trimmed.includes(",")) {
    return { error: "BigInt conversion supports integers only — fractional/decimal points are not allowed." };
  }

  let negative = false;
  let body = trimmed;
  if (body.startsWith("+")) body = body.slice(1);
  if (body.startsWith("-")) {
    negative = true;
    body = body.slice(1);
  }
  if (!body) return { error: "Enter digits after the optional sign." };
  if (body.startsWith("0b") || body.startsWith("0B") || body.startsWith("0x") || body.startsWith("0X") || body.startsWith("0o") || body.startsWith("0O")) {
    return { error: "Enter digits only — do not include 0b/0x/0o prefixes." };
  }

  let value = BigInt(0);
  const baseBig = BigInt(base);
  for (const ch of body) {
    const digit = digitValue(ch);
    if (digit < 0 || digit >= base) {
      return { error: `Digit "${ch}" is invalid in base ${base}.` };
    }
    value = value * baseBig + BigInt(digit);
  }

  return { value: negative ? -value : value, negative };
}

export function formatBigIntInBase(value: bigint, base: number): string {
  if (!isValidBase(base)) throw new Error("Invalid base");
  if (value === BigInt(0)) return "0";
  const negative = value < BigInt(0);
  let n = negative ? -value : value;
  const baseBig = BigInt(base);
  let out = "";
  while (n > BigInt(0)) {
    const rem = Number(n % baseBig);
    out = DIGITS[rem] + out;
    n /= baseBig;
  }
  return negative ? `-${out}` : out;
}

function explainToDecimal(rawBody: string, base: number, absolute: bigint): Array<{ label: string; detail: string }> {
  const steps: Array<{ label: string; detail: string }> = [];
  if (base === 10) {
    steps.push({ label: "Already decimal", detail: `Value is ${absolute.toString(10)} in base 10.` });
    return steps;
  }

  const digits = [...rawBody.toUpperCase()];
  const terms = digits.map((ch, index) => {
    const power = digits.length - 1 - index;
    const d = digitValue(ch);
    return `${d}×${base}^${power}`;
  });
  steps.push({
    label: "Positional expansion",
    detail: terms.join(" + "),
  });
  steps.push({
    label: "Decimal result",
    detail: `${rawBody.toUpperCase()}₍${base}₎ = ${absolute.toString(10)}₍₁₀₎`,
  });
  return steps;
}

function explainFromDecimal(absolute: bigint, toBase: number, outputAbs: string): Array<{ label: string; detail: string }> {
  const steps: Array<{ label: string; detail: string }> = [];
  if (toBase === 10) {
    steps.push({ label: "Target is decimal", detail: `Result remains ${absolute.toString(10)}.` });
    return steps;
  }

  const remainders: string[] = [];
  let n = absolute;
  const baseBig = BigInt(toBase);
  if (n === BigInt(0)) {
    steps.push({ label: "Successive division", detail: "0 ÷ any base leaves remainder 0." });
    return steps;
  }
  while (n > BigInt(0) && remainders.length < 64) {
    const rem = Number(n % baseBig);
    remainders.push(`${n.toString(10)} ÷ ${toBase} → rem ${DIGITS[rem]}`);
    n /= baseBig;
  }
  if (n > BigInt(0)) {
    steps.push({
      label: "Successive division (sample)",
      detail: `${remainders.slice(0, 12).join("; ")}; … continue until quotient is 0.`,
    });
  } else {
    steps.push({
      label: "Successive division",
      detail: remainders.join("; "),
    });
  }
  steps.push({
    label: "Read remainders upward",
    detail: `Digits (least significant last collected → reverse) give ${outputAbs}₍${toBase}₎.`,
  });
  return steps;
}

export function convertNumberBase(inputs: {
  value: string;
  fromBase: number;
  toBase: number;
}): NumberBaseConversion | NumberBaseError {
  const { value, fromBase, toBase } = inputs;
  if (!isValidBase(fromBase)) return { error: "Input base must be an integer from 2 to 36." };
  if (!isValidBase(toBase)) return { error: "Output base must be an integer from 2 to 36." };

  const parsed = parseBigIntInBase(value, fromBase);
  if ("error" in parsed) return parsed;

  const { value: decimal, negative } = parsed;
  const output = formatBigIntInBase(decimal, toBase);
  const absolute = decimal < BigInt(0) ? -decimal : decimal;
  const rawBody = value.trim().replace(/\s+/g, "").replace(/^[+-]/, "");

  const allBases = [
    { base: 2, label: "Binary", value: formatBigIntInBase(decimal, 2) },
    { base: 8, label: "Octal", value: formatBigIntInBase(decimal, 8) },
    { base: 10, label: "Decimal", value: formatBigIntInBase(decimal, 10) },
    { base: 16, label: "Hexadecimal", value: formatBigIntInBase(decimal, 16) },
  ];
  if (toBase !== 2 && toBase !== 8 && toBase !== 10 && toBase !== 16) {
    allBases.push({ base: toBase, label: `Base ${toBase}`, value: output });
  }
  if (fromBase !== 2 && fromBase !== 8 && fromBase !== 10 && fromBase !== 16 && fromBase !== toBase) {
    allBases.splice(0, 0, { base: fromBase, label: `Base ${fromBase}`, value: formatBigIntInBase(decimal, fromBase) });
  }

  const steps = [
    ...explainToDecimal(rawBody, fromBase, absolute),
    ...explainFromDecimal(absolute, toBase, output.replace(/^-/, "")),
  ];
  if (negative) {
    steps.push({ label: "Sign", detail: "A leading minus is preserved; magnitude is converted, then the sign is reapplied." });
  }

  return {
    input: value.trim(),
    fromBase,
    toBase,
    negative,
    decimal,
    output,
    allBases,
    steps,
    notes: [
      "Conversion uses JavaScript BigInt for exact integer arithmetic — no floating-point rounding.",
      "BigInt supports integers only. Fractional values (e.g. 3.14) are not converted.",
      "Digits beyond 9 use A–Z (case-insensitive) for bases up to 36.",
    ],
  };
}
