"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/productAnalytics";
import { useMomentWhen } from "./Letter";
import { Btn, Notice, Panel, Stat } from "./ui";

const BUTTONS = [
  { id: 0, name: "Left" },
  { id: 1, name: "Middle" },
  { id: 2, name: "Right" },
  { id: 3, name: "Back" },
  { id: 4, name: "Forward" },
];

/** Two clicks of the same button closer than this are almost never on purpose: a worn switch "chattering". */
const CHATTER_MS = 80;

/**
 * Mouse test: press every button and scroll inside the pad. Shows which buttons work, counts clicks,
 * scroll up/down, and flags accidental double clicks (two clicks under 80 ms apart).
 */
export function MouseTest(props: { page?: string }) {
  void props.page;
  const [down, setDown] = useState<Set<number>>(new Set());
  const [counts, setCounts] = useState<number[]>([0, 0, 0, 0, 0]);
  const [doubles, setDoubles] = useState<number[]>([0, 0, 0, 0, 0]);
  const [scroll, setScroll] = useState({ up: 0, down: 0 });
  const [gap, setGap] = useState<number | null>(null);
  const lastAt = useRef<number[]>([0, 0, 0, 0, 0]);
  const started = useRef(false);
  const pad = useRef<HTMLDivElement>(null);

  // A non-passive listener, so scrolling inside the pad counts without scrolling the page.
  useEffect(() => {
    const el = pad.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setScroll((s) => (e.deltaY < 0 ? { ...s, up: s.up + 1 } : { ...s, down: s.down + 1 }));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const onDown = (e: React.PointerEvent | React.MouseEvent) => {
    const b = e.button;
    if (b < 0 || b > 4) return;
    e.preventDefault();
    if (!started.current) {
      started.current = true;
      track("tool_started", { tool: "mouse-test" });
    }
    const now = performance.now();
    const since = now - lastAt.current[b];
    lastAt.current[b] = now;
    if (b === 0) setGap(lastAt.current[0] && since < 2000 ? Math.round(since) : null);
    setCounts((c) => c.map((n, i) => (i === b ? n + 1 : n)));
    if (since < CHATTER_MS) setDoubles((d) => d.map((n, i) => (i === b ? n + 1 : n)));
    setDown((s) => new Set(s).add(b));
  };
  const onUp = (e: React.PointerEvent | React.MouseEvent) => setDown((s) => {
    const n = new Set(s);
    n.delete(e.button);
    return n;
  });

  const reset = () => {
    setCounts([0, 0, 0, 0, 0]);
    setDoubles([0, 0, 0, 0, 0]);
    setScroll({ up: 0, down: 0 });
    setGap(null);
    lastAt.current = [0, 0, 0, 0, 0];
  };

  const totalDoubles = doubles.reduce((a, b) => a + b, 0);
  const works = counts[0] > 0 && counts[2] > 0 && scroll.up + scroll.down > 0;
  useMomentWhen(works, totalDoubles ? `${totalDoubles} accidental double clicks found` : "left, right and scroll all work", 3000);

  return (
    <Panel className="space-y-5">
      <div
        role="application"
        aria-label="Mouse test pad. Click every button and scroll here."
        onPointerDown={onDown}
        onPointerUp={onUp}
        onAuxClick={(e) => e.preventDefault()}
        onContextMenu={(e) => e.preventDefault()}
        ref={pad}
        className="flex min-h-[240px] touch-none select-none flex-col items-center justify-center gap-5 rounded-[22px] border-[1.5px] border-dashed border-[#1c1917]/40 bg-[var(--background-deep)] px-4 py-8 text-center"
      >
        <svg viewBox="0 0 120 180" className="h-[150px] w-auto" aria-hidden>
          <rect x="6" y="6" width="108" height="168" rx="54" fill="#fff" stroke="#1c1917" strokeWidth="3" />
          <path d="M60 6 V78" stroke="#1c1917" strokeWidth="3" />
          <path d="M6 78 H114" stroke="#1c1917" strokeWidth="3" />
          <path d="M60 6 A54 54 0 0 0 6 60 V78 H60 Z" fill={down.has(0) ? "#22a25a" : counts[0] ? "#c9ecd6" : "#fff"} stroke="#1c1917" strokeWidth="3" />
          <path d="M60 6 A54 54 0 0 1 114 60 V78 H60 Z" fill={down.has(2) ? "#22a25a" : counts[2] ? "#c9ecd6" : "#fff"} stroke="#1c1917" strokeWidth="3" />
          <rect x="52" y="24" width="16" height="34" rx="8" fill={down.has(1) ? "#22a25a" : counts[1] || scroll.up + scroll.down ? "#c9ecd6" : "#fff"} stroke="#1c1917" strokeWidth="3" />
        </svg>
        <p className="max-w-[420px] text-[15px] text-[var(--foreground-muted)]">Click every button and scroll inside this box. Each part turns green when it works.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {BUTTONS.map((b) => (
          <Stat key={b.id} label={b.name} value={counts[b.id]} sub={doubles[b.id] ? `${doubles[b.id]} double` : "clicks"} />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Stat label="Scroll up" value={scroll.up} />
        <Stat label="Scroll down" value={scroll.down} />
        <Stat label="Last click gap" value={gap ?? "–"} sub="ms, left" />
      </div>

      {totalDoubles ? (
        <Notice tone="warn">
          Your mouse sent {totalDoubles} click{totalDoubles > 1 ? "s" : ""} less than {CHATTER_MS} ms after the one before. Nobody clicks that fast on purpose, so the switch is probably double clicking by itself.
        </Notice>
      ) : counts[0] >= 20 ? (
        <Notice>{counts[0]} left clicks and no accidental double clicks. Your left button looks healthy.</Notice>
      ) : null}

      <Btn tone="ghost" onClick={reset}>
        Reset
      </Btn>
    </Panel>
  );
}
