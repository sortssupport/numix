import type { Metadata } from "next";
import { NumberBaseConverter } from "@/components/number-base-converter";
import { ConverterToolPage } from "@/components/converter-page";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const canonicalPath = "/converters/number-base-converter";

export const metadata: Metadata = {
  title: "Number Base Converter",
  description: "Convert integers between binary, octal, decimal, hexadecimal and custom bases 2–36 with BigInt exact math and step-by-step explanations. Free and private.",
  alternates: { canonical: canonicalPath },
  openGraph: {
    title: "Number Base Converter | NUMIX",
    description: "Exact BigInt base conversion with negative integers, validation and worked steps.",
    url: `${SITE_URL}${canonicalPath}`,
    siteName: SITE_NAME,
    type: "website",
  },
};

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
