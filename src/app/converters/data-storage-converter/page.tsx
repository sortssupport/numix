import type { Metadata } from "next";
import { DataStorageConverter } from "@/components/data-storage-converter";
import { ConverterToolPage } from "@/components/converter-page";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const canonicalPath = "/converters/data-storage-converter";

export const metadata: Metadata = {
  title: "Data Storage Converter",
  description: "Convert bits, bytes, KB/MB/GB/TB/PB and KiB/MiB/GiB/TiB. Decimal SI and binary IEC modes keep GB distinct from GiB. Free and private.",
  alternates: { canonical: canonicalPath },
  openGraph: {
    title: "Data Storage Converter | NUMIX",
    description: "Compare SI (×1000) and IEC (×1024) storage units with a full comparison table.",
    url: `${SITE_URL}${canonicalPath}`,
    siteName: SITE_NAME,
    type: "website",
  },
};

export default function DataStorageConverterPage() {
  return (
    <ConverterToolPage
      slug="data-storage-converter"
      canonicalPath={canonicalPath}
      intro="Convert data sizes with exact byte factors. Decimal SI prefixes (KB, MB, GB) stay distinct from binary IEC prefixes (KiB, MiB, GiB)."
      relatedSlugs={["number-base-converter", "unix-timestamp-converter", "percentage-calculator"]}
      faqs={[
        { question: "What is the difference between GB and GiB?", answer: "1 GB = 1000³ bytes (decimal SI). 1 GiB = 1024³ bytes (binary IEC). They are different units and both remain available." },
        { question: "What do the SI and IEC modes do?", answer: "Modes highlight which naming system you are focusing on. Exact unit factors never change — KB stays ×1000 and KiB stays ×1024." },
        { question: "How many bits are in a byte?", answer: "Exactly 8. Bit conversions go through bytes as 1 bit = 1/8 byte." },
        { question: "Are my values stored?", answer: "No. Conversions run locally with no API or storage." },
      ]}
      formulaHeading="How storage conversion works"
      formulaBody={(
        <>
          <p>Converted size = amount × (bytes per source unit ÷ bytes per destination unit).</p>
          <p>SI prefixes use powers of 1000. IEC prefixes use powers of 1024. MB ≠ MiB.</p>
        </>
      )}
      example="1 GB = 1,000,000,000 B. 1 GiB = 1,073,741,824 B. Converting 1 GB → GiB yields about 0.931323 GiB."
      howToHeading="How to use this data storage converter"
      howTo={[
        "Choose Decimal SI or Binary IEC mode for guidance.",
        "Enter an amount and pick from/to units (GB and GiB both available).",
        "Read the result, byte intermediate and comparison table.",
        "Copy the result if needed. Nothing is stored.",
      ]}
    >
      <DataStorageConverter />
    </ConverterToolPage>
  );
}
