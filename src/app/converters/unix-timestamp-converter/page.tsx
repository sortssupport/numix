import type { Metadata } from "next";
import { createRouteMetadata } from "@/lib/seo";
import { UnixTimestampConverter } from "@/components/unix-timestamp-converter";
import { ConverterToolPage } from "@/components/converter-page";

const canonicalPath = "/converters/unix-timestamp-converter";

export const metadata: Metadata = createRouteMetadata({
  title: "Unix Timestamp Converter",
  description: "Convert Unix timestamps to readable UTC/local dates and back. Supports seconds and milliseconds without silent unit confusion. Free and private.",
  path: canonicalPath,
});

export default function UnixTimestampConverterPage() {
  return (
    <ConverterToolPage
      slug="unix-timestamp-converter"
      canonicalPath={canonicalPath}
      intro="Convert Unix timestamps to readable dates and dates back to Unix time. Seconds and milliseconds are chosen explicitly — never swapped silently."
      relatedSlugs={["time-zone-converter", "data-storage-converter", "number-base-converter"]}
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
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr><th>Unix Timestamp (Seconds)</th><th>Milliseconds</th><th>UTC Date &amp; Time</th></tr>
              </thead>
              <tbody>
                <tr><td>0</td><td>0</td><td>1970-01-01 00:00:00 UTC (Epoch)</td></tr>
                <tr><td>1,000,000,000</td><td>1,000,000,000,000</td><td>2001-09-09 01:46:40 UTC</td></tr>
                <tr><td>1,700,000,000</td><td>1,700,000,000,000</td><td>2023-11-14 22:13:20 UTC</td></tr>
                <tr><td>1,800,000,000</td><td>1,800,000,000,000</td><td>2027-01-15 08:00:00 UTC</td></tr>
              </tbody>
            </table>
          </div>
          <p><strong>Worked Example:</strong> A 10-digit timestamp like 1735689600 is in seconds (2025-01-01 00:00:00 UTC), whereas a 13-digit timestamp like 1735689600000 is in milliseconds.</p>
          <p><strong>What is a Unix timestamp (Epoch time)?</strong> A Unix timestamp counts the number of seconds (or milliseconds) that have elapsed since 00:00:00 UTC on 1 January 1970, excluding leap seconds. Because it is a single integer independent of time zones and daylight saving rules, databases, REST APIs, JWT tokens, server logs, and distributed systems store dates as Unix timestamps and convert them to local time only when displaying them to users.</p>
          <p><strong>Seconds vs Milliseconds in practice:</strong> Languages like Python, PHP, Go, and C/Unix `time()` typically return 10-digit seconds, while JavaScript (`Date.now()`), Java (`System.currentTimeMillis()`), and many JSON APIs use 13-digit milliseconds. Mixing the two is one of the most common bugs in web development—passing seconds where milliseconds are expected produces dates in January 1970, while passing milliseconds as seconds produces dates thousands of years in the future. This converter keeps both units explicit so you can debug API payloads, cron schedules, and log entries accurately.</p>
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
