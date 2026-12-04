"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/productAnalytics";
import { useMomentWhen } from "./Letter";
import { Btn, Notice, Panel, Stat, Unsupported } from "./ui";

/**
 * Sound level from the microphone. A browser gets the signal level (dBFS), not true sound pressure,
 * so we add an offset that puts a normal laptop/phone mic close to a real meter and say it's an estimate.
 * Echo cancellation, noise suppression and auto gain are turned off, or the browser would flatten the level.
 */
const OFFSET = 94;
const SCALE = [
  { db: 30, name: "Whisper, quiet bedroom" },
  { db: 45, name: "Quiet office, library" },
  { db: 60, name: "Normal conversation" },
  { db: 70, name: "Busy restaurant, vacuum" },
  { db: 85, name: "Heavy traffic. Long exposure can harm hearing" },
  { db: 100, name: "Motorbike, loud concert" },
];

export function DecibelMeter(props: { page?: string }) {
  void props.page;
  const [state, setState] = useState<"off" | "on" | "denied" | "unsupported">("off");
  const [now, setNow] = useState(0);
  const [stats, setStats] = useState({ min: 0, max: 0, avg: 0, n: 0 });
  const stop = useRef<() => void>(() => {});
  const sum = useRef(0);
  const startedAt = useRef(0);
  const [secs, setSecs] = useState(0);

  useEffect(() => () => stop.current(), []);

  async function start() {
    if (!navigator.mediaDevices?.getUserMedia) return setState("unsupported");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const buf = new Float32Array(analyser.fftSize);
      sum.current = 0;
      startedAt.current = Date.now();
      setStats({ min: 0, max: 0, avg: 0, n: 0 });
      let smooth = 0;
      const id = setInterval(() => {
        analyser.getFloatTimeDomainData(buf);
        let sq = 0;
        for (const v of buf) sq += v * v;
        const rms = Math.sqrt(sq / buf.length);
        const db = Math.max(0, Math.min(130, 20 * Math.log10(rms || 1e-8) + OFFSET));
        smooth = smooth ? smooth * 0.7 + db * 0.3 : db;
        const v = Math.round(smooth);
        setNow(v);
        sum.current += v;
        setStats((s) => {
          const n = s.n + 1;
          return { n, min: s.n ? Math.min(s.min, v) : v, max: Math.max(s.max, v), avg: Math.round(sum.current / n) };
        });
        setSecs(Math.floor((Date.now() - startedAt.current) / 1000));
      }, 100);
      stop.current = () => {
        clearInterval(id);
        stream.getTracks().forEach((t) => t.stop());
        void ctx.close();
      };
      setState("on");
      track("tool_started", { tool: "decibel-meter" });
    } catch {
      setState("denied");
    }
  }

  const off = () => {
    stop.current();
    stop.current = () => {};
    setState("off");
  };

  useMomentWhen(state === "on" && secs >= 6, `about ${stats.avg} dB around you`, 500);

  const pct = Math.min(100, (now / 120) * 100);
  const level = now >= 85 ? "#d94040" : now >= 70 ? "#f3b23c" : "#22a25a";
  const near = [...SCALE].reverse().find((s) => now >= s.db - 5);

  return (
    <Panel className="space-y-5">
      {state === "unsupported" ? <Unsupported what="Using the microphone" /> : null}
      {state === "denied" ? <Notice tone="warn">The browser blocked the microphone. Allow it from the icon in the address bar, then press Start again.</Notice> : null}

      <div className="rounded-[22px] bg-[var(--background-deep)] px-5 py-7 text-center">
        <div className="text-[64px] font-bold leading-none tabular-nums sm:text-[80px]" aria-live="polite">
          {state === "on" ? now : "–"}
          <span className="ml-2 text-[24px] font-semibold text-[var(--foreground-muted)]">dB</span>
        </div>
        <p className="mt-2 min-h-[22px] text-[15px] text-[var(--foreground-muted)]">{state === "on" && near ? `About as loud as: ${near.name.toLowerCase()}` : "Press Start and allow the microphone"}</p>
        <div className="mt-5 h-4 overflow-hidden rounded-full bg-white" aria-hidden>
          <div className="h-full rounded-full transition-[width] duration-100" style={{ width: `${state === "on" ? pct : 0}%`, background: level }} />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {state === "on" ? (
          <Btn tone="ghost" onClick={off}>
            Stop
          </Btn>
        ) : (
          <Btn onClick={start}>Start measuring</Btn>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Stat label="Average" value={stats.n ? stats.avg : "–"} sub="dB" />
        <Stat label="Lowest" value={stats.n ? stats.min : "–"} sub="dB" />
        <Stat label="Highest" value={stats.n ? stats.max : "–"} sub="dB" />
      </div>

      <div>
        <h3 className="mb-2 text-[15px] font-semibold">How loud is that?</h3>
        <ul className="space-y-1.5 text-[14px]">
          {SCALE.map((s) => (
            <li key={s.db} className="flex gap-3">
              <span className="w-14 shrink-0 font-semibold tabular-nums">{s.db} dB</span>
              <span className="text-[var(--foreground-muted)]">{s.name}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-[13px] text-[var(--foreground-muted)]">
        This is an estimate. Phone and laptop microphones aren&apos;t calibrated, so readings can be off by 5 to 10 dB. Nothing is recorded or sent anywhere.
      </p>
    </Panel>
  );
}
