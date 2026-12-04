"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/productAnalytics";
import { useMomentWhen } from "./Letter";
import { Btn, Notice, Panel, Unsupported } from "./ui";

const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const INSTRUMENTS: Record<string, { name: string; strings: string[] }> = {
  guitar: { name: "Guitar", strings: ["E2", "A2", "D3", "G3", "B3", "E4"] },
  bass: { name: "Bass", strings: ["E1", "A1", "D2", "G2"] },
  ukulele: { name: "Ukulele", strings: ["G4", "C4", "E4", "A4"] },
  violin: { name: "Violin", strings: ["G3", "D4", "A4", "E5"] },
  chromatic: { name: "Any note", strings: [] },
};
const midiOf = (note: string) => {
  const m = /^([A-G]#?)(-?\d)$/.exec(note)!;
  return NAMES.indexOf(m[1]) + (+m[2] + 1) * 12;
};
const freqOf = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

/** Autocorrelation pitch detection (good for single plucked strings). Returns Hz or -1. */
function detect(buf: Float32Array, rate: number): number {
  let rms = 0;
  for (const v of buf) rms += v * v;
  if (Math.sqrt(rms / buf.length) < 0.01) return -1;
  const n = Math.min(buf.length, 3072);
  const minLag = Math.floor(rate / 1400), maxLag = Math.floor(rate / 35);
  let best = -1, bestC = 0;
  const corr = new Float32Array(maxLag + 2);
  for (let lag = minLag; lag <= maxLag; lag++) {
    let c = 0, e1 = 0, e2 = 0;
    for (let i = 0; i < n - lag; i++) {
      c += buf[i] * buf[i + lag];
      e1 += buf[i] * buf[i];
      e2 += buf[i + lag] * buf[i + lag];
    }
    corr[lag] = c / Math.sqrt(e1 * e2 || 1);
  }
  // First strong peak (avoids octave errors from later, equal peaks).
  const top = Math.max(...corr.slice(minLag, maxLag + 1));
  for (let lag = minLag + 1; lag < maxLag; lag++) {
    if (corr[lag] > 0.9 * top && corr[lag] >= corr[lag - 1] && corr[lag] >= corr[lag + 1]) {
      best = lag;
      bestC = corr[lag];
      break;
    }
  }
  if (best < 0 || bestC < 0.85) return -1;
  // Parabolic interpolation for sub-sample accuracy.
  const a = corr[best - 1], b = corr[best], c = corr[best + 1];
  const shift = (a - c) / (2 * (a - 2 * b + c) || 1);
  return rate / (best + shift);
}

/** Microphone tuner: shows the note, how many cents sharp or flat, and the closest string. */
export function OnlineTuner(props: { page?: string }) {
  const [inst, setInst] = useState(props.page && INSTRUMENTS[props.page] ? props.page : "guitar");
  const [state, setState] = useState<"off" | "on" | "denied" | "unsupported">("off");
  const [pitch, setPitch] = useState<{ hz: number; midi: number; cents: number } | null>(null);
  const [inTune, setInTune] = useState(0);
  const stopRef = useRef<() => void>(() => {});
  const hold = useRef(0);

  useEffect(() => () => stopRef.current(), []);

  const start = async () => {
    if (!navigator.mediaDevices?.getUserMedia) return setState("unsupported");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch {
      return setState("denied");
    }
    const ctx = new AudioContext();
    const src = ctx.createMediaStreamSource(stream);
    const an = ctx.createAnalyser();
    an.fftSize = 4096;
    src.connect(an);
    const buf = new Float32Array(an.fftSize);
    let raf = 0, smooth = 0, lastRun = 0;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      // Detection is heavy (autocorrelation), so run it about 16 times a second.
      if (t - lastRun < 60) return;
      lastRun = t;
      an.getFloatTimeDomainData(buf);
      const hz = detect(buf, ctx.sampleRate);
      if (hz > 0) {
        smooth = smooth && Math.abs(hz - smooth) / smooth < 0.06 ? smooth * 0.7 + hz * 0.3 : hz;
        const exact = 69 + 12 * Math.log2(smooth / 440);
        const midi = Math.round(exact);
        const cents = Math.round((exact - midi) * 100);
        setPitch({ hz: smooth, midi, cents });
        hold.current = Date.now();
        if (Math.abs(cents) <= 5) setInTune((k) => k + 1);
      } else if (Date.now() - hold.current > 1500) setPitch(null);
    };
    raf = requestAnimationFrame(loop);
    stopRef.current = () => {
      cancelAnimationFrame(raf);
      stream.getTracks().forEach((t) => t.stop());
      void ctx.close();
    };
    setState("on");
    track("tool_started", { tool: "online-tuner", instrument: inst });
  };
  const stop = () => {
    stopRef.current();
    setState("off");
    setPitch(null);
  };

  useMomentWhen(inTune >= 40, "in tune", 2500);

  const strings = INSTRUMENTS[inst].strings;
  const closest = pitch && strings.length ? strings.reduce((a, b) => (Math.abs(midiOf(b) - (69 + 12 * Math.log2(pitch.hz / 440))) < Math.abs(midiOf(a) - (69 + 12 * Math.log2(pitch.hz / 440))) ? b : a)) : null;
  const target = closest ? midiOf(closest) : pitch?.midi;
  const cents = pitch && target !== undefined ? Math.round((69 + 12 * Math.log2(pitch.hz / 440) - target) * 100) : 0;
  const shownCents = Math.max(-50, Math.min(50, cents));
  const good = pitch && Math.abs(cents) <= 5;
  const noteName = (m: number) => NAMES[((m % 12) + 12) % 12];

  return (
    <Panel className="space-y-5">
      {state === "unsupported" ? <Unsupported what="The microphone" /> : null}
      {state === "denied" ? <Notice tone="warn">The browser blocked the microphone. Allow it from the icon in the address bar, then press Start again.</Notice> : null}

      <div className="flex flex-wrap gap-2">
        {Object.entries(INSTRUMENTS).map(([id, v]) => (
          <Btn key={id} tone={inst === id ? "dark" : "ghost"} onClick={() => setInst(id)}>
            {v.name}
          </Btn>
        ))}
      </div>

      <div className={`rounded-[22px] px-5 py-7 text-center transition-colors ${good ? "bg-[#dcfce7]" : "bg-[var(--background-deep)]"}`}>
        <div className="keep-case text-[72px] font-bold leading-none">{target !== undefined && pitch ? noteName(target) : "–"}</div>
        <div className="mt-2 text-[15px] tabular-nums text-[var(--foreground-muted)]">
          {pitch ? `${pitch.hz.toFixed(1)} Hz · ${cents > 0 ? "+" : ""}${cents} cents` : state === "on" ? "Play one string and let it ring" : "Press Start and allow the microphone"}
        </div>
        <div className="relative mx-auto mt-5 h-10 max-w-[420px]">
          <div className="absolute left-0 right-0 top-1/2 h-[2px] -translate-y-1/2 bg-[#1c1917]/15" />
          <div className="absolute left-1/2 top-0 h-full w-[2px] -translate-x-1/2 bg-[#16a34a]" />
          {pitch ? <div className="absolute top-1 h-8 w-2 -translate-x-1/2 rounded-full bg-[#1c1917] transition-[left] duration-100" style={{ left: `${50 + shownCents}%` }} /> : null}
        </div>
        <div className="mx-auto flex max-w-[420px] justify-between text-[12px] text-[var(--foreground-muted)]">
          <span>Flat: tighten</span>
          <span>{good ? "In tune" : ""}</span>
          <span>Sharp: loosen</span>
        </div>
      </div>

      {strings.length ? (
        <div className="flex flex-wrap justify-center gap-2">
          {strings.map((s, i) => (
            <div key={s + i} className={`keep-case min-w-[64px] rounded-2xl border-[1.5px] px-3 py-2 text-center ${closest === s ? (good ? "border-[#16a34a] bg-[#dcfce7]" : "border-[#1c1917]") : "border-[#1c1917]/20"}`}>
              <div className="text-[18px] font-bold">{s.replace(/\d/, "")}</div>
              <div className="text-[11px] text-[var(--foreground-muted)]">{freqOf(midiOf(s)).toFixed(1)} Hz</div>
            </div>
          ))}
        </div>
      ) : null}

      {state === "on" ? (
        <Btn tone="ghost" onClick={stop}>
          Stop
        </Btn>
      ) : (
        <Btn onClick={start}>Start tuner</Btn>
      )}
      <p className="text-[13px] text-[var(--foreground-muted)]">Tuned to A4 = 440 Hz. Play one string at a time in a quiet room, close to the microphone. Nothing is recorded or uploaded.</p>
    </Panel>
  );
}
