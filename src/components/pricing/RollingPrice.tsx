"use client";

import { useState, type CSSProperties } from "react";

const isDigit = (c: string | undefined): c is string => c !== undefined && c >= "0" && c <= "9";

/** The digits one wheel passes: from the old one, round once, to the new one. A new wheel starts blank. */
function wheel(from: string | undefined, to: string): string[] {
  const start = isDigit(from) ? Number(from) : null;
  const steps = ((Number(to) - (start ?? 0) + 10) % 10) + 10;
  const digits = Array.from({ length: steps + 1 }, (_, i) => String(((start ?? 0) + i) % 10));
  return start === null ? ["", ...digits.slice(1)] : digits;
}

/**
 * A price that rolls like a counter when it changes ("$12" → "$120"): every digit spins to its new
 * place, one just after the other, and extra digits roll open or shut. Plain text the rest of the time.
 */
export function RollingPrice({ value }: { value: string }) {
  const [shown, setShown] = useState({ value, from: null as string | null });
  if (shown.value !== value) setShown({ value, from: shown.value });
  const { from } = shown;

  if (from === null) return <>{value}</>;
  const length = Math.max(value.length, from.length);
  return (
    <>
      <span className="sr-only">{value}</span>
      <span key={`${from}-${value}`} aria-hidden className="price-roll">
        {Array.from({ length }, (_, i) => {
          const to = value[i];
          const size = to === undefined ? "price-roll__slot price-roll__slot--shut" : from[i] === undefined ? "price-roll__slot price-roll__slot--open" : "price-roll__slot";
          const digits = isDigit(to) ? wheel(from[i], to) : [to ?? from[i]];
          return (
            <span
              key={i}
              className={size}
              onAnimationEnd={i === length - 1 ? (e) => e.animationName === "price-roll" && setShown({ value, from: null }) : undefined}
            >
              <span className="price-roll__wheel" style={{ "--steps": digits.length - 1, animationDelay: `${i * 60}ms` } as CSSProperties}>
                {digits.map((d, n) => (
                  <span key={n}>{d || " "}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </>
  );
}
