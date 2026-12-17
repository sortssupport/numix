import type { Metadata } from "next";
import { createRouteMetadata } from "@/lib/seo";
import { AreaConverter } from "@/components/area-converter";
import { ConverterToolPage } from "@/components/converter-page";

const canonicalPath = "/converters/area-converter";

export const metadata: Metadata = createRouteMetadata({
  title: "Area Unit Converter (sq ft to sq m, Acre, Bigha) | NUMIX",
  description: "Convert sq ft to sq meter, acres to hectares, sq yards (gaj), bigha, kanal, and km² instantly with exact conversion factors and a quick lookup table.",
  path: canonicalPath,
});

export default function AreaConverterPage() {
  return (
    <ConverterToolPage
      slug="area-converter"
      heading="Area Unit Converter (sq ft, Acre, Hectare)"
      canonicalPath={canonicalPath}
      intro="Convert between metric and imperial area units with exact square-metre factors, a clear formula and a full reference table."
      relatedSlugs={["length-converter", "volume-converter", "weight-converter", "temperature-converter"]}
      faqs={[
        { question: "Which area units are supported?", answer: "Square millimetre, square centimetre, square metre, square kilometre, hectare, acre, square inch, square foot, square yard and square mile." },
        { question: "How accurate are the conversions?", answer: "Factors are exact international definitions based on the metre (and derived imperial lengths). 1 acre = 4046.8564224 m²." },
        { question: "How is the conversion calculated?", answer: "Amount × (m² per source unit ÷ m² per destination unit)." },
        { question: "Are my values stored?", answer: "No. Everything runs locally with no API or storage." },
      ]}
      formulaHeading="How area conversion works"
      formulaBody={(
        <>
          <p>Converted area = amount × (square metres per source unit ÷ square metres per destination unit).</p>
          <p>Every unit is defined exactly in square metres so the reference table stays consistent.</p>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr><th>Area Unit</th><th>Square Feet (sq ft)</th><th>Square Meters (sq m)</th><th>Acres / Hectares</th></tr>
              </thead>
              <tbody>
                <tr><td>1 sq ft</td><td>1 sq ft</td><td>0.0929 sq m</td><td>0.00002296 acres</td></tr>
                <tr><td>100 sq yd (100 Gaj)</td><td>900 sq ft</td><td>83.6127 sq m</td><td>0.02066 acres</td></tr>
                <tr><td>1 Acre</td><td>43,560 sq ft</td><td>4,046.86 sq m</td><td>0.4047 hectares</td></tr>
                <tr><td>1 Hectare</td><td>107,639.1 sq ft</td><td>10,000 sq m</td><td>2.4711 acres</td></tr>
              </tbody>
            </table>
          </div>
          <p><strong>Indian Land Units Note:</strong> 1 Gaj = 1 sq yard (9 sq ft). Regional units like <em>Bigha</em> and <em>Kanal</em> vary by state (for example, 1 Kanal = 5,445 sq ft in Punjab/Haryana; 1 Pucca Bigha = 27,225 sq ft in UP/Rajasthan). Convert to sq ft or sq m first for exact comparisons.</p>
          <p><strong>Real Estate Tip:</strong> Always verify whether a property listing quotes carpet area, built-up area, or super built-up area before converting between sq ft and sq m.</p>
        </>
      )}
      example="1 m² = 10.7639 ft². The same area is also 10,000 cm² and about 0.000247105 acres."
      howToHeading="How to use this area converter"
      howTo={[
        "Enter an amount and choose from and to units. Use Swap to reverse the pair.",
        "Read the converted area, unit factors and square-metre intermediate.",
        "Review the formula and the conversion reference table.",
        "Copy the result if needed. Nothing is stored.",
      ]}
    >
      <AreaConverter />
    </ConverterToolPage>
  );
}
