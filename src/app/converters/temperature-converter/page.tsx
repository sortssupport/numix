import type { Metadata } from "next";
import { TemperatureConverter } from "@/components/temperature-converter";
import { ConverterToolPage } from "@/components/converter-page";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const canonicalPath = "/converters/temperature-converter";

export const metadata: Metadata = {
  title: "Temperature Converter",
  description: "Convert Celsius, Fahrenheit and Kelvin instantly with absolute-zero validation, formula steps and all-scale comparison. Free and private.",
  alternates: { canonical: canonicalPath },
  openGraph: {
    title: "Temperature Converter | NUMIX",
    description: "Swap °C, °F and K with clear formulas. Values below absolute zero are rejected.",
    url: `${SITE_URL}${canonicalPath}`,
    siteName: SITE_NAME,
    type: "website",
  },
};

export default function TemperatureConverterPage() {
  return (
    <ConverterToolPage
      slug="temperature-converter"
      canonicalPath={canonicalPath}
      intro="Convert temperatures between Celsius, Fahrenheit and Kelvin with exact formulas and absolute-zero validation."
      relatedSlugs={["length-converter", "weight-converter", "area-converter"]}
      faqs={[
        { question: "Which scales are supported?", answer: "Celsius (°C), Fahrenheit (°F) and Kelvin (K)." },
        { question: "How is conversion calculated?", answer: "Values convert through Celsius: °C = (°F − 32) × 5/9 and °C = K − 273.15, then to the destination scale." },
        { question: "What happens below absolute zero?", answer: "Inputs below −273.15 °C, −459.67 °F or 0 K are rejected." },
        { question: "Are my values stored?", answer: "No. Conversion runs locally with no API or storage." },
      ]}
      formulaHeading="How temperature conversion works"
      formulaBody={(
        <>
          <p>Convert the input to Celsius, then convert Celsius to the destination scale.</p>
          <p>°F = °C × 9/5 + 32 · K = °C + 273.15</p>
        </>
      )}
      example="0 °C = 32 °F = 273.15 K. −40 °C = −40 °F."
      howToHeading="How to use this temperature converter"
      howTo={[
        "Enter a temperature and choose from/to scales.",
        "Use Swap to reverse the pair.",
        "Read the result, Celsius intermediate and formula steps.",
        "Copy the result if needed. Nothing is stored.",
      ]}
    >
      <TemperatureConverter />
    </ConverterToolPage>
  );
}
