import type { Metadata } from "next";
import { UnixTimestampConverter } from "@/components/unix-timestamp-converter";
import { ConverterToolPage } from "@/components/converter-page";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const canonicalPath = "/converters/unix-timestamp-converter";

export const metadata: Metadata = {
  title: "Unix Timestamp Converter",
  description: "Convert Unix timestamps to readable UTC/local dates and back. Supports seconds and milliseconds without silent unit confusion. Free and private.",
  alternates: { canonical: canonicalPath },
  openGraph: {
    title: "Unix Timestamp Converter | NUMIX",
    description: "Show ISO 8601, Unix seconds, Unix milliseconds and the live current timestamp.",
    url: `${SITE_URL}${canonicalPath}`,
    siteName: SITE_NAME,
    type: "website",
  },
};

export default function UnixTimestampConverterPage() {
  return (
    <ConverterToolPage
      slug="unix-timestamp-converter"
      canonicalPath={canonicalPath}
      intro="Convert Unix timestamps to readable dates and dates back to Unix time. Seconds and milliseconds are chosen explicitly — never swapped silently."
      relatedSlugs={["time-zone-converter", "date-difference-calculator", "time-calculator"]}
      faqs={[
        { question: "What is a Unix timestamp?", answer: "The number of seconds (or milliseconds) since 1970-01-01 00:00:00 UTC." },
        { question: "How do I avoid confusing seconds and milliseconds?", answer: "Choose the unit explicitly. Values that look like the other unit show a warning, but the converter never auto-switches units." },
        { question: "What formats are shown?", answer: "ISO 8601 UTC, a readable UTC string, a local-time string, Unix seconds and Unix milliseconds." },
        { question: "Are my values stored?", answer: "No. Conversion uses JavaScript Date locally with no API or storage." },
      ]}
      formulaHeading="How Unix conversion works"
      formulaBody={(
        <>
          <p>Timestamp → date: interpret the number as seconds or milliseconds since the Unix epoch, then format in UTC and local time.</p>
          <p>Date → timestamp: parse the chosen UTC or local wall time with JavaScript Date, then report both second and millisecond epoch values.</p>
        </>
      )}
      example="Timestamp 0 is 1970-01-01T00:00:00.000Z. 1700000000 seconds is 2023-11-14T22:13:20.000Z."
      howToHeading="How to use this Unix timestamp converter"
      howTo={[
        "Choose Timestamp → Date or Date → Timestamp.",
        "Enter a timestamp with an explicit seconds/milliseconds unit, or enter a date/time as UTC or local.",
        "Read ISO 8601, UTC, local, seconds and milliseconds. Use the live current timestamp if needed.",
        "Copy the result. Invalid or out-of-range values show a clear error.",
      ]}
    >
      <UnixTimestampConverter />
    </ConverterToolPage>
  );
}
