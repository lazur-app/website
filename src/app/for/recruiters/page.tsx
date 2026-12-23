import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MarketingPageShell } from "@/components/MarketingPageShell";
import { HandUnderline } from "@/components/buddy/HandLoop";
import { Sticker } from "@/components/landing/Sticker";
import { SITE_URL } from "@/lib/seo/constants";
import { AfterTheCall } from "./AfterTheCall";
import { RecruiterForm } from "./RecruiterForm";

const TITLE = "Lazur for recruiters: candidate call notes and client emails on your Mac";
const DESCRIPTION =
  "Finish a candidate call and get clean notes, a client email draft and a follow-up reminder. Early access for recruiters on a Mac.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/for/recruiters` },
  openGraph: { title: TITLE, description: DESCRIPTION, type: "website", url: `${SITE_URL}/for/recruiters` },
};

const CARD =
  "rounded-[28px] border-[1.5px] border-[#1c1917] bg-white shadow-[0_2px_0_rgba(28,25,23,0.9),0_18px_40px_-18px_rgba(28,25,23,0.25)]";
const H2 = "font-display text-[clamp(1.9rem,3.6vw,2.9rem)] font-bold leading-[1.04] tracking-[-0.04em] text-[var(--foreground)]";

const STEPS = [
  ["Talk to your candidate", "On a Mac call, tell them you're taking notes and press Start. On your phone, just tell Lazur what happened afterwards."],
  ["Check the notes", "Experience, pay, notice period, concerns and next step, each in its place. Click anything to fix it."],
  ["Send and move on", "Read the draft email, then save it to Gmail. Set your follow-up in Apple Reminders with one click."],
] as const;

const PROMISES = [
  ["You press send", "Lazur writes the draft. It never emails a client or candidate from your call notes by itself."],
  ["It doesn't judge people", "No scores, no ranking, no hire or reject. That's your job."],
  ["It leaves private things out", "It's told to skip age, religion, health and family, even if they come up. You check before you share."],
] as const;

const STATUS = [
  ["Works today", "#14917a", ["Speak instead of typing, in any app", "Email drafts in Gmail", "Reminders and calendar events", "English, Hindi and Hinglish"]],
  ["Early access", "#5b4bd6", ["Notes from a candidate call", "The client and candidate emails", "Reminders from the call's next steps"]],
  ["Not yet", "#6b6560", ["A direct link to your ATS", "Outlook and WhatsApp", "Windows", "Searching LinkedIn for you"]],
] as const;

const FAQ = [
  ["Do I need to tell people I'm recording?", "Yes. Many places require it, and it's fair to the candidate. Lazur asks you each time before it starts, and gives you a line to say."],
  ["Where do the notes live?", "The notes and transcript are saved on your Mac, not on our servers. To write them, the audio and text go to the AI services we use. The recording on your Mac is deleted once the notes are ready."],
  ["Does a bot join my call?", "No. Lazur records the sound on your Mac, so nobody new shows up in the meeting."],
  ["What does it cost?", "The first group gets 3 months free. We'll tell you the price before anything is charged."],
] as const;

/** Early access for recruiters: what happens after a candidate call, what is and isn't ready, and the sign-up form. */
export default function RecruitersPage() {
  return (
    <MarketingPageShell>
      <Navbar />
      <main className="relative overflow-x-clip px-4 pb-24 pt-32 sm:px-6 md:pt-40">
        <div className="landing-container">
          <header data-rise="off" className="relative mx-auto max-w-4xl text-center">
            <span className="inline-flex items-center rounded-full bg-[#5b4bd6] px-3 py-1 text-[13px] font-bold text-white">Early access for recruiters</span>
            <h1 className="mt-5 font-sans text-[clamp(2.4rem,5.6vw,4.7rem)] font-bold leading-[1.04] tracking-[-0.05em] text-[var(--foreground)]">
              Finish the call.
              <br />
              The write-up is{" "}
              <span className="relative inline-block whitespace-nowrap">
                done.
                <HandUnderline show color="#e11d48" delay={0.4} duration={0.8} offset={2} />
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-[36rem] text-[clamp(1.05rem,1.5vw,1.2rem)] font-medium leading-snug text-[var(--foreground-muted)]">
              Lazur turns a candidate call into clean notes, an email for your client and a follow-up reminder. You check it, then send.
            </p>
            <a href="#join" className="mt-8 inline-flex min-h-[54px] items-center rounded-full bg-[#0c0b0a] px-8 text-[17px] font-bold tracking-[-0.01em] text-white shadow-[0_10px_30px_rgba(12,11,10,0.25)] transition-transform hover:scale-[1.02]">
              Ask for early access
            </a>
          </header>

          <section className="mx-auto mt-14 max-w-5xl md:mt-20" aria-label="An example call">
            <AfterTheCall />
          </section>

          <section className="mx-auto mt-24 max-w-5xl md:mt-32">
            <h2 className={`${H2} text-center`}>How it works</h2>
            <ol className="mt-10 grid gap-8 md:grid-cols-3">
              {STEPS.map(([title, text], i) => (
                <li key={title}>
                  <span className="font-[family-name:var(--font-caveat)] text-[40px] font-semibold leading-none text-[#e11d48]">{i + 1}</span>
                  <h3 className="mt-2 text-[19px] font-bold tracking-[-0.02em] text-[var(--foreground)]">{title}</h3>
                  <p className="mt-2 text-[16px] leading-relaxed text-[var(--foreground-muted)]">{text}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="mx-auto mt-24 grid max-w-5xl gap-10 md:mt-32 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
            <h2 className={H2}>You stay in charge</h2>
            <dl className="space-y-6">
              {PROMISES.map(([title, text]) => (
                <div key={title}>
                  <dt className="text-[19px] font-bold tracking-[-0.02em] text-[var(--foreground)]">{title}</dt>
                  <dd className="mt-1 text-[16px] leading-relaxed text-[var(--foreground-muted)]">{text}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="mx-auto mt-24 max-w-5xl md:mt-32">
            <h2 className={`${H2} text-center`}>What&apos;s ready, and what isn&apos;t</h2>
            <div className="mt-10 grid gap-8 sm:grid-cols-3">
              {STATUS.map(([title, color, items]) => (
                <div key={title} className="border-t-[3px] pt-4" style={{ borderColor: color }}>
                  <h3 className="text-[17px] font-bold" style={{ color }}>{title}</h3>
                  <ul className="mt-3 space-y-2 text-[16px] leading-snug text-[var(--foreground)]">
                    {items.map((x) => <li key={x}>{x}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section id="join" className="relative mx-auto mt-24 max-w-2xl scroll-mt-28 md:mt-32">
            <Sticker name="heart" size={72} rotate={-12} className="absolute -left-2 -top-8 z-10 md:-left-9" />
            <div className={`${CARD} px-5 py-10 sm:px-10`}>
              <RecruiterForm />
            </div>
          </section>

          <section className="mx-auto mt-24 max-w-2xl">
            <h2 className={`${H2} text-center`}>Questions</h2>
            <div className="mt-8 divide-y divide-[var(--border-strong)] border-y border-[var(--border-strong)]">
              {FAQ.map(([q, a]) => (
                <details key={q} className="group">
                  <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 py-3 text-[17px] font-bold tracking-[-0.01em] text-[var(--foreground)] [&::-webkit-details-marker]:hidden">
                    {q}
                    <span aria-hidden className="text-[24px] font-normal transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="pb-5 pr-8 text-[16px] leading-relaxed text-[var(--foreground-muted)]">{a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </MarketingPageShell>
  );
}
