import type { Metadata } from "next";
import { createRouteMetadata } from "@/lib/seo";
import { TimeZoneConverter } from "@/components/time-zone-converter";
import { ConverterToolPage } from "@/components/converter-page";

const canonicalPath = "/converters/time-zone-converter";

export const metadata: Metadata = createRouteMetadata({
  title: "Time Zone Converter",
  description: "Convert date and time between IANA time zones for India, USA, UK, UAE, Japan, Australia and more. DST-aware via browser Intl. Free and private.",
  path: canonicalPath,
});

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
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr><th>Time Zone</th><th>Standard / DST Offset</th><th>Difference vs IST (UTC+5:30)</th></tr>
              </thead>
              <tbody>
                <tr><td>UTC (Coordinated Universal Time)</td><td>UTC+0:00</td><td>5 hours 30 minutes behind IST</td></tr>
                <tr><td>GMT / BST (London, UK)</td><td>UTC+0:00 / UTC+1:00</td><td>5h 30m / 4h 30m behind IST</td></tr>
                <tr><td>EST / EDT (New York, USA)</td><td>UTC−5:00 / UTC−4:00</td><td>10h 30m / 9h 30m behind IST</td></tr>
                <tr><td>PST / PDT (Los Angeles, USA)</td><td>UTC−8:00 / UTC−7:00</td><td>13h 30m / 12h 30m behind IST</td></tr>
                <tr><td>GST (Dubai, UAE)</td><td>UTC+4:00</td><td>1 hour 30 minutes behind IST</td></tr>
                <tr><td>SGT (Singapore)</td><td>UTC+8:00</td><td>2 hours 30 minutes ahead of IST</td></tr>
                <tr><td>JST (Tokyo, Japan)</td><td>UTC+9:00</td><td>3 hours 30 minutes ahead of IST</td></tr>
              </tbody>
            </table>
          </div>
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
