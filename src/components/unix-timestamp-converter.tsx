"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Copy, RotateCcw, ShieldCheck } from "lucide-react";
import {
  convertFromDateTime,
  convertFromTimestamp,
  currentUnixSnapshot,
  detectLikelyUnit,
  type TimestampUnit,
  type UnixDirection,
} from "@/lib/unix-timestamp-converter";
import { markToolUsed } from "@/lib/recent-tools";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function localDefaults() {
  const now = new Date();
  return {
    date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
    time: `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`,
  };
}

export function UnixTimestampConverter() {
  const [direction, setDirection] = useState<UnixDirection>("fromTimestamp");
  // Stable SSR defaults — live clock values are applied after mount.
  const [timestamp, setTimestamp] = useState("1700000000");
  const [unit, setUnit] = useState<TimestampUnit>("seconds");
  const [date, setDate] = useState("2023-11-14");
  const [time, setTime] = useState("22:13");
  const [asUtc, setAsUtc] = useState(true);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const [live, setLive] = useState<ReturnType<typeof currentUnixSnapshot> | null>(null);

  useEffect(() => {
    markToolUsed("unix-timestamp-converter");
    const locals = localDefaults();
    // The page is prerendered, so the browser clock can only be read after hydration.
    /* eslint-disable react-hooks/set-state-in-effect */
    setTimestamp(String(Math.floor(Date.now() / 1000)));
    setDate(locals.date);
    setTime(locals.time.slice(0, 5));
    setLive(currentUnixSnapshot());
    /* eslint-enable react-hooks/set-state-in-effect */
    const id = window.setInterval(() => setLive(currentUnixSnapshot()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (copyState === "idle") return;
    const timeout = window.setTimeout(() => setCopyState("idle"), 2200);
    return () => window.clearTimeout(timeout);
  }, [copyState]);

  const conversion = useMemo(() => {
    if (direction === "fromTimestamp") return convertFromTimestamp(timestamp, unit);
    return convertFromDateTime({ date, time, asUtc });
  }, [asUtc, date, direction, time, timestamp, unit]);

  const guessed = detectLikelyUnit(timestamp);

  const reset = () => {
    const now = Date.now();
    setDirection("fromTimestamp");
    setTimestamp(String(Math.floor(now / 1000)));
    setUnit("seconds");
    const locals = localDefaults();
    setDate(locals.date);
    setTime(locals.time.slice(0, 5));
    setAsUtc(true);
    setCopyState("idle");
  };

  const resultText = useMemo(() => {
    if (!conversion.isValid) return "";
    return [
      `ISO 8601 (UTC): ${conversion.isoUtc}`,
      `UTC: ${conversion.utcDisplay}`,
      `Local: ${conversion.localDisplay}`,
      `Unix seconds: ${conversion.seconds}`,
      `Unix milliseconds: ${conversion.milliseconds}`,
      `Interpreted as: ${conversion.unit}`,
    ].join("\n");
  }, [conversion]);

  const copyResult = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(`Unix Timestamp Converter\n${resultText}`);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  };

  const useLive = () => {
    if (!live) return;
    setDirection("fromTimestamp");
    setUnit("milliseconds");
    setTimestamp(String(live.milliseconds));
    setCopyState("idle");
  };

  return (
    <section className="calculator-panel unix-converter-panel" aria-label="Unix timestamp converter">
      <div className="calculator-panel-heading">
        <div>
          <h2>Convert Unix time</h2>
        </div>
      </div>

      {live && (
        <div className="unix-live" role="status">
          <div>
            <strong>Current timestamp</strong>
            <p>
              {live.seconds} s · {live.milliseconds} ms
              <span> · {live.isoUtc}</span>
            </p>
          </div>
          <button type="button" className="unix-live-btn" onClick={useLive}>Use now</button>
        </div>
      )}

      <div className="unix-mode-toggle" role="group" aria-label="Conversion direction">
        <button
          type="button"
          className={direction === "fromTimestamp" ? "active" : ""}
          aria-pressed={direction === "fromTimestamp"}
          onClick={() => setDirection("fromTimestamp")}
        >
          Timestamp → Date
        </button>
        <button
          type="button"
          className={direction === "fromDateTime" ? "active" : ""}
          aria-pressed={direction === "fromDateTime"}
          onClick={() => setDirection("fromDateTime")}
        >
          Date → Timestamp
        </button>
      </div>

      <div className="unix-layout">
        <div className="unix-form">
          {direction === "fromTimestamp" ? (
            <>
              <label className="calculator-field">
                <span className="field-label">Unix timestamp</span>
                <span className="field-control">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={timestamp}
                    onChange={(event) => {
                      setTimestamp(event.target.value);
                      setCopyState("idle");
                    }}
                    placeholder="e.g. 1700000000"
                    aria-label="Unix timestamp"
                    spellCheck={false}
                  />
                </span>
              </label>
              <div className="unix-unit-toggle" role="group" aria-label="Timestamp unit">
                <button
                  type="button"
                  className={unit === "seconds" ? "active" : ""}
                  aria-pressed={unit === "seconds"}
                  onClick={() => setUnit("seconds")}
                >
                  Seconds
                </button>
                <button
                  type="button"
                  className={unit === "milliseconds" ? "active" : ""}
                  aria-pressed={unit === "milliseconds"}
                  onClick={() => setUnit("milliseconds")}
                >
                  Milliseconds
                </button>
              </div>
              {guessed && guessed !== unit && (
                <p className="unix-warn" role="status">
                  This value looks like {guessed}. Seconds and milliseconds are never swapped automatically — pick the unit explicitly.
                </p>
              )}
            </>
          ) : (
            <>
              <div className="unix-input-row">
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
                    />
                  </span>
                </label>
                <label className="calculator-field">
                  <span className="field-label">Time</span>
                  <span className="field-control">
                    <input
                      type="time"
                      step={1}
                      value={time}
                      onChange={(event) => {
                        setTime(event.target.value);
                        setCopyState("idle");
                      }}
                    />
                  </span>
                </label>
              </div>
              <div className="unix-unit-toggle" role="group" aria-label="Date time reference">
                <button
                  type="button"
                  className={asUtc ? "active" : ""}
                  aria-pressed={asUtc}
                  onClick={() => setAsUtc(true)}
                >
                  As UTC
                </button>
                <button
                  type="button"
                  className={!asUtc ? "active" : ""}
                  aria-pressed={!asUtc}
                  onClick={() => setAsUtc(false)}
                >
                  As local
                </button>
              </div>
            </>
          )}
        </div>

        <div className="unix-summary">
          <div className="unix-summary-top">
            <span className="unix-summary-icon"><Check size={17} /></span>
            <span>{conversion.isValid ? "Converted instant" : "Validation"}</span>
          </div>
          {conversion.isValid ? (
            <>
              <strong className="unix-main-amount">{conversion.isoUtc}</strong>
              <span className="unix-summary-caption">ISO 8601 (UTC)</span>
              <div className="unix-summary-divider" />
              <dl className="unix-summary-list">
                <div><dt>UTC</dt><dd>{conversion.utcDisplay}</dd></div>
                <div><dt>Local</dt><dd>{conversion.localDisplay}</dd></div>
                <div><dt>Seconds</dt><dd>{conversion.seconds}</dd></div>
                <div><dt>Milliseconds</dt><dd>{conversion.milliseconds}</dd></div>
              </dl>
              {conversion.warnings.map((warning) => (
                <p className="unix-warn" key={warning}>{warning}</p>
              ))}
            </>
          ) : (
            <p className="unix-invalid">{conversion.error}</p>
          )}
        </div>
      </div>

      <div className="calculator-actions unix-actions">
        <button type="button" className="reset-button" onClick={reset}>
          <RotateCcw size={15} /> Reset
        </button>
        <button type="button" className="primary-button" disabled={!conversion.isValid} onClick={copyResult}>
          <Copy size={15} /> {copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : "Copy result"}
        </button>
      </div>

      {conversion.isValid && (
        <div className="unix-assumptions" role="note">
          <strong>Notes</strong>
          <ul>
            {conversion.notes.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      )}

      <div className="calculator-privacy">
        <ShieldCheck size={16} /> Conversion uses JavaScript Date locally. Nothing is stored.
      </div>
    </section>
  );
}
