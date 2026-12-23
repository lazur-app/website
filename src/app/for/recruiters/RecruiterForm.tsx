"use client";

import { useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { submitExclusiveAccessRequest } from "@/lib/exclusiveAccess";
import { track } from "@/lib/productAnalytics";

const COMPUTERS = ["Mac", "Windows", "Both"] as const;
const CALLS = ["Google Meet", "Zoom", "Teams", "Phone", "WhatsApp"] as const;
const TIMES = ["Under 5 min", "5 to 15 min", "Over 15 min"] as const;

const INPUT =
  "w-full rounded-[12px] border-[1.5px] border-[#1c1917] bg-white px-4 py-3 text-[16px] text-[var(--foreground)] shadow-[0_2px_0_rgba(28,25,23,0.9)] outline-none placeholder:text-[var(--foreground-muted)] focus:ring-4 focus:ring-[#5b4bd6]/25";

/** Early access sign-up for recruiters. Goes on the same list as /exclusive-access, with source "recruiters". */
export function RecruiterForm() {
  const [email, setEmail] = useState("");
  const [computer, setComputer] = useState<string>("");
  const [calls, setCalls] = useState<string[]>([]);
  const [time, setTime] = useState<string>("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const r = await submitExclusiveAccessRequest(email, {
        platform: computer === "Windows" ? "windows" : "mac",
        source: "recruiters",
        excitedToUseFor: `Recruiter. Computer: ${computer}. Calls on: ${calls.join(", ") || "not said"}. Write-up takes: ${time || "not said"}.`,
        aboutYourself: note.trim() || undefined,
      });
      track("exclusive_access_requested", { location: "recruiters_page", status: r.status, computer, calls: calls.join(", "), time });
      setDone(true);
    } catch (err) {
      track("exclusive_access_failed", { location: "recruiters_page" });
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="text-center" role="status">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#14917a] text-white">
          <Check className="h-6 w-6" strokeWidth={2.5} aria-hidden />
        </div>
        <h2 className="font-display text-[2rem] font-bold leading-none tracking-[-0.04em]">You&apos;re on the list</h2>
        <p className="mx-auto mt-4 max-w-sm text-[16px] leading-relaxed text-[var(--foreground-muted)]">
          {computer === "Windows"
            ? "Lazur only works on a Mac for now. We'll email you when Windows is ready."
            : "We're letting recruiters in a few at a time. We'll email you when it's your turn."}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-7">
      <div className="text-center">
        <h2 className="font-display text-[clamp(1.9rem,4vw,2.5rem)] font-bold leading-[1.05] tracking-[-0.04em]">Ask for early access</h2>
        <p className="mx-auto mt-3 max-w-md text-[16px] leading-snug text-[var(--foreground-muted)]">We&apos;re starting with a small group. The first group gets 3 months free.</p>
      </div>
      <div>
        <label htmlFor="recruiter-email" className="mb-2 block text-[15px] font-bold">Work email</label>
        <input id="recruiter-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@agency.com" className={INPUT} />
      </div>
      <Choices legend="What computer do you use?" name="computer" options={COMPUTERS} picked={computer ? [computer] : []} onPick={setComputer} required />
      <Choices legend="Where do your candidate calls happen?" hint="Pick all that fit" name="calls" options={CALLS} picked={calls} multi
        onPick={(x) => setCalls((c) => (c.includes(x) ? c.filter((y) => y !== x) : [...c, x]))} />
      <Choices legend="How long does the write-up take after a call?" name="time" options={TIMES} picked={time ? [time] : []} onPick={setTime} />
      <div>
        <label htmlFor="recruiter-note" className="mb-2 block text-[15px] font-bold">
          What part of the job do you wish did itself? <span className="font-medium text-[var(--foreground-muted)]">Optional</span>
        </label>
        <textarea id="recruiter-note" rows={3} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} className={`${INPUT} resize-y`} />
      </div>
      {error ? <p role="alert" className="text-[15px] font-medium text-[#be123c]">{error}</p> : null}
      <button type="submit" disabled={busy} className="inline-flex min-h-[54px] w-full items-center justify-center rounded-full bg-[#1c1917] px-6 text-[17px] font-bold text-white transition-colors hover:bg-black disabled:opacity-60">
        {busy ? "Sending…" : "Ask for early access"}
      </button>
    </form>
  );
}

function Choices({ legend, hint, name, options, picked, onPick, multi = false, required = false }: {
  legend: string;
  hint?: string;
  name: string;
  options: readonly string[];
  picked: string[];
  onPick: (x: string) => void;
  multi?: boolean;
  required?: boolean;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-[15px] font-bold">
        {legend} {hint ? <span className="font-medium text-[var(--foreground-muted)]">{hint}</span> : null}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((x) => (
          <label key={x} className="relative cursor-pointer">
            <input type={multi ? "checkbox" : "radio"} name={name} value={x} required={required && !multi} checked={picked.includes(x)} onChange={() => onPick(x)} className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0" />
            <span className="inline-flex min-h-[44px] items-center rounded-full border-[1.5px] border-[#1c1917]/25 px-4 text-[15px] font-semibold transition-colors peer-checked:border-[#1c1917] peer-checked:bg-[#1c1917] peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-[#5b4bd6]/40">
              {x}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
