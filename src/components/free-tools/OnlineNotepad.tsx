"use client";

import { useEffect, useState } from "react";
import { track } from "@/lib/productAnalytics";
import { downloadBlob } from "./Dictation";
import { useEmailGate } from "./EmailGate";
import { useLazurMoment, useMomentWhen } from "./Letter";
import { Btn, CopyBtn, Panel, Stat } from "./ui";

const KEY = "lz_notepad";

/** A plain notepad that saves itself in this browser (localStorage). Nothing leaves the device. */
export function OnlineNotepad() {
  const [text, setText] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState(true);
  const [mono, setMono] = useState(false);
  const [typed, setTyped] = useState(false);
  const gate = useEmailGate();
  const moment = useLazurMoment();

  // Read the saved notes after mount (the server has no localStorage).
  useEffect(() => {
    const f = requestAnimationFrame(() => {
      try {
        setText(localStorage.getItem(KEY) ?? "");
      } catch {
        /* private mode: still works, just doesn't save */
      }
      setLoaded(true);
    });
    return () => cancelAnimationFrame(f);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const t = setTimeout(() => {
      try {
        localStorage.setItem(KEY, text);
      } catch {
        /* storage full or blocked */
      }
      setSaved(true);
    }, 400);
    return () => clearTimeout(t);
  }, [text, loaded]);

  const words = (text.match(/\S+/g) ?? []).length;
  const onEdit = (v: string) => {
    if (!typed) {
      setTyped(true);
      track("tool_started", { tool: "online-notepad" });
    }
    setSaved(false);
    setText(v);
  };
  useMomentWhen(typed && words >= 60, `${words} words in your notepad`, 3000);

  return (
    <Panel className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-3">
          <Stat label="Words" value={words.toLocaleString()} />
          <Stat label="Characters" value={text.length.toLocaleString()} />
        </div>
        <span className="text-[13px] text-[var(--foreground-muted)]" aria-live="polite">
          {!loaded ? "" : saved ? "Saved in this browser" : "Saving…"}
        </span>
      </div>
      <textarea
        value={text}
        onChange={(e) => onEdit(e.target.value)}
        placeholder="Start typing. Your notes save in this browser as you go."
        spellCheck
        aria-label="Notepad"
        className={`min-h-[360px] w-full resize-y rounded-[22px] border-[1.5px] border-[#1c1917]/25 bg-white p-5 text-[16px] leading-relaxed outline-none focus:border-[#1c1917] ${mono ? "font-mono" : ""}`}
      />
      <div className="flex flex-wrap items-center gap-2">
        <CopyBtn text={text} />
        <Btn
          tone="ghost"
          disabled={!text}
          onClick={() =>
            gate("notes", () => {
              downloadBlob(new Blob([text], { type: "text/plain;charset=utf-8" }), "notes.txt");
              moment({ label: "your notes are downloading", every: true, delay: 500, words });
            })
          }
        >
          Download .txt
        </Btn>
        <Btn tone="ghost" onClick={() => setMono((m) => !m)}>
          {mono ? "Normal text" : "Fixed width"}
        </Btn>
        <Btn
          tone="ghost"
          disabled={!text}
          onClick={() => {
            if (confirm("Clear the notepad? This can't be undone.")) setText("");
          }}
        >
          Clear
        </Btn>
      </div>
      <p className="text-[13px] text-[var(--foreground-muted)]">Notes stay in this browser on this device only. Clearing your browser data deletes them, so download anything you want to keep.</p>
    </Panel>
  );
}
