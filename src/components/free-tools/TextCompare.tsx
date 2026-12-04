"use client";

import { useMemo, useState } from "react";
import { useMomentWhen } from "./Letter";
import { Btn, Notice, Panel, Stat, inputClass } from "./ui";

type Part = { t: string; k: "same" | "add" | "del" };

/**
 * Myers diff (the algorithm behind git diff) of two token lists. Time grows with the number of
 * changes, not the length, so long texts with small edits stay fast. Gives up (null) past MAX_D edits.
 */
const MAX_D = 4000;
function diffTokens(A: string[], B: string[]): Part[] | null {
  const N = A.length, M = B.length, off = N + M + 1;
  const v = new Int32Array(2 * off + 2);
  const trace: Int32Array[] = [];
  let D = -1;
  for (let d = 0; d <= Math.min(N + M, MAX_D) && D < 0; d++) {
    trace.push(v.slice(off - d - 1, off + d + 2));
    for (let k = -d; k <= d; k += 2) {
      let x = k === -d || (k !== d && v[off + k - 1] < v[off + k + 1]) ? v[off + k + 1] : v[off + k - 1] + 1;
      let y = x - k;
      while (x < N && y < M && A[x] === B[y]) { x++; y++; }
      v[off + k] = x;
      if (x >= N && y >= M) { D = d; break; }
    }
  }
  if (D < 0) return null;
  const out: Part[] = [];
  let x = N, y = M;
  for (let d = D; d > 0; d--) {
    const w = trace[d], at = (k: number) => w[k + d + 1];
    const k = x - y;
    const down = k === -d || (k !== d && at(k - 1) < at(k + 1));
    const pk = down ? k + 1 : k - 1;
    const px = at(pk), py = px - pk;
    while (x > px + (down ? 0 : 1) && y > py + (down ? 1 : 0)) {
      out.push({ t: A[--x], k: "same" });
      y--;
    }
    if (down) out.push({ t: B[--y], k: "add" });
    else out.push({ t: A[--x], k: "del" });
  }
  while (x > 0 && y > 0) {
    out.push({ t: A[--x], k: "same" });
    y--;
  }
  return out.reverse();
}

const tokenize = (s: string, byLine: boolean) => (byLine ? s.split(/(?<=\n)/) : s.match(/\s+|[^\s]+/g) ?? []);

/** Compare two texts word by word (or line by line for long ones). Nothing leaves the browser. */
export function TextCompare(props: { page?: string }) {
  void props.page;
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [shown, setShown] = useState(false);

  const result = useMemo(() => {
    if (!shown) return null;
    const byWord = diffTokens(tokenize(a, false), tokenize(b, false));
    if (byWord) return { parts: byWord, byLine: false };
    return { parts: diffTokens(tokenize(a, true), tokenize(b, true)), byLine: true };
  }, [a, b, shown]);

  const parts = result?.parts ?? [];
  const count = (k: Part["k"]) => parts.filter((p) => p.k === k && p.t.trim()).length;
  const added = count("add"), removed = count("del");
  const identical = shown && a === b;
  useMomentWhen(shown && !!result?.parts, identical ? "the two texts are identical" : `${added + removed} changes found`, 3500);

  return (
    <Panel className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <textarea value={a} onChange={(e) => { setA(e.target.value); setShown(false); }} rows={8} placeholder="Original text" aria-label="Original text" className={`${inputClass} min-h-[180px] resize-y leading-[1.55]`} spellCheck={false} />
        <textarea value={b} onChange={(e) => { setB(e.target.value); setShown(false); }} rows={8} placeholder="Changed text" aria-label="Changed text" className={`${inputClass} min-h-[180px] resize-y leading-[1.55]`} spellCheck={false} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Btn disabled={!a && !b} onClick={() => setShown(true)}>
          Compare
        </Btn>
        <Btn tone="ghost" disabled={!a && !b} onClick={() => { const t = a; setA(b); setB(t); setShown(false); }}>
          Swap
        </Btn>
        <Btn tone="ghost" disabled={!a && !b} onClick={() => { setA(""); setB(""); setShown(false); }}>
          Clear
        </Btn>
      </div>

      {shown && result ? (
        identical ? (
          <Notice>The two texts are exactly the same.</Notice>
        ) : !result.parts ? (
          <Notice tone="warn">These texts are too long to compare here. Try a smaller section.</Notice>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-3">
              <Stat label={result.byLine ? "Lines added" : "Words added"} value={added} />
              <Stat label={result.byLine ? "Lines removed" : "Words removed"} value={removed} />
              <Stat label="Unchanged" value={`${Math.round((parts.filter((p) => p.k === "same").reduce((n, p) => n + p.t.length, 0) / Math.max(1, b.length)) * 100)}%`} />
            </div>
            <div className="max-h-[480px] overflow-auto whitespace-pre-wrap break-words rounded-2xl border-[1.5px] border-[#1c1917]/20 bg-[var(--background)] p-4 text-[15px] leading-[1.7]" aria-label="Differences">
              {result.parts.map((p, i) =>
                p.k === "same" ? (
                  <span key={i}>{p.t}</span>
                ) : p.k === "add" ? (
                  <ins key={i} className="rounded bg-[#c9ecd6] px-0.5 text-[#0f5132] no-underline">{p.t}</ins>
                ) : (
                  <del key={i} className="rounded bg-[#fde2e1] px-0.5 text-[#8a1f1f]">{p.t}</del>
                ),
              )}
            </div>
            <p className="text-[13px] text-[var(--foreground-muted)]">Green was added, red with a line through was removed.</p>
          </>
        )
      ) : null}
    </Panel>
  );
}
