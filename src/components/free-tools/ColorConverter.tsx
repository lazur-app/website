"use client";

import { useMemo, useRef, useState } from "react";
import { track } from "@/lib/productAnalytics";
import { useMomentWhen } from "./Letter";
import { CopyBtn, Panel, inputClass } from "./ui";

type RGB = [number, number, number];
const clamp = (n: number, lo = 0, hi = 255) => Math.min(hi, Math.max(lo, n));

function hslToRgb(h: number, s: number, l: number): RGB {
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
}

function rgbToHsl([r, g, b]: RGB): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, Math.round(l * 100)];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [Math.round(h * 60), Math.round(s * 100), Math.round(l * 100)];
}

const NUM = String.raw`(-?\d*\.?\d+)%?`;

/** Reads HEX (#abc, #aabbcc), rgb(), hsl(), cmyk() or three plain numbers (as RGB). */
export function parseColor(raw: string): RGB | null {
  const s = raw.trim().toLowerCase();
  let m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/.exec(s);
  if (m) {
    const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1];
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
  }
  m = new RegExp(String.raw`^hsla?\(\s*${NUM}(?:deg)?[\s,]+${NUM}[\s,]+${NUM}`).exec(s);
  if (m) return hslToRgb(((+m[1] % 360) + 360) % 360, clamp(+m[2], 0, 100), clamp(+m[3], 0, 100));
  m = new RegExp(String.raw`^(?:device-)?cmyk\(\s*${NUM}[\s,]+${NUM}[\s,]+${NUM}[\s,]+${NUM}`).exec(s);
  if (m) {
    const [c, y, mm, k] = [+m[1], +m[3], +m[2], +m[4]].map((v) => clamp(v, 0, 100) / 100);
    return [Math.round(255 * (1 - c) * (1 - k)), Math.round(255 * (1 - mm) * (1 - k)), Math.round(255 * (1 - y) * (1 - k))];
  }
  m = new RegExp(String.raw`^(?:rgba?\()?\s*${NUM}[\s,]+${NUM}[\s,]+${NUM}`).exec(s);
  if (m) return [m[1], m[2], m[3]].map((v) => Math.round(clamp(+v))) as RGB;
  return null;
}

/** Converts a color between HEX, RGB, HSL and CMYK, all at once. Runs in the browser. */
export function ColorConverter(props: { page?: string }) {
  const start = props.page === "rgb-to-hex" ? "rgb(28, 25, 23)" : props.page === "hsl" ? "hsl(24, 10%, 10%)" : props.page === "cmyk" ? "cmyk(0%, 11%, 18%, 89%)" : "#1c1917";
  const [value, setValue] = useState(start);
  const [converted, setConverted] = useState(0);
  const touched = useRef(false);
  const rgb = useMemo(() => parseColor(value), [value]);

  const set = (v: string) => {
    if (!touched.current) {
      touched.current = true;
      track("tool_started", { tool: "color-converter" });
    }
    setValue(v);
    if (parseColor(v)) setConverted((n) => n + 1);
  };
  useMomentWhen(converted >= 4, "colors converted", 2500);

  const out = rgb
    ? (() => {
        const hex = "#" + rgb.map((n) => n.toString(16).padStart(2, "0")).join("").toUpperCase();
        const [h, s, l] = rgbToHsl(rgb);
        const [r, g, b] = rgb.map((n) => n / 255);
        const k = 1 - Math.max(r, g, b);
        const cmy = k === 1 ? [0, 0, 0] : [r, g, b].map((n) => Math.round(((1 - n - k) / (1 - k)) * 100));
        return [
          { name: "HEX", v: hex },
          { name: "RGB", v: `rgb(${rgb.join(", ")})` },
          { name: "HSL", v: `hsl(${h}, ${s}%, ${l}%)` },
          { name: "CMYK", v: `cmyk(${cmy[0]}%, ${cmy[1]}%, ${cmy[2]}%, ${Math.round(k * 100)}%)` },
        ];
      })()
    : [];

  const hex = out[0]?.v ?? "#000000";
  return (
    <Panel className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <label className="block flex-1 text-[14px]">
          <span className="mb-1 block font-medium">Any color: HEX, RGB, HSL or CMYK</span>
          <input value={value} onChange={(e) => set(e.target.value)} spellCheck={false} placeholder="#1c1917 or rgb(28, 25, 23)" className={inputClass} aria-invalid={!rgb} />
        </label>
        <label className="flex min-h-[48px] items-center gap-2 text-[14px] font-medium">
          <input type="color" value={hex.toLowerCase()} onChange={(e) => set(e.target.value)} className="h-12 w-12 cursor-pointer border-0 bg-transparent p-0" aria-label="Pick a color" />
          Pick
        </label>
      </div>
      {rgb ? (
        <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
          <div className="h-[120px] rounded-[18px] border-[1.5px] border-[#1c1917]/20 sm:h-full" style={{ background: hex }} aria-label={`Color ${hex}`} />
          <div className="grid gap-2">
            {out.map((o) => (
              <div key={o.name} className="flex items-center justify-between gap-3 rounded-2xl border-[1.5px] border-[#1c1917]/15 px-4 py-2">
                <div className="min-w-0">
                  <div className="text-[12px] font-semibold text-[var(--foreground-muted)]">{o.name}</div>
                  <div className="keep-case truncate font-mono text-[16px]">{o.v}</div>
                </div>
                <CopyBtn text={o.v} />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-[15px] text-[#8a1f1f]">That doesn&apos;t look like a color yet. Try #ff6600, rgb(255, 102, 0), hsl(24, 100%, 50%) or cmyk(0%, 60%, 100%, 0%).</p>
      )}
      <p className="text-[13px] text-[var(--foreground-muted)]">CMYK here is the simple math conversion. Print shops use color profiles, so printed colors can differ a little.</p>
    </Panel>
  );
}
