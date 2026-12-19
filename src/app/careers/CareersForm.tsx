"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { JOBS, type JobId } from "./jobs";

function apiBase() {
  return process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8000";
}

const INPUT =
  "w-full rounded-[14px] border-[1.5px] border-[#1c1917]/25 bg-white px-4 py-3 text-[16px] text-[#1c1917] outline-none transition placeholder:text-[#a8a29e] focus:border-[#1c1917]";
const STARTS = ["Right away", "In 2 weeks", "In a month", "Not sure yet"];

function Field({ label, hint, optional, children }: { label: string; hint?: string; optional?: boolean; children: ReactNode }) {
  return (
    <label className="block">
      <span className="text-[16px] font-bold text-[#1c1917]">
        {label}
        {optional ? <span className="ml-1.5 text-[14px] font-medium text-[var(--foreground-faint)]">(you can skip this)</span> : null}
      </span>
      {hint ? <span className="mt-0.5 block text-[14px] leading-snug text-[var(--foreground-muted)]">{hint}</span> : null}
      <span className="mt-2 block">{children}</span>
    </label>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-5 border-t-[1.5px] border-dashed border-[#1c1917]/20 pt-8 first:border-t-0 first:pt-0">
      <legend className="mb-1 flex items-baseline gap-2">
        <span className="font-[family-name:var(--font-caveat)] text-[30px] font-semibold leading-none text-[#e11d48]">{n}</span>
        <span className="font-display text-[22px] font-bold tracking-[-0.03em] text-[#1c1917]">{title}</span>
      </legend>
      {children}
    </fieldset>
  );
}

/** One short form for both jobs. Only name, email and the job are required. */
export function CareersForm() {
  const [job, setJob] = useState<JobId | null>(null);
  const [start, setStart] = useState("");
  const [resumeName, setResumeName] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  // "Apply for this job" buttons on the job cards pick the job here.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-job]");
      const id = el?.dataset.job;
      if (id === "sales" || id === "inventor") setJob(id);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // After sending, the form shrinks to a thank-you note: bring it into view.
  useEffect(() => {
    if (state === "done") document.getElementById("apply")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [state]);

  const picked = JOBS.find((j) => j.id === job);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (!job) {
      setError("Please pick a job first.");
      return;
    }
    const data = new FormData(e.currentTarget);
    data.set("role", job);
    data.set("start", start);
    const file = data.get("resume");
    if (file instanceof File && !file.name) data.delete("resume");
    setState("sending");
    try {
      const res = await fetch(`${apiBase()}/careers/apply`, { method: "POST", body: data });
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { detail?: unknown } | null;
        if (res.status === 429) throw new Error("Too many tries. Please wait a bit and try again.");
        throw new Error(typeof body?.detail === "string" ? body.detail : "Something went wrong. Please try again.");
      }
      setState("done");
    } catch (err) {
      setState("idle");
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  if (state === "done") {
    return (
      <div className="py-6 text-center">
        <p className="text-[48px] leading-none" aria-hidden>
          🎉
        </p>
        <h2 className="mt-4 font-display text-[clamp(1.8rem,3.4vw,2.6rem)] font-bold tracking-[-0.04em] text-[#1c1917]">Thank you! We got it.</h2>
        <p className="mx-auto mt-3 max-w-md text-[17px] leading-relaxed text-[var(--foreground-muted)]">
          We read every one. We will email you in about a week. If you don&apos;t hear from us, check your spam folder.
        </p>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-8" noValidate>
      <div className="text-center">
        <h2 className="font-display text-[clamp(1.8rem,3.4vw,2.6rem)] font-bold tracking-[-0.04em] text-[#1c1917]">Apply here</h2>
        <p className="mt-2 text-[16px] text-[var(--foreground-muted)]">Only your name, email and the job are a must. Everything else helps us know you.</p>
      </div>

      <Step n={1} title="Which job?">
        <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Which job">
          {JOBS.map((j) => {
            const on = job === j.id;
            return (
              <button
                key={j.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setJob(j.id)}
                className={`flex min-h-[64px] items-center gap-3 rounded-[18px] border-[1.5px] px-4 text-left transition ${
                  on ? "border-[#1c1917] bg-[#1c1917] text-white shadow-[0_2px_0_rgba(28,25,23,0.9)]" : "border-[#1c1917]/25 bg-white text-[#1c1917] hover:border-[#1c1917]"
                }`}
              >
                <span className="text-[26px] leading-none" aria-hidden>
                  {j.emoji}
                </span>
                <span>
                  <span className="block text-[17px] font-bold">{j.title}</span>
                  <span className={`block text-[13px] ${on ? "text-white/75" : "text-[var(--foreground-muted)]"}`}>
                    {j.id === "sales" ? "You love to sell" : "You love to make things"}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </Step>

      <Step n={2} title="About you">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Your name">
            <input name="name" required autoComplete="name" className={INPUT} placeholder="Riya Shah" />
          </Field>
          <Field label="Your email">
            <input name="email" type="email" required autoComplete="email" className={INPUT} placeholder="riya@gmail.com" />
          </Field>
          <Field label="Phone number" optional>
            <input name="phone" type="tel" autoComplete="tel" className={INPUT} placeholder="+91 98765 43210" />
          </Field>
          <Field label="Where do you live?" optional>
            <input name="city" autoComplete="address-level2" className={INPUT} placeholder="Mumbai, India" />
          </Field>
        </div>
      </Step>

      <Step n={3} title="Show us your stuff">
        <p className="-mt-2 text-[15px] text-[var(--foreground-muted)]">Add any that you have. You can skip the rest.</p>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="LinkedIn">
            <input name="linkedin" inputMode="url" className={INPUT} placeholder="linkedin.com/in/you" />
          </Field>
          <Field label="Your website or portfolio">
            <input name="portfolio" inputMode="url" className={INPUT} placeholder="yoursite.com" />
          </Field>
          <Field label="YouTube video or channel">
            <input name="youtube" inputMode="url" className={INPUT} placeholder="youtube.com/@you" />
          </Field>
          <Field label="Instagram">
            <input name="instagram" className={INPUT} placeholder="@yourname" />
          </Field>
          <Field label="Any other link">
            <input name="other_link" inputMode="url" className={INPUT} placeholder="GitHub, X, Behance, a demo…" />
          </Field>
          <Field label="Your resume" hint="PDF, Word or a picture. Up to 8 MB.">
            <span className="flex items-center gap-3">
              <span className="relative inline-flex min-h-[48px] cursor-pointer items-center rounded-full border-[1.5px] border-[#1c1917] bg-white px-5 text-[15px] font-bold text-[#1c1917] shadow-[0_2px_0_rgba(28,25,23,0.9)]">
                {resumeName ? "Change file" : "Pick a file"}
                <input
                  name="resume"
                  type="file"
                  accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                  className="absolute inset-0 cursor-pointer opacity-0"
                  onChange={(e) => setResumeName(e.target.files?.[0]?.name ?? "")}
                />
              </span>
              <span className="min-w-0 truncate text-[14px] text-[var(--foreground-muted)]">{resumeName || "No file yet"}</span>
            </span>
          </Field>
        </div>
      </Step>

      <Step n={4} title="A few quick questions">
        <Field label="Why do you want this job?" hint="A few lines is plenty. Just be you.">
          <textarea name="why" rows={3} className={INPUT} placeholder="I want to work here because…" />
        </Field>
        <Field label={picked ? picked.question : "Tell us about something you did that you are proud of."} hint={picked?.questionHint}>
          <textarea name="answer" rows={4} className={INPUT} placeholder="Here is what I did…" />
        </Field>
        <Field label="What have you done before?" hint="Jobs, school, projects, anything. Skip it if your resume says it all." optional>
          <textarea name="before" rows={3} className={INPUT} placeholder="I worked at… / I built… / I studied…" />
        </Field>
        <div>
          <span className="text-[16px] font-bold text-[#1c1917]">When can you start?</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {STARTS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStart(s)}
                aria-pressed={start === s}
                className={`min-h-[44px] rounded-full border-[1.5px] px-4 text-[15px] font-bold transition ${
                  start === s ? "border-[#1c1917] bg-[#1c1917] text-white" : "border-[#1c1917]/25 bg-white text-[#1c1917] hover:border-[#1c1917]"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </Step>

      {error ? (
        <p role="alert" className="rounded-[14px] bg-[#fff1f2] px-4 py-3 text-[15px] font-medium text-[#be123c]">
          {error}
        </p>
      ) : null}

      <div className="text-center">
        <button
          type="submit"
          disabled={state === "sending"}
          className="inline-flex min-h-[52px] items-center rounded-full border-[1.5px] border-[#1c1917] bg-[#e11d48] px-8 text-[17px] font-bold text-white shadow-[0_2px_0_rgba(28,25,23,0.9)] transition-transform hover:-translate-y-0.5 disabled:opacity-60"
        >
          {state === "sending" ? "Sending…" : "Send my application"}
        </button>
        <p className="mt-3 text-[13px] text-[var(--foreground-faint)]">We only use this to look at your application. We never sell it.</p>
      </div>
    </form>
  );
}
