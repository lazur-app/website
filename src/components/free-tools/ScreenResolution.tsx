"use client";

import { useEffect, useState } from "react";
import { track } from "@/lib/productAnalytics";
import { useMomentWhen } from "./Letter";
import { CopyBtn, Panel } from "./ui";

type Info = { sw: number; sh: number; dpr: number; vw: number; vh: number; aw: number; ah: number; depth: number; orient: string };

const read = (): Info => ({
  sw: screen.width,
  sh: screen.height,
  dpr: window.devicePixelRatio || 1,
  vw: window.innerWidth,
  vh: window.innerHeight,
  aw: screen.availWidth,
  ah: screen.availHeight,
  depth: screen.colorDepth,
  orient: screen.orientation?.type?.startsWith("portrait") ? "Portrait" : "Landscape",
});

/** Shows the screen resolution, the browser window (viewport) and pixel ratio, live. */
export function ScreenResolution() {
  const [info, setInfo] = useState<Info | null>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const f = requestAnimationFrame(() => {
      setInfo(read());
      track("tool_started", { tool: "screen-resolution" });
    });
    const on = () => setInfo(read());
    window.addEventListener("resize", on);
    const t = setTimeout(() => setSeen(true), 6000);
    return () => {
      cancelAnimationFrame(f);
      clearTimeout(t);
      window.removeEventListener("resize", on);
    };
  }, []);

  useMomentWhen(seen && !!info, "screen checked", 0);

  if (!info) return <Panel className="h-[260px]">{null}</Panel>;
  const pw = Math.round(info.sw * info.dpr), ph = Math.round(info.sh * info.dpr);
  const summary = `Screen: ${info.sw} x ${info.sh} (about ${pw} x ${ph} physical pixels), browser window: ${info.vw} x ${info.vh}, pixel ratio: ${info.dpr}`;
  const rows = [
    { k: "Browser window (viewport)", v: `${info.vw} x ${info.vh}`, note: "Changes as you resize the window" },
    { k: "Physical pixels (approx.)", v: `${pw} x ${ph}`, note: "Screen size x pixel ratio" },
    { k: "Device pixel ratio", v: String(+info.dpr.toFixed(2)), note: "Also changes with browser zoom" },
    { k: "Available screen", v: `${info.aw} x ${info.ah}`, note: "Without the taskbar or dock" },
    { k: "Color depth", v: `${info.depth}-bit`, note: "" },
    { k: "Orientation", v: info.orient, note: "" },
  ];
  return (
    <Panel className="space-y-5">
      <div className="rounded-[22px] bg-[var(--background-deep)] px-5 py-7 text-center">
        <div className="text-[13px] font-semibold text-[var(--foreground-muted)]">Your screen resolution</div>
        <div className="mt-1 text-[52px] font-bold leading-none tabular-nums sm:text-[68px]">
          {info.sw} x {info.sh}
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {rows.map((r) => (
          <div key={r.k} className="rounded-2xl border-[1.5px] border-[#1c1917]/15 px-4 py-3">
            <div className="text-[13px] font-semibold text-[var(--foreground-muted)]">{r.k}</div>
            <div className="text-[22px] font-bold tabular-nums">{r.v}</div>
            {r.note ? <div className="text-[12px] text-[var(--foreground-muted)]">{r.note}</div> : null}
          </div>
        ))}
      </div>
      <CopyBtn text={summary} />
      <p className="text-[13px] text-[var(--foreground-muted)]">
        Browsers report the screen in CSS pixels. On scaled displays (Windows at 125% or 150%, Retina Macs, phones) the physical resolution is the screen size times the pixel ratio, so it is approximate. Browser zoom also changes these numbers; reset zoom to 100% for the real value.
      </p>
    </Panel>
  );
}
