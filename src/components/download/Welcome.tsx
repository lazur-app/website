"use client";

import type { ReactNode } from "react";
import { HandUnderline } from "@/components/buddy/HandLoop";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { HeroBackdrop } from "@/components/lab/puzzle/HeroBackdrop";
import { FounderSticker } from "@/components/landing/FounderSticker";
import { FriendLanding } from "./FriendLanding";
import { INSTALL_STEPS, InstallDemo, useInstallStep } from "./InstallDemo";

/**
 * The download page once the download has started. It is the first minute with Lazur, so it says
 * what you have just done for yourself rather than "thank you": the sky, your new friend landing in
 * Downloads, then the three steps to let it in and a short note from us. Kept to about two screens.
 */

const CARD = "rounded-[28px] border-[1.5px] border-[#1c1917] bg-white shadow-[0_2px_0_rgba(28,25,23,0.9),0_18px_40px_-18px_rgba(28,25,23,0.25)]";
const H2 = "font-sans text-[clamp(1.8rem,3.6vw,2.9rem)] font-bold leading-[1.06] tracking-[-0.045em] text-[var(--foreground)]";
const QUIET_LINK = "font-semibold text-[var(--foreground)] underline decoration-[var(--foreground)]/30 underline-offset-4 hover:decoration-[var(--foreground)]";

export function Welcome({ onAgain, chipSwitch }: {
  onAgain: () => void;
  /** "On an Intel Mac? Get the Intel version", when there are two builds. */
  chipSwitch?: ReactNode;
}) {
  const step = useInstallStep();

  return (
    <main className="relative overflow-x-clip pb-16">
      <section data-rise="off" className="relative isolate px-4 pb-20 pt-28 text-center sm:px-6 md:pb-24 md:pt-32">
        <HeroBackdrop />
        <h1 className="relative z-20 mx-auto max-w-4xl font-sans text-[clamp(2.3rem,5vw,4.4rem)] font-bold leading-[1.04] tracking-[-0.05em] text-[var(--foreground)]">
          Good call. You&apos;ve got
          <br />
          an{" "}
          <span className="relative inline-block whitespace-nowrap">
            AI friend
            <HandUnderline show color="#e11d48" delay={0.6} duration={0.9} offset={2} />
          </span>{" "}
          now.
        </h1>
        <p className="relative z-20 mx-auto mt-5 max-w-[35rem] text-[clamp(1rem,1.4vw,1.15rem)] font-medium leading-snug text-[#3d3935]">
          The boring clicks, the &ldquo;wait, how do I do this?&rdquo;, the typing: you don&apos;t have to do them alone any more. That&apos;s a
          really kind thing to do for yourself.
        </p>
        <div className="mt-4">
          <FriendLanding />
        </div>
        <p className="mt-7 text-[14.5px] text-[#3d3935]" role="status">
          Lazur is on its way to your Downloads folder. Didn&apos;t start?{" "}
          <button type="button" onClick={onAgain} className={QUIET_LINK}>
            Download again
          </button>
        </p>
        {chipSwitch ? <div className="mt-2 text-[13.5px] text-[#3d3935]">{chipSwitch}</div> : null}
      </section>

      <section className="landing-container px-4 sm:px-6">
        <h2 className={`${H2} text-center`}>Three steps and I&apos;m by your cursor.</h2>
        <div className="mx-auto mt-8 grid w-full max-w-4xl items-center gap-8 md:grid-cols-[1fr_1.35fr]">
          <ol className="space-y-2">
            {INSTALL_STEPS.map((s, i) => {
              const on = i === step;
              return (
                <li key={s.title} className={`flex gap-3 rounded-2xl border-[1.5px] px-4 py-3 transition-colors duration-300 ${on ? "border-[#1c1917] bg-white" : "border-transparent"}`}>
                  <span className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-[13px] font-bold transition-colors duration-300 ${on ? "bg-[#1c1917] text-white" : "bg-black/[0.06] text-[var(--foreground-muted)]"}`}>
                    {i + 1}
                  </span>
                  <span>
                    <span className="block text-[16px] font-bold tracking-[-0.02em] text-[var(--foreground)]">{s.title}</span>
                    <span className="block text-[13.5px] text-[var(--foreground-muted)]">{s.detail}</span>
                  </span>
                </li>
              );
            })}
          </ol>
          <InstallDemo step={step} />
        </div>
        <p className="mt-6 text-center text-[14.5px] text-[var(--foreground-muted)]">
          Already installed?{" "}
          <TrackedLink href="/login/app" eventProps={{ location: "download_page", label: "Already installed? Sign in", destination: "/login/app" }} className={QUIET_LINK}>
            Sign in
          </TrackedLink>
        </p>
      </section>

      <section className="landing-container mt-24 px-4 sm:px-6">
        <div className={`${CARD} relative mx-auto max-w-[640px] -rotate-1 px-7 py-7 sm:px-10 sm:py-8`}>
          <FounderSticker who="vaidik" pose="sitwave" size={92} className="!absolute bottom-[calc(100%-16px)] right-8" />
          <div className="space-y-3 font-[family-name:var(--font-caveat)] text-[clamp(1.4rem,2.2vw,1.6rem)] font-medium leading-[1.2] text-[#1c1917]">
            <p>Hey, you. Somebody just let Lazur onto their Mac, and you have no idea how happy that makes us.</p>
            <p>
              Ask it the silly questions. Give it the job you&apos;ve been putting off. And if anything feels off, tell us at{" "}
              <a href="mailto:hello@lazur.app" className="underline decoration-[#e11d48] decoration-2 underline-offset-4">
                hello@lazur.app
              </a>
              .
            </p>
            <p className="text-[#e11d48]">Vaidik, Veer &amp; Ayush</p>
          </div>
        </div>
      </section>
    </main>
  );
}
