"use client";

import { useState } from "react";
import { track } from "@/lib/productAnalytics";
import { Btn, CopyBtn, Panel, inputClass } from "./ui";

const SMALL = new Set("a an and as at but by for in nor of on or so the to up via vs yet".split(" "));
// Words for code-style cases: split at camelCase boundaries and on anything that isn't a letter or digit.
const words = (s: string) => s.replace(/(\p{Ll})(\p{Lu})/gu, "$1 $2").split(/[^\p{L}\p{N}]+/u).filter(Boolean);

const CASES: { id: string; label: string; fn: (s: string) => string }[] = [
  { id: "sentence", label: "Sentence case", fn: (s) => s.toLowerCase().replace(/(^\s*\p{L}|[.!?]\s+\p{L})/gu, (m) => m.toUpperCase()).replace(/\bi\b/g, "I") },
  { id: "lower", label: "lower case", fn: (s) => s.toLowerCase() },
  { id: "upper", label: "UPPER CASE", fn: (s) => s.toUpperCase() },
  {
    id: "title",
    label: "Title Case",
    fn: (s) =>
      s.replace(/[^\s]+/g, (w, i: number) => {
        const lw = w.toLowerCase();
        const first = i === 0 || /[.:!?]\s*$/.test(s.slice(0, i).trimEnd());
        return !first && SMALL.has(lw) ? lw : lw.replace(/\p{L}/u, (c) => c.toUpperCase());
      }),
  },
  { id: "capitalized", label: "Capitalize Each Word", fn: (s) => s.toLowerCase().replace(/(^|\s)(\p{L})/gu, (_, a, b) => a + b.toUpperCase()) },
  { id: "alternating", label: "aLtErNaTiNg", fn: (s) => { let k = 0; return [...s].map((c) => (/\p{L}/u.test(c) ? (k++ % 2 ? c.toUpperCase() : c.toLowerCase()) : c)).join(""); } },
  { id: "inverse", label: "iNVERSE cASE", fn: (s) => [...s].map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join("") },
  { id: "camel", label: "camelCase", fn: (s) => s.split("\n").map((l) => words(l).map((w, i) => (i ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase())).join("")).join("\n") },
  { id: "snake", label: "snake_case", fn: (s) => s.split("\n").map((l) => words(l).map((w) => w.toLowerCase()).join("_")).join("\n") },
  { id: "kebab", label: "kebab-case", fn: (s) => s.split("\n").map((l) => words(l).map((w) => w.toLowerCase()).join("-")).join("\n") },
];

/** Converts text between cases in place. Nothing leaves the browser. Copying opens the founders' note. */
export function CaseConverter(props: { page?: string }) {
  const start = { "title-case": "title", "sentence-case": "sentence", uppercase: "upper", lowercase: "lower" }[props.page ?? ""] ?? null;
  const [text, setText] = useState("");
  const [last, setLast] = useState<string | null>(start);

  const apply = (id: string) => {
    const c = CASES.find((x) => x.id === id);
    if (!c || !text) return;
    setText(c.fn(text));
    setLast(id);
    track("tool_converted", { tool: "case-converter", case: id });
  };

  return (
    <Panel className="space-y-4">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type or paste your text here, then pick a case"
        rows={9}
        className={`${inputClass} min-h-[200px] resize-y leading-[1.6]`}
        aria-label="Text to convert"
        spellCheck={false}
      />
      <div className="flex flex-wrap gap-2">
        {CASES.map((c) => (
          <button
            key={c.id}
            type="button"
            disabled={!text}
            onClick={() => apply(c.id)}
            className={`inline-flex min-h-[44px] items-center rounded-full border-[1.5px] px-4 py-2 text-[14px] font-semibold transition disabled:opacity-50 ${last === c.id ? "border-[#1c1917] bg-[#1c1917] text-white" : "border-[#1c1917]/30 bg-white hover:border-[#1c1917]"}`}
          >
            {c.label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <CopyBtn text={text} label="Copy text" />
        <Btn tone="ghost" disabled={!text} onClick={() => setText("")}>
          Clear
        </Btn>
        <span className="ml-auto text-[13px] text-[var(--foreground-muted)] tabular-nums">
          {(text.match(/\S+/g) ?? []).length} words · {[...text].length} characters
        </span>
      </div>
    </Panel>
  );
}
