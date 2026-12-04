"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/productAnalytics";
import { useMomentWhen } from "./Letter";
import { Btn, Notice, Panel, Stat } from "./ui";

const COMMON = [24, 30, 48, 50, 60, 72, 75, 90, 100, 120, 144, 160, 165, 170, 175, 180, 200, 240, 280, 360, 480, 500];
const nearest = (hz: number) => COMMON.reduce((a, b) => (Math.abs(b - hz) < Math.abs(a - hz) ? b : a));

/**
 * Measures how often the browser draws a frame (requestAnimationFrame), which follows the
 * display's refresh rate, and shows moving blocks at that speed to spot stutter.
 */
export function RefreshRateTest() {
  const [hz, setHz] = useState(0);
  const [live, setLive] = useState(0);
  const [drops, setDrops] = useState(0);
  const [hidden, setHidden] = useState(false);
  const [run, setRun] = useState(0);
  const lanes = useRef<(HTMLDivElement | null)[]>([]);
  const strip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0, last = 0, x = 0;
    const gaps: number[] = [];
    let window1s: number[] = [];
    let dropped = 0;
    let lastUi = 0;
    const tick = (t: number) => {
      if (last) {
        const d = t - last;
        if (d < 250) {
          gaps.push(d);
          if (gaps.length > 240) gaps.shift();
          window1s.push(t);
          window1s = window1s.filter((w) => t - w < 1000);
          const sorted = [...gaps].sort((a, b) => a - b);
          const med = sorted[Math.floor(sorted.length / 2)];
          if (gaps.length > 30 && d > med * 1.6) dropped++;
          // Update the numbers 4 times a second, not every frame.
          if (t - lastUi > 250) {
            lastUi = t;
            if (gaps.length >= 60) setHz(Math.round(1000 / med));
            setLive(window1s.length);
            setDrops(dropped);
          }
        }
      }
      last = t;
      // Each lane moves a fixed number of pixels per frame, so faster screens move it faster.
      const w = strip.current?.clientWidth ?? 600;
      x = (x + 1) % 100000;
      lanes.current.forEach((el, i) => {
        if (el) el.style.transform = `translateX(${(x * [4, 8, 16][i]) % (w - 32)}px)`;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const vis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", vis);
    track("tool_started", { tool: "refresh-rate-test" });
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [run]);

  const guess = hz ? nearest(hz) : 0;
  useMomentWhen(hz > 0 && live > 0, `your screen runs at about ${guess} Hz`, 3500);

  return (
    <Panel className="space-y-5">
      <div className="rounded-[22px] bg-[var(--background-deep)] px-5 py-7 text-center">
        <div className="text-[13px] font-semibold text-[var(--foreground-muted)]">Your refresh rate</div>
        <div className="mt-1 text-[56px] font-bold leading-none tabular-nums sm:text-[72px]">{hz ? `${guess} Hz` : "Measuring…"}</div>
        {hz && guess !== hz ? <div className="mt-2 text-[14px] text-[var(--foreground-muted)]">Measured {hz} Hz</div> : null}
      </div>
      <div className="flex flex-wrap gap-3">
        <Stat label="Frames this second" value={String(live)} />
        <Stat label="Skipped frames" value={String(drops)} />
        <Btn tone="ghost" onClick={() => setRun((r) => r + 1)}>
          Measure again
        </Btn>
      </div>
      <div ref={strip} className="space-y-3 overflow-hidden rounded-[22px] border-[1.5px] border-[#1c1917]/20 bg-[#1c1917] p-4">
        {["Slow", "Medium", "Fast"].map((name, i) => (
          <div key={name} className="relative h-12">
            <span className="absolute right-0 top-0 text-[11px] text-white/50">{name}</span>
            <div ref={(el) => { lanes.current[i] = el; }} className="absolute left-0 top-2 h-8 w-8 rounded-lg bg-white will-change-transform" />
          </div>
        ))}
      </div>
      {hidden ? <Notice tone="warn">This tab is in the background, so the browser slowed it down. Come back to this tab and press Measure again.</Notice> : null}
      <p className="text-[13px] text-[var(--foreground-muted)]">
        The browser draws one frame per screen refresh, so counting frames shows the rate your screen is running at right now. If a 144 Hz monitor shows 60 Hz, check the refresh rate in your display settings, your cable (some HDMI cables cap at 60 Hz) and that battery saver is off. Close other heavy tabs for a steady reading.
      </p>
    </Panel>
  );
}
