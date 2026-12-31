import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MarketingPageShell } from "@/components/MarketingPageShell";
import { HandUnderline } from "@/components/buddy/HandLoop";
import { Sticker } from "@/components/landing/Sticker";
import { SITE_URL } from "@/lib/seo/constants";
import { CareersForm } from "./CareersForm";
import { JOBS } from "./jobs";

export const metadata: Metadata = {
  title: "Jobs | Lazur",
  description: "Come work with us. We need someone who loves to sell, and someone who loves to make new things.",
  alternates: { canonical: `${SITE_URL}/careers` },
  openGraph: {
    title: "Work with us at Lazur",
    description: "We need someone who loves to sell, and someone who loves to make new things.",
    type: "website",
    url: `${SITE_URL}/careers`,
  },
};

const INK = "#e11d48";
const CARD =
  "rounded-[28px] border-[1.5px] border-[#1c1917] bg-white shadow-[0_2px_0_rgba(28,25,23,0.9),0_18px_40px_-18px_rgba(28,25,23,0.25)]";

/** The careers page: what Lazur is, the open jobs in plain words, and one short form to apply. */
export default function CareersPage() {
  return (
    <MarketingPageShell>
      <Navbar />
      <main className="relative overflow-x-clip px-4 pb-24 pt-32 sm:px-6 md:pt-40">
        <div className="landing-container">
          <header className="relative mx-auto max-w-3xl text-center">
            <Sticker name="star" size={58} rotate={10} className="absolute -right-1 -top-14 origin-bottom-right scale-[0.75] sm:-right-10 sm:-top-4 sm:scale-100" />
            <Sticker name="puzzle" size={64} rotate={-12} className="absolute -left-1 -top-14 origin-bottom-left scale-[0.75] sm:-left-10 sm:-top-6 sm:scale-100" />
            <h1 className="font-sans text-[clamp(2.4rem,5.4vw,4.6rem)] font-bold leading-[1.04] tracking-[-0.05em] text-[var(--foreground)]">
              Come work{" "}
              <span className="relative inline-block whitespace-nowrap">
                with us.
                <HandUnderline show color={INK} delay={0.4} duration={0.9} offset={2} />
              </span>
            </h1>
            <p className="mx-auto mt-5 max-w-[34rem] text-[clamp(1rem,1.4vw,1.12rem)] font-medium leading-snug text-[var(--foreground-muted)]">
              Lazur is a helper that lives on your Mac. You talk to it, and it helps you get things done. Right now it&apos;s one
              founder, and we want two more people.
            </p>
            <p className="mx-auto mt-3 max-w-[34rem] text-[15px] leading-snug text-[var(--foreground-faint)]">
              No big words, no long forms. It takes about 3 minutes to apply.
            </p>
          </header>

          {/* The two jobs. */}
          <section className="mx-auto mt-16 grid max-w-5xl gap-6 md:grid-cols-2">
            {JOBS.map((job) => (
              <article key={job.id} id={job.id} className={`${CARD} relative px-6 py-8 sm:px-8`}>
                <span className="text-[40px] leading-none" aria-hidden>
                  {job.emoji}
                </span>
                <h2 className="mt-3 font-display text-[clamp(1.7rem,3vw,2.3rem)] font-bold leading-none tracking-[-0.04em] text-[var(--foreground)]">
                  {job.title}
                </h2>
                <p className="mt-3 text-[17px] leading-relaxed text-[var(--foreground-muted)]">{job.short}</p>

                <h3 className="mt-6 font-[family-name:var(--font-caveat)] text-[24px] font-semibold leading-none text-[#e11d48]">what you will do</h3>
                <ul className="mt-2 space-y-1.5 text-[16px] leading-snug text-[var(--foreground)]">
                  {job.doing.map((d) => (
                    <li key={d} className="flex gap-2">
                      <span aria-hidden>•</span>
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>

                <h3 className="mt-5 font-[family-name:var(--font-caveat)] text-[24px] font-semibold leading-none text-[#e11d48]">you might be a fit if</h3>
                <ul className="mt-2 space-y-1.5 text-[16px] leading-snug text-[var(--foreground)]">
                  {job.fit.map((d) => (
                    <li key={d} className="flex gap-2">
                      <span aria-hidden>•</span>
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>

                <p className="mt-5 text-[14px] text-[var(--foreground-faint)]">{job.note}</p>
                <a
                  href="#apply"
                  data-job={job.id}
                  className="careers-pick mt-6 inline-flex min-h-[44px] items-center rounded-full border-[1.5px] border-[#1c1917] bg-[#1c1917] px-5 text-[15px] font-bold text-white shadow-[0_2px_0_rgba(28,25,23,0.9)] transition-transform hover:-translate-y-0.5"
                >
                  Apply for this job
                </a>
              </article>
            ))}
          </section>

          {/* How it works, in three steps. */}
          <section className="mx-auto mt-16 max-w-3xl text-center">
            <h2 className="font-display text-[clamp(1.6rem,3vw,2.2rem)] font-bold tracking-[-0.04em] text-[var(--foreground)]">What happens next</h2>
            <ol className="mt-6 grid gap-4 text-left sm:grid-cols-3">
              {[
                ["1", "You fill in the form below."],
                ["2", "We read every one. We reply in about a week."],
                ["3", "If it looks good, we have a short video call."],
              ].map(([n, t]) => (
                <li key={n} className="rounded-[20px] border-[1.5px] border-dashed border-[#1c1917]/30 bg-white/70 px-4 py-4 text-[16px] leading-snug">
                  <span className="mr-2 font-[family-name:var(--font-caveat)] text-[26px] font-semibold leading-none text-[#e11d48]">{n}</span>
                  {t}
                </li>
              ))}
            </ol>
          </section>

          <section id="apply" className="relative mx-auto mt-16 max-w-3xl scroll-mt-28">
            <Sticker name="heart" size={72} rotate={-12} className="absolute -left-3 -top-8 z-10 md:-left-8" />
            <div className={`${CARD} px-5 py-10 sm:px-10`}>
              <CareersForm />
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </MarketingPageShell>
  );
}
