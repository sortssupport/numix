import type { Metadata } from "next";
import { AreaConverter } from "@/components/area-converter";
import { ConverterToolPage } from "@/components/converter-page";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const canonicalPath = "/converters/area-converter";

export const metadata: Metadata = {
  title: "Area Converter",
  description: "Convert mm², cm², m², km², hectares, acres, in², ft², yd² and mi² with exact constants, formula steps and a reference table. Free and private.",
  alternates: { canonical: canonicalPath },
  openGraph: {
    title: "Area Converter | NUMIX",
    description: "Swap metric and imperial area units with an all-unit reference table.",
    url: `${SITE_URL}${canonicalPath}`,
    siteName: SITE_NAME,
    type: "website",
  },
};

export default function AreaConverterPage() {
  return (
    <ConverterToolPage
      slug="area-converter"
      canonicalPath={canonicalPath}
      intro="Convert between metric and imperial area units with exact square-metre factors, a clear formula and a full reference table."
      relatedSlugs={["length-converter", "volume-converter", "weight-converter"]}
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
