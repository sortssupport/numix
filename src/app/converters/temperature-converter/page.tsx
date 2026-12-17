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
          <p><strong>Understanding the three temperature scales:</strong> Celsius (°C) is the metric standard used worldwide for weather forecasts, cooking, and everyday science, with 0 °C as the freezing point of water and 100 °C as its boiling point at standard atmospheric pressure. Fahrenheit (°F) is used primarily in the United States for weather, oven temperatures, and body temperature, where 32 °F is freezing and 212 °F is boiling. Kelvin (K) is the SI base unit for thermodynamic temperature used in physics, chemistry, and engineering; it starts at absolute zero (0 K = −273.15 °C), the theoretical point where all thermal motion ceases, and uses the same degree interval as Celsius.</p>
          <p><strong>Quick mental estimation trick:</strong> To roughly convert Celsius to Fahrenheit in your head, double the Celsius value and add 30 (e.g., 20 °C × 2 + 30 = 70 °F, compared to the exact 68 °F). For precise baking, medical fever checks (37 °C = 98.6 °F), or laboratory work, always use the exact linear formula above. Note that −40 °C and −40 °F are the exact same temperature.</p>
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
