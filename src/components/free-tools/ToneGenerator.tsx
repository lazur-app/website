"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/productAnalytics";
import { useMomentWhen } from "./Letter";
import { Btn, Notice, Panel, Unsupported } from "./ui";

const PRESETS = [
  { hz: 60, name: "60 Hz bass" },
  { hz: 440, name: "440 Hz (A4)" },
  { hz: 1000, name: "1 kHz" },
  { hz: 8000, name: "8 kHz" },
  { hz: 15000, name: "15 kHz" },
];
const WAVES: OscillatorType[] = ["sine", "square", "triangle", "sawtooth"];
const MIN = 20, MAX = 20000;
// The slider is logarithmic, so the low notes get as much room as the high ones.
const toHz = (p: number) => Math.round(MIN * Math.pow(MAX / MIN, p / 1000));
const toPos = (hz: number) => Math.round((Math.log(hz / MIN) / Math.log(MAX / MIN)) * 1000);

/** Plays a tone at any frequency with Web Audio. Starts quiet; nothing is recorded or sent. */
export function ToneGenerator(props: { page?: string }) {
  const start = props.page === "440-hz" ? 440 : props.page === "bass-test" ? 60 : 440;
  const [hz, setHz] = useState(start);
  const [wave, setWave] = useState<OscillatorType>("sine");
  const [vol, setVol] = useState(0.2);
  const [pan, setPan] = useState(0);
  const [on, setOn] = useState(false);
  const [unsupported, setUnsupported] = useState(false);
  const [played, setPlayed] = useState(0);
  const nodes = useRef<{ ctx: AudioContext; osc: OscillatorNode; gain: GainNode; pan: StereoPannerNode } | null>(null);

  const stop = () => {
    const n = nodes.current;
    if (!n) return;
    n.gain.gain.setTargetAtTime(0, n.ctx.currentTime, 0.02);
    setTimeout(() => void n.ctx.close(), 120);
    nodes.current = null;
    setOn(false);
  };

  const play = () => {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return setUnsupported(true);
    const ctx = new AC();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const p = ctx.createStereoPanner();
    osc.type = wave;
    osc.frequency.value = hz;
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(vol, ctx.currentTime, 0.02);
    p.pan.value = pan;
    osc.connect(gain).connect(p).connect(ctx.destination);
    osc.start();
    nodes.current = { ctx, osc, gain, pan: p };
    setOn(true);
    track("tool_started", { tool: "tone-generator", hz, wave });
  };

  // Follow the controls while playing.
  useEffect(() => {
    const n = nodes.current;
    if (!n) return;
    n.osc.frequency.setTargetAtTime(hz, n.ctx.currentTime, 0.015);
    n.osc.type = wave;
    n.gain.gain.setTargetAtTime(vol, n.ctx.currentTime, 0.02);
    n.pan.pan.setTargetAtTime(pan, n.ctx.currentTime, 0.02);
  }, [hz, wave, vol, pan]);

  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setPlayed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [on]);
  useEffect(() => () => stop(), []);

  useMomentWhen(played >= 5, `${hz.toLocaleString()} Hz tone played`, 500);

  const label = `${hz.toLocaleString("en-US")} Hz`;
  return (
    <Panel className="space-y-5">
      {unsupported ? <Unsupported what="Playing sound" /> : null}
      <div className="rounded-[22px] bg-[var(--background-deep)] px-5 py-6 text-center">
        <div className="text-[56px] font-bold leading-none tabular-nums sm:text-[72px]">{label}</div>
        <input
          type="range"
          min={0}
          max={1000}
          value={toPos(hz)}
          onChange={(e) => setHz(toHz(+e.target.value))}
          aria-label="Frequency"
          className="mt-5 h-11 w-full accent-[#1c1917]"
        />
        <div className="flex justify-between text-[12px] text-[var(--foreground-muted)]">
          <span>20 Hz</span>
          <span>20 kHz</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {on ? (
          <Btn tone="ghost" onClick={stop}>
            Stop
          </Btn>
        ) : (
          <Btn onClick={play}>Play tone</Btn>
        )}
        <Btn tone="ghost" className="!px-4" onClick={() => setHz((h) => Math.max(MIN, h - 1))} aria-label="1 Hz lower">
          −1
        </Btn>
        <Btn tone="ghost" className="!px-4" onClick={() => setHz((h) => Math.min(MAX, h + 1))} aria-label="1 Hz higher">
          +1
        </Btn>
        <label className="flex items-center gap-2 text-[14px]">
          <span className="text-[var(--foreground-muted)]">Hz</span>
          <input
            type="number"
            min={MIN}
            max={MAX}
            value={hz}
            onChange={(e) => setHz(Math.min(MAX, Math.max(MIN, Math.round(+e.target.value || MIN))))}
            className="h-11 w-28 rounded-2xl border-[1.5px] border-[#1c1917]/25 px-3 text-[16px] tabular-nums"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button key={p.hz} type="button" onClick={() => setHz(p.hz)} className={`min-h-[44px] rounded-full border-[1.5px] px-4 text-[14px] font-semibold ${hz === p.hz ? "border-[#1c1917] bg-[#1c1917] text-white" : "border-[#1c1917]/30 bg-white hover:border-[#1c1917]"}`}>
            {p.name}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-[14px]">
          <span className="mb-1 block font-medium">Wave</span>
          <select value={wave} onChange={(e) => setWave(e.target.value as OscillatorType)} className="h-11 w-full rounded-2xl border-[1.5px] border-[#1c1917]/25 bg-white px-3 text-[16px]">
            {WAVES.map((w) => (
              <option key={w} value={w}>
                {w[0].toUpperCase() + w.slice(1)}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-[14px]">
          <span className="mb-1 block font-medium">Volume {Math.round(vol * 100)}%</span>
          <input type="range" min={0} max={1} step={0.01} value={vol} onChange={(e) => setVol(+e.target.value)} className="h-11 w-full accent-[#1c1917]" />
        </label>
        <label className="block text-[14px]">
          <span className="mb-1 block font-medium">Speaker {pan < 0 ? "left" : pan > 0 ? "right" : "both"}</span>
          <select value={pan} onChange={(e) => setPan(+e.target.value)} className="h-11 w-full rounded-2xl border-[1.5px] border-[#1c1917]/25 bg-white px-3 text-[16px]">
            <option value={-1}>Left only</option>
            <option value={0}>Both</option>
            <option value={1}>Right only</option>
          </select>
        </label>
      </div>

      <Notice>Start quiet and turn it up slowly. High tones and square waves can sound much louder than they look, and long exposure to loud tones can hurt your hearing.</Notice>
    </Panel>
  );
}
