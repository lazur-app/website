"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/productAnalytics";
import { useMomentWhen } from "./Letter";
import { Btn, Panel } from "./ui";

const COLORS = [
  { c: "#ffffff", name: "White" },
  { c: "#fff4e0", name: "Warm white" },
  { c: "#000000", name: "Black" },
  { c: "#ff0000", name: "Red" },
  { c: "#00ff00", name: "Green" },
  { c: "#0000ff", name: "Blue" },
  { c: "#ffc0cb", name: "Pink" },
  { c: "#808080", name: "Gray" },
];

/**
 * Fills the screen with one color in full screen: a soft light for video calls, a black screen,
 * or a plain color to clean the display. Click, tap or press Esc to leave.
 */
export function WhiteScreen(props: { page?: string }) {
  const first = props.page === "black-screen" ? "#000000" : "#ffffff";
  const [color, setColor] = useState(first);
  const [full, setFull] = useState(false);
  const [used, setUsed] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onChange = () => {
      const isFull = document.fullscreenElement === box.current;
      setFull(isFull);
      if (!isFull && box.current) setUsed(true);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const go = async () => {
    track("tool_started", { tool: "white-screen", color });
    try {
      await box.current?.requestFullscreen();
    } catch {
      // No full screen (iPhone Safari): show it as a big page-filling block instead.
      setFull(true);
    }
  };
  const leave = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (full) {
      setFull(false);
      setUsed(true);
    }
  };

  // Never interrupt the full-screen light: the note opens after they come back.
  useMomentWhen(used && !full, "screen light done", 600);

  return (
    <Panel className="space-y-5">
      <div
        ref={box}
        onClick={full ? leave : undefined}
        className={full ? "fixed inset-0 z-[100] cursor-pointer" : "flex h-[220px] items-center justify-center rounded-[22px] border-[1.5px] border-[#1c1917]/20"}
        style={{ background: color }}
        aria-label={full ? "Full screen color. Click to exit." : "Preview"}
      >
        {!full ? <span className={`text-[15px] font-semibold ${color === "#000000" || color === "#0000ff" ? "text-white" : "text-[#1c1917]"}`}>Preview</span> : null}
      </div>

      <div className="flex flex-wrap gap-2">
        {COLORS.map((x) => (
          <button
            key={x.c}
            type="button"
            onClick={() => setColor(x.c)}
            className={`flex min-h-[44px] items-center gap-2 rounded-full border-[1.5px] px-3 text-[14px] font-semibold ${color === x.c ? "border-[#1c1917]" : "border-[#1c1917]/25"}`}
          >
            <span className="h-5 w-5 rounded-full border border-[#1c1917]/30" style={{ background: x.c }} />
            {x.name}
          </button>
        ))}
        <label className="flex min-h-[44px] items-center gap-2 rounded-full border-[1.5px] border-[#1c1917]/25 px-3 text-[14px] font-semibold">
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-6 w-6 cursor-pointer border-0 bg-transparent p-0" aria-label="Any color" />
          Any color
        </label>
      </div>

      <Btn onClick={go}>Go full screen</Btn>
      <p className="text-[14px] text-[var(--foreground-muted)]">Click or tap the screen, or press Esc, to come back. Turn your screen brightness up for more light.</p>
    </Panel>
  );
}
