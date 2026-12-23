"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { track } from "@/lib/productAnalytics";

const CALL = [
  ["You", "What are you on now?"],
  ["Asha", "28 lakhs fixed. I'd want at least 38."],
  ["You", "And your notice period?"],
  ["Asha", "Sixty days, but I can buy out thirty."],
  ["You", "Send me your CV by Friday. I'll share your profile on Monday."],
] as const;

const NOTES = [
  ["Role", "Senior backend engineer"],
  ["Experience", "6 years, 4 in fintech"],
  ["Current pay", "28 lakhs fixed"],
  ["Expected pay", "38 lakhs or more"],
  ["Notice period", "60 days, can buy out 30"],
  ["To check", "Hasn't managed people yet"],
] as const;

const TABS = ["Notes", "Client email", "Follow-ups"] as const;

/** A made-up call on the left, and the three things Lazur makes from it on the right. */
export function AfterTheCall() {
  const [tab, setTab] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const pick = (i: number) => {
    setTab(i);
    track("recruiter_example_tab", { tab: TABS[i] });
  };
  const onKey = (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (tab + step + TABS.length) % TABS.length;
    pick(next);
    buttons.current[next]?.focus();
  };

  return (
    <div>
      <div className="grid overflow-hidden rounded-[28px] bg-[#151413] text-white shadow-[0_30px_70px_-30px_rgba(28,25,23,0.6)] md:grid-cols-[0.85fr_1.15fr]">
        <div className="border-b border-white/10 p-6 sm:p-8 md:border-b-0 md:border-r">
          <p className="text-[14px] font-semibold text-white/60">The call</p>
          <div className="mt-5 space-y-4">
            {CALL.map(([who, text]) => (
              <p key={text} className="text-[16px] leading-snug text-white/90">
                <span className={`mr-2 font-bold ${who === "You" ? "text-[#ff8a80]" : "text-white"}`}>{who}</span>
                {text}
              </p>
            ))}
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <div role="tablist" aria-label="What Lazur makes" onKeyDown={onKey} className="flex flex-wrap gap-1.5">
            {TABS.map((name, i) => (
              <button
                key={name}
                ref={(el) => { buttons.current[i] = el; }}
                role="tab"
                id={`call-tab-${i}`}
                aria-selected={tab === i}
                aria-controls={`call-panel-${i}`}
                tabIndex={tab === i ? 0 : -1}
                type="button"
                onClick={() => pick(i)}
                className={`min-h-[44px] rounded-full px-4 text-[15px] font-semibold transition-colors ${tab === i ? "bg-white text-[#151413]" : "bg-white/10 text-white/80 hover:bg-white/15"}`}
              >
                {name}
              </button>
            ))}
          </div>

          {/* All three share one grid cell, so the box keeps the tallest one's height. */}
          <div className="mt-6 grid">
            <Panel i={0} tab={tab}>
              <p className="text-[24px] font-bold tracking-[-0.03em]">Asha</p>
              <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
                {NOTES.map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-[13px] font-semibold text-white/60">{label}</dt>
                    <dd className="mt-0.5 text-[16px] leading-snug">{value}</dd>
                  </div>
                ))}
              </dl>
            </Panel>
            <Panel i={1} tab={tab}>
              <p className="text-[17px] font-bold">Senior backend candidate: Asha</p>
              <div className="mt-3 space-y-3 text-[16px] leading-relaxed text-white/90">
                <p>Hi,</p>
                <p>I&apos;d like to introduce Asha for your senior backend role. They led a ledger rewrite that cut settlement time from two days to four hours.</p>
                <p>6 years&apos; experience, 4 in fintech. Expects 38 lakhs or more. 60 days&apos; notice, can buy out 30.</p>
                <p>Would you like to meet them this week?</p>
              </div>
              <p className="mt-4 text-[14px] text-white/60">Current pay and your concerns are left out.</p>
            </Panel>
            <Panel i={2} tab={tab}>
              <ul className="space-y-5">
                {[["Get Asha's updated CV", "Friday"], ["Share Asha's profile with the client", "Monday"]].map(([task, day]) => (
                  <li key={task} className="flex items-start gap-3">
                    <span aria-hidden className="mt-1 h-4 w-4 shrink-0 rounded-[5px] border-[1.5px] border-white/50" />
                    <span>
                      <span className="block text-[17px] font-semibold leading-snug">{task}</span>
                      <span className="mt-0.5 block text-[15px] text-white/60">{day}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-[14px] text-white/60">One click puts each one in Apple Reminders.</p>
            </Panel>
          </div>
        </div>
      </div>
      <p className="mt-3 text-center text-[14px] text-[var(--foreground-muted)]">A made-up example. Asha isn&apos;t a real candidate.</p>
    </div>
  );
}

function Panel({ i, tab, children }: { i: number; tab: number; children: React.ReactNode }) {
  const on = i === tab;
  return (
    <div
      role="tabpanel"
      id={`call-panel-${i}`}
      aria-labelledby={`call-tab-${i}`}
      inert={!on}
      className={`col-start-1 row-start-1 transition-opacity duration-200 motion-reduce:transition-none ${on ? "opacity-100" : "opacity-0"}`}
    >
      {children}
    </div>
  );
}
