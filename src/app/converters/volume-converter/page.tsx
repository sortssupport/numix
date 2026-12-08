import type { Metadata } from "next";
import { VolumeConverter } from "@/components/volume-converter";
import { ConverterToolPage } from "@/components/converter-page";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const canonicalPath = "/converters/volume-converter";

export const metadata: Metadata = {
  title: "Volume Converter",
  description: "Convert millilitres, litres, cubic metres, cubic inches, cubic feet, US gallons/quarts/cups and imperial gallons. US and Imperial units are clearly labelled. Free and private.",
  alternates: { canonical: canonicalPath },
  openGraph: {
    title: "Volume Converter | NUMIX",
    description: "Swap metric, US and Imperial volume units with an all-unit comparison table.",
    url: `${SITE_URL}${canonicalPath}`,
    siteName: SITE_NAME,
    type: "website",
  },
};

export default function VolumeConverterPage() {
  return (
    <ConverterToolPage
      slug="volume-converter"
      canonicalPath={canonicalPath}
      intro="Convert liquid and cubic volumes with exact litre-based factors. US customary and imperial gallons are labelled separately so they are never confused."
      relatedSlugs={["area-converter", "length-converter", "weight-converter"]}
      faqs={[
        { question: "Which volume units are supported?", answer: "Millilitre, litre, cubic centimetre, cubic metre, cubic inch, cubic foot, US gallon, US quart, US cup and imperial gallon." },
        { question: "What is the difference between US and imperial gallons?", answer: "1 US gallon = 3.785411784 L. 1 imperial gallon = 4.54609 L exactly. They are different units and stay clearly labelled." },
        { question: "Is a millilitre the same as a cubic centimetre?", answer: "Yes for practical conversion: 1 mL = 1 cm³ = 0.001 L." },
        { question: "Are my values stored?", answer: "No. Conversions run locally with no API or storage." },
      ]}
      formulaHeading="How volume conversion works"
      formulaBody={(
        <>
          <p>Converted volume = amount × (litres per source unit ÷ litres per destination unit).</p>
          <p>US and Imperial labels are shown in the selectors and comparison table so the systems stay distinct.</p>
        </>
      )}
      example="1 L ≈ 0.264172 US gal and ≈ 0.219969 Imp gal. Same litre, different gallon definitions."
      howToHeading="How to use this volume converter"
      howTo={[
        "Enter an amount and choose from and to units. Check US vs Imperial labels.",
        "Use Swap to reverse the pair and read the result instantly.",
        "Review the all-unit comparison table and litre intermediate.",
        "Copy the result if needed. Nothing is stored.",
      ]}
    >
      <VolumeConverter />
    </ConverterToolPage>
  );
}
