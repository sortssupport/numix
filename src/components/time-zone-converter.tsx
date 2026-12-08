"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeftRight, Check, ChevronDown, Copy, RotateCcw, ShieldCheck } from "lucide-react";
import {
  TIME_ZONES,
  convertTimeZones,
  formatOffsetMinutes,
  nowLocalInputs,
} from "@/lib/time-zone-converter";
import { markToolUsed } from "@/lib/recent-tools";

const defaults = {
  date: "2026-01-15",
  time: "12:00",
  from: "Asia/Kolkata",
  to: "America/New_York",
};

export function TimeZoneConverter() {
  const [date, setDate] = useState(defaults.date);
  const [time, setTime] = useState(defaults.time);
  const [from, setFrom] = useState(defaults.from);
  const [to, setTo] = useState(defaults.to);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    markToolUsed("time-zone-converter");
    const now = nowLocalInputs();
    // The page is prerendered, so the browser clock can only be read after hydration.
    /* eslint-disable react-hooks/set-state-in-effect */
    setDate(now.date);
    setTime(now.time);
    setMounted(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (copyState === "idle") return;
    const timeout = window.setTimeout(() => setCopyState("idle"), 2200);
    return () => window.clearTimeout(timeout);
  }, [copyState]);

  const conversion = useMemo(
    () => convertTimeZones({ date, time, from, to }),
    [date, from, time, to],
  );

  const swap = () => {
    setFrom(to);
    setTo(from);
    setCopyState("idle");
  };

  const reset = () => {
    const now = nowLocalInputs();
    setDate(now.date);
    setTime(now.time);
    setFrom(defaults.from);
    setTo(defaults.to);
    setCopyState("idle");
  };

  const resultText = useMemo(() => {
    if (!conversion) return "";
    return [
      `Source (${conversion.from}): ${conversion.source.formatted}`,
      `Destination (${conversion.to}): ${conversion.destination.formatted}`,
      `UTC: ${conversion.utc.formatted}`,
      `Source offset: ${formatOffsetMinutes(conversion.source.offsetMinutes)}`,
      `Destination offset: ${formatOffsetMinutes(conversion.destination.offsetMinutes)}`,
      `Difference: ${conversion.offsetDifferenceLabel}`,
      `DST: ${conversion.dstNote}`,
    ].join("\n");
  }, [conversion]);

  const copyResult = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(`Time Zone Converter\n${resultText}`);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  return (
    <section className="calculator-panel tz-converter-panel" aria-label="Time zone converter">
      <div className="calculator-panel-heading">
        <div>
          <h2>Convert a date and time</h2>
        </div>
      </div>

      <p className="tz-mode-note">
        Uses browser <code>Intl</code> IANA time zones. Offsets and daylight saving follow the selected date — never a fixed year-round offset for DST regions.
      </p>

      <div className="tz-layout">
        <div className="tz-form">
          <div className="tz-input-row">
            <label className="calculator-field">
              <span className="field-label">Date</span>
              <span className="field-control">
                <input
                  type="date"
                  value={date}
                  onChange={(event) => {
                    setDate(event.target.value);
                    setCopyState("idle");
                  }}
                  aria-label="Source date"
                />
              </span>
            </label>
            <label className="calculator-field">
              <span className="field-label">Time</span>
              <span className="field-control">
                <input
                  type="time"
                  step={1}
                  value={time.length === 5 ? time : time.slice(0, 5)}
                  onChange={(event) => {
                    setTime(event.target.value);
                    setCopyState("idle");
                  }}
                  aria-label="Source time"
                />
              </span>
            </label>
          </div>

          <div className="tz-pair-row">
            <label className="calculator-field" htmlFor="tz-from">
              <span className="field-label">Source time zone</span>
              <span className="tz-select-wrap">
                <select
                  id="tz-from"
                  value={from}
                  aria-label="Source time zone"
                  onChange={(event) => {
                    setFrom(event.target.value);
                    setCopyState("idle");
                  }}
                >
                  {TIME_ZONES.map((zone) => (
                    <option key={zone.id} value={zone.id}>
                      {zone.label} — {zone.city} ({zone.id})
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </span>
            </label>

            <button type="button" className="tz-swap" onClick={swap} aria-label="Swap time zones">
              <ArrowLeftRight size={16} />
              <span>Swap</span>
            </button>

            <label className="calculator-field" htmlFor="tz-to">
              <span className="field-label">Destination time zone</span>
              <span className="tz-select-wrap">
                <select
                  id="tz-to"
                  value={to}
                  aria-label="Destination time zone"
                  onChange={(event) => {
                    setTo(event.target.value);
                    setCopyState("idle");
                  }}
                >
                  {TIME_ZONES.map((zone) => (
                    <option key={zone.id} value={zone.id}>
                      {zone.label} — {zone.city} ({zone.id})
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </span>
            </label>
          </div>
        </div>

        <div className="tz-summary">
          <div className="tz-summary-top">
            <span className="tz-summary-icon"><Check size={17} /></span>
            <span>Destination time</span>
          </div>
          {conversion && mounted ? (
            <>
              <strong className="tz-main-amount">{conversion.destination.formatted}</strong>
              <span className="tz-summary-caption">{conversion.to}</span>
              <div className="tz-summary-divider" />
              <dl className="tz-summary-list">
                <div>
                  <dt>Source</dt>
                  <dd>{conversion.source.formatted}</dd>
                </div>
                <div>
                  <dt>UTC</dt>
                  <dd>{conversion.utc.formatted}</dd>
                </div>
                <div>
                  <dt>Offset Δ</dt>
                  <dd>{conversion.offsetDifferenceLabel}</dd>
                </div>
              </dl>
            </>
          ) : (
            <p className="tz-invalid">{mounted ? "Enter a valid date and time." : "Loading local clock…"}</p>
          )}
        </div>
      </div>

      <div className="calculator-actions tz-actions">
        <button type="button" className="reset-button" onClick={reset}>
          <RotateCcw size={15} /> Reset
        </button>
        <button type="button" className="primary-button" disabled={!conversion} onClick={copyResult}>
          <Copy size={15} /> {copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : "Copy result"}
        </button>
      </div>
      {copyState === "error" && (
        <p className="copy-error" role="status">Clipboard access is unavailable.</p>
      )}

      {conversion && mounted && (
        <div className="tz-details">
          <section className="tz-detail-card" aria-labelledby="tz-offsets-heading">
            <div className="tz-detail-heading">
              <div>
                <h3 id="tz-offsets-heading">UTC offsets for this instant</h3>
              </div>
            </div>
            <dl className="tz-offset-grid">
              <div>
                <dt>Source ({conversion.from})</dt>
                <dd>
                  {formatOffsetMinutes(conversion.source.offsetMinutes)}
                  <span>{conversion.source.isDST ? "DST active" : conversion.source.isDST === false ? "Standard time" : "DST n/a"}</span>
                </dd>
              </div>
              <div>
                <dt>Destination ({conversion.to})</dt>
                <dd>
                  {formatOffsetMinutes(conversion.destination.offsetMinutes)}
                  <span>{conversion.destination.isDST ? "DST active" : conversion.destination.isDST === false ? "Standard time" : "DST n/a"}</span>
                </dd>
              </div>
              <div>
                <dt>Source local ISO</dt>
                <dd>{conversion.source.isoLocal}</dd>
              </div>
              <div>
                <dt>Destination local ISO</dt>
                <dd>{conversion.destination.isoLocal}</dd>
              </div>
            </dl>
            <p className="tz-dst-note">{conversion.dstNote}</p>
          </section>
        </div>
      )}

      {conversion && (
        <div className="tz-assumptions" role="note">
          <strong>Notes</strong>
          <ul>
            {conversion.notes.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      )}

      <div className="calculator-privacy">
        <ShieldCheck size={16} /> Conversion runs in your browser with Intl. No API or storage.
      </div>
    </section>
  );
}
