import type { Metadata } from "next";
import { createRouteMetadata } from "@/lib/seo";
import { DataStorageConverter } from "@/components/data-storage-converter";
import { ConverterToolPage } from "@/components/converter-page";

const canonicalPath = "/converters/data-storage-converter";

export const metadata: Metadata = createRouteMetadata({
  title: "Data Storage Converter",
  description: "Convert bits, bytes, KB/MB/GB/TB/PB and KiB/MiB/GiB/TiB. Decimal SI and binary IEC modes keep GB distinct from GiB. Free and private.",
  path: canonicalPath,
});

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
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr><th>Unit</th><th>Decimal SI (×1,000)</th><th>Binary IEC (×1,024)</th><th>Bytes Difference</th></tr>
              </thead>
              <tbody>
                <tr><td>1 KB / KiB</td><td>1,000 B</td><td>1,024 B</td><td>+2.4%</td></tr>
                <tr><td>1 MB / MiB</td><td>1,000,000 B</td><td>1,048,576 B</td><td>+4.9%</td></tr>
                <tr><td>1 GB / GiB</td><td>1,000,000,000 B</td><td>1,073,741,824 B</td><td>+7.4%</td></tr>
                <tr><td>1 TB / TiB</td><td>1,000 GB</td><td>1,024 GiB</td><td>+10.0%</td></tr>
              </tbody>
            </table>
          </div>
          <p><strong>Worked Example:</strong> A 500 GB (decimal SI) SSD holds 500 × 10⁹ bytes, which operating systems report as 500,000,000,000 ÷ 1,073,741,824 ≈ 465.66 GiB.</p>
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
