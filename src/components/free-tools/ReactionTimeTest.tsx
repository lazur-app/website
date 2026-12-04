"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/productAnalytics";
import { useMomentWhen } from "./Letter";
import { ScoreBox } from "./ScoreBox";
import { Btn, Panel, Stat } from "./ui";

const ROUNDS = 5;
type Phase = "idle" | "waiting" | "go" | "early" | "result" | "done";

/**
 * Reaction time: the box turns green after a random wait, click (or press space) as fast as you can.
 * Five rounds, then the average. Clicking before green counts as too early and repeats the round.
 */
export function ReactionTimeTest(props: { page?: string }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [times, setTimes] = useState<number[]>([]);
  const greenAt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const spaceMode = props.page === "spacebar";

  const avg = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;
  const best = times.length ? Math.min(...times) : 0;
  const last = times[times.length - 1];

  const arm = () => {
    setPhase("waiting");
    timer.current = setTimeout(() => {
      greenAt.current = performance.now();
      setPhase("go");
    }, 1500 + Math.random() * 2500);
  };

  const press = () => {
    if (phase === "idle" || phase === "result" || phase === "early") {
      if (phase === "idle") track("tool_started", { tool: "reaction-time-test" });
      arm();
    } else if (phase === "waiting") {
      if (timer.current) clearTimeout(timer.current);
      setPhase("early");
    } else if (phase === "go") {
      const ms = Math.round(performance.now() - greenAt.current);
      const next = [...times, ms];
      setTimes(next);
      if (next.length >= ROUNDS) {
        setPhase("done");
        track("tool_completed", { tool: "reaction-time-test", avg_ms: Math.round(next.reduce((a, b) => a + b, 0) / next.length) });
      } else setPhase("result");
    }
  };

  const pressRef = useRef(press);
  useEffect(() => {
    pressRef.current = press;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Space" || e.repeat) return;
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(t.tagName)) return;
      e.preventDefault();
      pressRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const reset = () => {
    if (timer.current) clearTimeout(timer.current);
    setTimes([]);
    setPhase("idle");
  };

  useMomentWhen(phase === "done", `${avg} ms average reaction time`, 2200);

  const box = {
    idle: { bg: "bg-[#1c1917]", fg: "text-white", big: "Start", small: spaceMode ? "Press space to begin. Press again the moment it turns green." : "Click to begin. Click again the moment it turns green." },
    waiting: { bg: "bg-[#d94040]", fg: "text-white", big: "Wait for green…", small: "" },
    go: { bg: "bg-[#22a25a]", fg: "text-white", big: spaceMode ? "Press!" : "Click!", small: "" },
    early: { bg: "bg-[#f3b23c]", fg: "text-[#1c1917]", big: "Too early", small: "Wait for green. Click to try this round again." },
    result: { bg: "bg-[#1c1917]", fg: "text-white", big: `${last} ms`, small: `Round ${times.length} of ${ROUNDS}. Click to keep going.` },
    done: { bg: "bg-[#1c1917]", fg: "text-white", big: `${avg} ms`, small: "Your average over 5 rounds" },
  }[phase];

  return (
    <Panel className="space-y-5">
      <button
        type="button"
        onPointerDown={(e) => {
          if (e.button !== 0 || phase === "done") return;
          press();
        }}
        className={`flex min-h-[280px] w-full select-none flex-col items-center justify-center rounded-[22px] px-6 text-center transition-colors duration-75 ${box.bg} ${box.fg}`}
        aria-live="polite"
      >
        <span className="text-[44px] font-bold leading-none tabular-nums sm:text-[56px]">{box.big}</span>
        {box.small ? <span className="mt-3 max-w-[420px] text-[15px] opacity-85">{box.small}</span> : null}
      </button>

      <div className="grid grid-cols-3 gap-3">
        <Stat label="Average" value={avg ? `${avg}` : "–"} sub="ms" />
        <Stat label="Best" value={best ? `${best}` : "–"} sub="ms" />
        <Stat label="Rounds" value={`${times.length}/${ROUNDS}`} />
      </div>

      {times.length ? (
        <div className="flex flex-wrap items-center gap-2 text-[14px] text-[var(--foreground-muted)]">
          {times.map((t, i) => (
            <span key={i} className="rounded-full bg-[var(--background-deep)] px-3 py-1 tabular-nums">
              {t} ms
            </span>
          ))}
          <Btn tone="ghost" className="ml-auto" onClick={reset}>
            Start over
          </Btn>
        </div>
      ) : null}

      {phase === "done" ? <ScoreBox tool="reaction-time-test" value={avg} unit="ms" noun="reaction time test" /> : null}
    </Panel>
  );
}
