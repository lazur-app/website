"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/productAnalytics";
import { useMomentWhen } from "./Letter";
import { Btn, Notice, Panel, Unsupported } from "./ui";

type Pad = { index: number; id: string; buttons: number[]; axes: number[]; mapping: string; rumble: boolean };
// Standard mapping names (Xbox / PlayStation).
const NAMES = ["A / Cross", "B / Circle", "X / Square", "Y / Triangle", "LB / L1", "RB / R1", "LT / L2", "RT / R2", "View / Share", "Menu / Options", "L stick", "R stick", "Up", "Down", "Left", "Right", "Home"];

/** Reads every connected controller with the Gamepad API: buttons, triggers, sticks and drift. */
export function GamepadTester() {
  const [pads, setPads] = useState<Pad[]>([]);
  const [supported, setSupported] = useState(true);
  const [pressed, setPressed] = useState<Set<string>>(new Set());
  const seen = useRef(false);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      if (!("getGamepads" in navigator)) return setSupported(false);
      const list = [...navigator.getGamepads()].filter((g): g is Gamepad => !!g);
      if (list.length && !seen.current) {
        seen.current = true;
        track("tool_started", { tool: "gamepad-tester", pad: list[0].id.slice(0, 60) });
      }
      setPads(
        list.map((g) => ({
          index: g.index,
          id: g.id,
          mapping: g.mapping,
          buttons: g.buttons.map((b) => b.value || (b.pressed ? 1 : 0)),
          axes: [...g.axes],
          rumble: !!g.vibrationActuator,
        })),
      );
      const now = new Set<string>();
      list.forEach((g) => g.buttons.forEach((b, i) => b.pressed && now.add(`${g.index}:${i}`)));
      if (now.size) setPressed((p) => (([...now].every((k) => p.has(k)) ? p : new Set([...p, ...now]))));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const rumble = (i: number) => {
    const g = navigator.getGamepads()[i];
    void (g?.vibrationActuator as unknown as { playEffect?: (t: string, o: object) => Promise<unknown> })?.playEffect?.("dual-rumble", { duration: 600, strongMagnitude: 1, weakMagnitude: 1 });
  };

  useMomentWhen(pressed.size >= 10, `${pressed.size} buttons tested`, 1500);

  if (!supported) return <Panel><Unsupported what="Reading controllers" /></Panel>;

  return (
    <Panel className="space-y-5">
      {pads.length === 0 ? (
        <div className="rounded-[22px] bg-[var(--background-deep)] px-6 py-10 text-center">
          <p className="text-[20px] font-bold">Connect a controller and press any button</p>
          <p className="mt-2 text-[15px] text-[var(--foreground-muted)]">USB or Bluetooth. Browsers only show a controller after you press a button on it.</p>
        </div>
      ) : null}
      {pads.map((p) => (
        <div key={p.index} className="space-y-4 rounded-[22px] border-[1.5px] border-[#1c1917]/20 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[15px] font-semibold">
              Controller {p.index + 1}: <span className="font-normal text-[var(--foreground-muted)]">{p.id}</span>
            </p>
            {p.rumble ? (
              <Btn tone="ghost" onClick={() => rumble(p.index)}>
                Test vibration
              </Btn>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {Array.from({ length: Math.ceil(p.axes.length / 2) }, (_, s) => {
              const x = p.axes[s * 2] ?? 0, y = p.axes[s * 2 + 1] ?? 0;
              const drift = Math.hypot(x, y);
              return (
                <div key={s} className="text-center">
                  <div className="relative mx-auto aspect-square w-full max-w-[140px] rounded-full border-[1.5px] border-[#1c1917]/25 bg-[var(--background-deep)]">
                    <div className="absolute left-1/2 top-0 h-full w-px bg-[#1c1917]/10" />
                    <div className="absolute left-0 top-1/2 h-px w-full bg-[#1c1917]/10" />
                    <div className="absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#1c1917]" style={{ left: `${50 + x * 45}%`, top: `${50 + y * 45}%` }} />
                  </div>
                  <p className="mt-2 text-[13px] tabular-nums">
                    {s === 0 ? "Left stick" : s === 1 ? "Right stick" : `Axes ${s * 2}-${s * 2 + 1}`} {x.toFixed(2)}, {y.toFixed(2)}
                  </p>
                  {drift > 0.08 && drift < 0.5 ? <p className="text-[12px] font-semibold text-[#b45309]">Possible drift if not touched</p> : null}
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {p.buttons.map((v, i) => {
              const ever = pressed.has(`${p.index}:${i}`);
              return (
                <div key={i} className={`relative overflow-hidden rounded-xl border-[1.5px] px-3 py-2 text-[13px] ${v > 0.05 ? "border-[#1c1917] bg-[#1c1917] text-white" : ever ? "border-[#16a34a] bg-[#dcfce7]" : "border-[#1c1917]/20"}`}>
                  {v > 0 && v < 1 ? <div className="absolute inset-y-0 left-0 bg-white/25" style={{ width: `${v * 100}%` }} /> : null}
                  <span className="relative">
                    {p.mapping === "standard" && NAMES[i] ? NAMES[i] : `Button ${i}`}
                    {v > 0 && v < 1 ? ` ${Math.round(v * 100)}%` : ""}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
      {pads.length ? <Notice>Green buttons have worked at least once. A stick that sits off center when you are not touching it has drift.</Notice> : null}
    </Panel>
  );
}
