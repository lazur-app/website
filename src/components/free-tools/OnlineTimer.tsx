"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/productAnalytics";
import { useMomentWhen } from "./Letter";
import { Btn, Panel } from "./ui";

const PRESETS = [1, 3, 5, 10, 15, 25, 30, 60];
const pad = (n: number) => String(n).padStart(2, "0");
const fmt = (ms: number, tenths = false) => {
  const t = Math.max(0, ms);
  const h = Math.floor(t / 3600000), m = Math.floor((t % 3600000) / 60000), s = Math.floor((t % 60000) / 1000);
  const base = h ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
  return tenths ? `${base}.${Math.floor((t % 1000) / 100)}` : base;
};

function beep() {
  try {
    const ctx = new AudioContext();
    [0, 0.35, 0.7, 1.4, 1.75, 2.1].forEach((at) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + at);
      g.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + 0.25);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + at);
      o.stop(ctx.currentTime + at + 0.3);
    });
    setTimeout(() => void ctx.close(), 3000);
  } catch {
    /* no audio */
  }
}

/**
 * Countdown timer and stopwatch. Time comes from the clock (Date.now), not from counting ticks,
 * so it stays right when the tab is in the background. The alarm plays with Web Audio.
 */
export function OnlineTimer(props: { page?: string }) {
  const startMin = props.page === "5-minute" ? 5 : props.page === "10-minute" ? 10 : props.page === "pomodoro" ? 25 : 5;
  const [mode, setMode] = useState<"timer" | "stopwatch">(props.page === "stopwatch" ? "stopwatch" : "timer");
  const [total, setTotal] = useState(startMin * 60000);
  const [left, setLeft] = useState(startMin * 60000);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [rang, setRang] = useState(false);
  const [sw, setSw] = useState({ base: 0, since: null as number | null });
  const [laps, setLaps] = useState<number[]>([]);
  const [now, setNow] = useState(0);
  const [custom, setCustom] = useState({ h: 0, m: startMin, s: 0 });
  const box = useRef<HTMLDivElement>(null);
  const title = useRef("");

  const running = mode === "timer" ? endAt !== null : sw.since !== null;
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(t);
  }, [running]);

  // Timer reaching zero.
  useEffect(() => {
    if (endAt === null || now < endAt) return;
    const done = setTimeout(() => {
      setEndAt(null);
      setLeft(0);
      setRang(true);
      beep();
      track("tool_completed", { tool: "online-timer", minutes: Math.round(total / 60000) });
    }, 0);
    return () => clearTimeout(done);
  }, [now, endAt, total]);

  const remaining = endAt !== null ? Math.max(0, endAt - now) : left;
  const elapsed = sw.base + (sw.since !== null ? now - sw.since : 0);

  useEffect(() => {
    if (!title.current) title.current = document.title;
    if (mode === "timer" && endAt !== null) document.title = `${fmt(remaining)} · Timer`;
    else if (mode === "timer" && rang) document.title = "Time's up · Timer";
    else document.title = title.current;
  }, [remaining, endAt, rang, mode]);
  useEffect(() => () => void (title.current && (document.title = title.current)), []);

  const setTime = (ms: number) => {
    setEndAt(null);
    setTotal(ms);
    setLeft(ms);
    setRang(false);
  };
  const startTimer = () => {
    if (left <= 0) return;
    const t = Date.now();
    setNow(t);
    setEndAt(t + left);
    setRang(false);
    track("tool_started", { tool: "online-timer", mode: "timer" });
  };
  const pauseTimer = () => {
    if (endAt === null) return;
    setLeft(Math.max(0, endAt - Date.now()));
    setEndAt(null);
  };
  const swToggle = () => {
    const t = Date.now();
    setNow(t);
    if (sw.since === null) {
      setSw({ base: sw.base, since: t });
      if (!sw.base) track("tool_started", { tool: "online-timer", mode: "stopwatch" });
    } else setSw({ base: sw.base + t - sw.since, since: null });
  };

  useMomentWhen(rang || laps.length >= 3, rang ? "time's up" : `${laps.length} laps`, 1800);

  const big = mode === "timer" ? fmt(remaining) : fmt(elapsed, true);
  return (
    <Panel className="space-y-5">
      <div className="flex gap-2">
        <Btn tone={mode === "timer" ? "dark" : "ghost"} onClick={() => setMode("timer")}>
          Timer
        </Btn>
        <Btn tone={mode === "stopwatch" ? "dark" : "ghost"} onClick={() => setMode("stopwatch")}>
          Stopwatch
        </Btn>
      </div>

      <div ref={box} className={`flex flex-col items-center justify-center rounded-[22px] px-5 py-8 text-center [&:fullscreen]:bg-[#1c1917] [&:fullscreen]:text-white ${rang && mode === "timer" ? "animate-pulse bg-[#fdecec]" : "bg-[var(--background-deep)]"}`}>
        <div className="font-bold leading-none tabular-nums [font-size:clamp(56px,16vw,120px)] [:fullscreen_&]:[font-size:22vw]">{big}</div>
        {rang && mode === "timer" ? <div className="mt-3 text-[18px] font-bold">Time&apos;s up</div> : null}
        {mode === "timer" && total > 0 ? (
          <div className="mt-5 h-2 w-full max-w-[420px] overflow-hidden rounded-full bg-[#1c1917]/10">
            <div className="h-full bg-[#1c1917] transition-[width] duration-100" style={{ width: `${(remaining / total) * 100}%` }} />
          </div>
        ) : null}
      </div>

      {mode === "timer" ? (
        <>
          <div className="flex flex-wrap gap-2">
            {endAt !== null ? (
              <Btn onClick={pauseTimer}>Pause</Btn>
            ) : (
              <Btn onClick={startTimer} disabled={left <= 0}>
                {left < total && left > 0 ? "Resume" : "Start"}
              </Btn>
            )}
            <Btn tone="ghost" onClick={() => setTime(total)}>
              Reset
            </Btn>
            <Btn tone="ghost" onClick={() => void box.current?.requestFullscreen?.().catch(() => {})}>
              Full screen
            </Btn>
          </div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((m) => (
              <button key={m} type="button" onClick={() => setTime(m * 60000)} className={`min-h-[44px] rounded-full border-[1.5px] px-4 text-[14px] font-semibold ${total === m * 60000 ? "border-[#1c1917] bg-[#1c1917] text-white" : "border-[#1c1917]/30 bg-white hover:border-[#1c1917]"}`}>
                {m < 60 ? `${m} min` : "1 hour"}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-end gap-2 text-[14px]">
            {(["h", "m", "s"] as const).map((k) => (
              <label key={k} className="block">
                <span className="mb-1 block font-medium">{k === "h" ? "Hours" : k === "m" ? "Minutes" : "Seconds"}</span>
                <input type="number" min={0} max={k === "h" ? 99 : 59} value={custom[k]} onChange={(e) => setCustom({ ...custom, [k]: Math.max(0, Math.min(k === "h" ? 99 : 59, Math.floor(+e.target.value || 0))) })} className="h-11 w-20 rounded-2xl border-[1.5px] border-[#1c1917]/25 px-3 text-[16px] tabular-nums" />
              </label>
            ))}
            <Btn tone="ghost" onClick={() => setTime((custom.h * 3600 + custom.m * 60 + custom.s) * 1000)}>
              Set
            </Btn>
          </div>
        </>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            <Btn onClick={swToggle}>{sw.since !== null ? "Stop" : elapsed ? "Resume" : "Start"}</Btn>
            <Btn tone="ghost" disabled={sw.since === null} onClick={() => setLaps((l) => [elapsed, ...l])}>
              Lap
            </Btn>
            <Btn
              tone="ghost"
              onClick={() => {
                setSw({ base: 0, since: null });
                setLaps([]);
              }}
            >
              Reset
            </Btn>
            <Btn tone="ghost" onClick={() => void box.current?.requestFullscreen?.().catch(() => {})}>
              Full screen
            </Btn>
          </div>
          {laps.length ? (
            <ol className="divide-y divide-[#1c1917]/10 rounded-2xl border-[1.5px] border-[#1c1917]/15 text-[15px] tabular-nums">
              {laps.map((t, i) => (
                <li key={laps.length - i} className="flex justify-between px-4 py-2">
                  <span>Lap {laps.length - i}</span>
                  <span className="text-[var(--foreground-muted)]">+{fmt(t - (laps[i + 1] ?? 0), true)}</span>
                  <span className="font-semibold">{fmt(t, true)}</span>
                </li>
              ))}
            </ol>
          ) : null}
        </>
      )}
      <p className="text-[13px] text-[var(--foreground-muted)]">The time keeps going correctly if you switch tabs, and the tab title shows what&apos;s left. Keep this tab open for the alarm, and turn your volume up.</p>
    </Panel>
  );
}
