import type { Metadata } from "next";
import { TimeZoneConverter } from "@/components/time-zone-converter";
import { ConverterToolPage } from "@/components/converter-page";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const canonicalPath = "/converters/time-zone-converter";

export const metadata: Metadata = {
  title: "Time Zone Converter",
  description: "Convert date and time between IANA time zones for India, USA, UK, UAE, Japan, Australia and more. DST-aware via browser Intl. Free and private.",
  alternates: { canonical: canonicalPath },
  openGraph: {
    title: "Time Zone Converter | NUMIX",
    description: "Swap time zones with UTC offsets and daylight saving status for the selected instant.",
    url: `${SITE_URL}${canonicalPath}`,
    siteName: SITE_NAME,
    type: "website",
  },
};

export default function TimeZoneConverterPage() {
  return (
    <ConverterToolPage
      slug="time-zone-converter"
      canonicalPath={canonicalPath}
      intro="Convert a local date and time between IANA zones. Offsets and daylight saving come from the browser Intl database for that instant — not fixed year-round UTC offsets."
      relatedSlugs={["unix-timestamp-converter", "time-calculator", "date-difference-calculator"]}
      faqs={[
        { question: "Which time zones are included?", answer: "Major cities across India, USA, UK, UAE, Japan, Australia plus UTC, Europe, Canada, Brazil, Singapore, China, Hong Kong and New Zealand — all as IANA identifiers." },
        { question: "How is daylight saving handled?", answer: "Offsets are computed with Intl for the selected date and time. Zones that observe DST use the correct seasonal offset; fixed-offset zones like Asia/Kolkata or America/Phoenix do not invent DST." },
        { question: "Do you use fixed UTC offsets?", answer: "No for DST regions. The converter never assumes a permanent +5:30 / −5:00 style offset when the IANA zone has seasonal rules." },
        { question: "Are my values stored?", answer: "No. Conversion uses browser Intl only — no API or storage." },
      ]}
      formulaHeading="How time zone conversion works"
      formulaBody={(
        <>
          <p>Your wall-clock date/time is interpreted in the source IANA zone to find the UTC instant, then formatted in the destination zone.</p>
          <p>UTC offsets shown are valid for that instant and may differ across DST transitions.</p>
        </>
      )}
      example="12:00 in Asia/Kolkata is 01:30 the same calendar day in America/New_York when Eastern is on standard time (UTC−05:00), or 02:30 when Eastern is on daylight saving (UTC−04:00)."
      howToHeading="How to use this time zone converter"
      howTo={[
        "Pick a date and local time.",
        "Choose source and destination IANA time zones. Use Swap to reverse them.",
        "Read destination date/time, UTC, offsets and DST status.",
        "Copy the summary if needed. Nothing is stored.",
      ]}
    >
      <TimeZoneConverter />
    </ConverterToolPage>
  );
}
