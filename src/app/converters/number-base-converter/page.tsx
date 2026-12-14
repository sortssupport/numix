import type { Metadata } from "next";
import { createRouteMetadata } from "@/lib/seo";
import { NumberBaseConverter } from "@/components/number-base-converter";
import { ConverterToolPage } from "@/components/converter-page";

const canonicalPath = "/converters/number-base-converter";

export const metadata: Metadata = createRouteMetadata({
  title: "Number Base Converter",
  description: "Convert integers between binary, octal, decimal, hexadecimal and custom bases 2–36 with BigInt exact math and step-by-step explanations. Free and private.",
  path: canonicalPath,
});

export default function NumberBaseConverterPage() {
  return (
    <ConverterToolPage
      slug="number-base-converter"
      canonicalPath={canonicalPath}
      intro="Convert whole numbers between binary, octal, decimal, hex and any custom base from 2 to 36 using exact BigInt arithmetic — no floating-point rounding."
      relatedSlugs={["data-storage-converter", "percentage-calculator", "unix-timestamp-converter"]}
      faqs={[
        { question: "Which bases are supported?", answer: "Binary (2), octal (8), decimal (10), hexadecimal (16) and any custom integer base from 2 to 36." },
        { question: "Can I convert fractions?", answer: "No. BigInt supports integers only. Decimal points are rejected with a clear validation message." },
        { question: "Are negative numbers supported?", answer: "Yes. A leading minus is preserved; the magnitude is converted exactly, then the sign is reapplied." },
        { question: "Are my values stored?", answer: "No. Conversion runs locally with no API or storage." },
      ]}
      formulaHeading="How base conversion works"
      formulaBody={(
        <>
          <p>Parse the input digits in the source base to a BigInt decimal value using positional notation, then emit digits in the destination base by successive division.</p>
          <p>Large integers stay exact because BigInt never uses IEEE-754 floating-point for the conversion.</p>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr><th>Decimal (Base 10)</th><th>Binary (Base 2)</th><th>Octal (Base 8)</th><th>Hexadecimal (Base 16)</th></tr>
              </thead>
              <tbody>
                <tr><td>10</td><td>1010</td><td>12</td><td>A</td></tr>
                <tr><td>15</td><td>1111</td><td>17</td><td>F</td></tr>
                <tr><td>42</td><td>101010</td><td>52</td><td>2A</td></tr>
                <tr><td>255</td><td>11111111</td><td>377</td><td>FF</td></tr>
              </tbody>
            </table>
          </div>
          <p><strong>Worked Example:</strong> Converting decimal 255 to hex: 255 ÷ 16 = 15 remainder 15 (F), so 255₁₀ = FF₁₆.</p>
        </>
      )}
      example="Decimal 255 is hexadecimal FF, octal 377 and binary 11111111. Custom base 36 can use digits 0–9 and A–Z."
      howToHeading="How to use this number base converter"
      howTo={[
        "Enter an integer using digits valid for the input base (optional leading minus).",
        "Choose input and output bases, or pick Custom for any base 2–36.",
        "Read the result, all common bases and the step-by-step explanation.",
        "Copy the result if needed. Nothing is stored.",
      ]}
    >
      <NumberBaseConverter />
    </ConverterToolPage>
  );
}
