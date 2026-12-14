import type { Metadata } from "next";
import { createRouteMetadata } from "@/lib/seo";
import { TemperatureConverter } from "@/components/temperature-converter";
import { ConverterToolPage } from "@/components/converter-page";

const canonicalPath = "/converters/temperature-converter";

export const metadata: Metadata = createRouteMetadata({
  title: "Temperature Converter",
  description: "Convert Celsius, Fahrenheit and Kelvin instantly with absolute-zero validation, formula steps and all-scale comparison. Free and private.",
  path: canonicalPath,
});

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
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr><th>Reference Point</th><th>Celsius (°C)</th><th>Fahrenheit (°F)</th><th>Kelvin (K)</th></tr>
              </thead>
              <tbody>
                <tr><td>Absolute zero</td><td>−273.15 °C</td><td>−459.67 °F</td><td>0 K</td></tr>
                <tr><td>Water freezing</td><td>0 °C</td><td>32 °F</td><td>273.15 K</td></tr>
                <tr><td>Room temperature</td><td>25 °C</td><td>77 °F</td><td>298.15 K</td></tr>
                <tr><td>Normal body temp</td><td>37 °C</td><td>98.6 °F</td><td>310.15 K</td></tr>
                <tr><td>Water boiling</td><td>100 °C</td><td>212 °F</td><td>373.15 K</td></tr>
              </tbody>
            </table>
          </div>
          <p><strong>Worked Example:</strong> To convert 30 °C to Fahrenheit: (30 × 9 ÷ 5) + 32 = 54 + 32 = 86 °F. To convert 98.6 °F to Celsius: (98.6 − 32) × 5 ÷ 9 = 37 °C.</p>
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
