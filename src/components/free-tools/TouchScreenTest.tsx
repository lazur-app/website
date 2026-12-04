"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/productAnalytics";
import { useMomentWhen } from "./Letter";
import { Btn, Panel, Stat } from "./ui";

const COLS = 8, ROWS = 12;

/**
 * Touch screen test: draw with your fingers (every touch point gets its own color, so you see
 * multi-touch), and a grid mode that marks every cell you touch to find dead zones.
 */
export function TouchScreenTest() {
  const [mode, setMode] = useState<"draw" | "grid">("draw");
  const [max, setMax] = useState(0);
  const [now, setNow] = useState(0);
  const [hit, setHit] = useState<Set<number>>(new Set());
  const canvas = useRef<HTMLCanvasElement>(null);
  const last = useRef(new Map<number, { x: number; y: number }>());
  const started = useRef(false);

  // Size the canvas to its box at device resolution.
  useEffect(() => {
    const c = canvas.current;
    if (!c || mode !== "draw") return;
    const fit = () => {
      const r = c.getBoundingClientRect();
      c.width = r.width * devicePixelRatio;
      c.height = r.height * devicePixelRatio;
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [mode]);

  const color = (id: number) => `hsl(${(id * 67) % 360} 85% 50%)`;
  const begin = () => {
    if (!started.current) {
      started.current = true;
      track("tool_started", { tool: "touch-screen-test" });
    }
  };

  const onDown = (e: React.PointerEvent) => {
    begin();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* pointer already gone */
    }
    const r = e.currentTarget.getBoundingClientRect();
    last.current.set(e.pointerId, { x: e.clientX - r.left, y: e.clientY - r.top });
    setNow(last.current.size);
    setMax((m) => Math.max(m, last.current.size));
    mark(e);
  };
  const onMove = (e: React.PointerEvent) => {
    const prev = last.current.get(e.pointerId);
    if (!prev) return;
    const r = e.currentTarget.getBoundingClientRect();
    const p = { x: e.clientX - r.left, y: e.clientY - r.top };
    const ctx = canvas.current?.getContext("2d");
    if (ctx && mode === "draw") {
      const d = devicePixelRatio;
      ctx.strokeStyle = color(e.pointerId);
      ctx.lineWidth = 6 * d;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(prev.x * d, prev.y * d);
      ctx.lineTo(p.x * d, p.y * d);
      ctx.stroke();
    }
    last.current.set(e.pointerId, p);
    mark(e);
  };
  const onUp = (e: React.PointerEvent) => {
    last.current.delete(e.pointerId);
    setNow(last.current.size);
  };
  const mark = (e: React.PointerEvent) => {
    if (mode !== "grid") return;
    const r = e.currentTarget.getBoundingClientRect();
    const c = Math.floor(((e.clientX - r.left) / r.width) * COLS);
    const row = Math.floor(((e.clientY - r.top) / r.height) * ROWS);
    if (c < 0 || c >= COLS || row < 0 || row >= ROWS) return;
    const i = row * COLS + c;
    setHit((h) => (h.has(i) ? h : new Set(h).add(i)));
  };

  const clear = () => {
    const c = canvas.current;
    c?.getContext("2d")?.clearRect(0, 0, c.width, c.height);
    setHit(new Set());
    setMax(0);
  };

  const done = hit.size === COLS * ROWS;
  useMomentWhen(done || max >= 3, done ? "every part of your screen responds" : `${max} fingers detected at once`, 900);

  const pct = Math.round((hit.size / (COLS * ROWS)) * 100);
  return (
    <Panel className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Btn tone={mode === "draw" ? "dark" : "ghost"} onClick={() => setMode("draw")}>
          Draw test
        </Btn>
        <Btn tone={mode === "grid" ? "dark" : "ghost"} onClick={() => setMode("grid")}>
          Dead zone grid
        </Btn>
        <Btn tone="ghost" onClick={clear}>
          Clear
        </Btn>
      </div>
      <div className="flex flex-wrap gap-3">
        <Stat label="Touching now" value={String(now)} />
        <Stat label="Most at once" value={String(max)} />
        {mode === "grid" ? <Stat label="Grid covered" value={`${pct}%`} /> : null}
      </div>
      <div
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className="relative h-[60vh] min-h-[360px] w-full select-none overflow-hidden rounded-[22px] border-[1.5px] border-[#1c1917]/25 bg-white"
        style={{ touchAction: "none" }}
      >
        {mode === "draw" ? (
          <>
            <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
            {max === 0 ? <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center text-[15px] text-[var(--foreground-muted)]">Draw here with one or more fingers. Gaps in a line mean the screen missed your touch.</div> : null}
          </>
        ) : (
          <div className="grid h-full w-full" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)`, gridTemplateRows: `repeat(${ROWS}, 1fr)` }}>
            {Array.from({ length: COLS * ROWS }, (_, i) => (
              <div key={i} className={`border border-[#1c1917]/10 ${hit.has(i) ? "bg-[#86efac]" : ""}`} />
            ))}
          </div>
        )}
      </div>
      {mode === "grid" ? <p className="text-[14px] text-[var(--foreground-muted)]">Slide your finger over every square. Squares that stay white after you touch them are dead spots.</p> : null}
    </Panel>
  );
}
