"use client";

import { useRef, useState } from "react";
import { track } from "@/lib/productAnalytics";
import { useMomentWhen } from "./Letter";
import { ScoreBox } from "./ScoreBox";
import { Btn, Panel, Stat } from "./ui";

const TARGETS = 30;
const SIZES = { big: 64, normal: 48, small: 32 };

/** Click 30 targets as fast as you can. Score = average time per target; accuracy = hits / clicks. */
export function AimTrainer() {
  const [phase, setPhase] = useState<"ready" | "play" | "done">("ready");
  const [size, setSize] = useState<keyof typeof SIZES>("normal");
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [hits, setHits] = useState(0);
  const [clicks, setClicks] = useState(0);
  const [result, setResult] = useState({ avg: 0, acc: 0 });
  const startedAt = useRef(0);
  const count = useRef({ hits: 0, clicks: 0 });
  const area = useRef<HTMLDivElement>(null);

  const place = () => setPos({ x: 6 + Math.random() * 88, y: 8 + Math.random() * 84 });
  const begin = () => {
    count.current = { hits: 0, clicks: 0 };
    setHits(0);
    setClicks(0);
    place();
    setPhase("play");
    startedAt.current = performance.now();
    track("tool_started", { tool: "aim-trainer", size });
  };
  const hit = (e: React.PointerEvent) => {
    e.stopPropagation();
    const h = ++count.current.hits, c = ++count.current.clicks;
    setHits(h);
    setClicks(c);
    if (h >= TARGETS) {
      const avg = Math.round((performance.now() - startedAt.current) / TARGETS);
      const acc = Math.round((h / c) * 100);
      setResult({ avg, acc });
      setPhase("done");
      track("tool_completed", { tool: "aim-trainer", avg, acc, size });
    } else place();
  };

  useMomentWhen(phase === "done", `${result.avg} ms per target`, 2200);

  const px = SIZES[size];
  return (
    <Panel className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {(Object.keys(SIZES) as (keyof typeof SIZES)[]).map((k) => (
          <Btn key={k} tone={size === k ? "dark" : "ghost"} disabled={phase === "play"} onClick={() => setSize(k)}>
            {k === "big" ? "Big targets" : k === "normal" ? "Normal" : "Small"}
          </Btn>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <Stat label="Targets" value={`${hits}/${TARGETS}`} />
        <Stat label="Accuracy" value={clicks ? `${Math.round((hits / clicks) * 100)}%` : "–"} />
      </div>
      <div
        ref={area}
        onPointerDown={() => {
          if (phase !== "play") return;
          setClicks(++count.current.clicks);
        }}
        className="relative h-[58vh] min-h-[340px] w-full select-none overflow-hidden rounded-[22px] border-[1.5px] border-[#1c1917]/25 bg-[var(--background-deep)]"
        style={{ touchAction: "manipulation" }}
      >
        {phase === "play" ? (
          <button
            type="button"
            aria-label="Target"
            onPointerDown={hit}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white bg-[#e5484d] shadow-[0_0_0_3px_#1c1917]"
            style={{ left: `${pos.x}%`, top: `${pos.y}%`, width: px, height: px }}
          >
            <span className="absolute left-1/2 top-1/2 h-1/3 w-1/3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
          </button>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
            {phase === "done" ? (
              <>
                <div className="text-[56px] font-bold leading-none tabular-nums">{result.avg} ms</div>
                <div className="text-[15px] text-[var(--foreground-muted)]">average per target · {result.acc}% accuracy</div>
              </>
            ) : (
              <p className="max-w-[420px] text-[16px]">Hit {TARGETS} targets as fast as you can. Missed clicks lower your accuracy.</p>
            )}
            <Btn onClick={begin}>{phase === "done" ? "Try again" : "Start"}</Btn>
          </div>
        )}
      </div>
      {phase === "done" && size === "normal" ? <ScoreBox tool="aim-trainer" value={result.avg} unit="ms" noun="aim trainer" /> : null}
      {phase === "done" && size !== "normal" ? <p className="text-[14px] text-[var(--foreground-muted)]">Scores are compared with other people on Normal targets only.</p> : null}
    </Panel>
  );
}
