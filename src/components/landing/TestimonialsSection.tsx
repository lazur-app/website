"use client";

import Image, { type StaticImageData } from "next/image";
import akshatPhoto from "@/assets/people/akshat.webp";
import kushagraPhoto from "@/assets/people/kushagra.webp";
import Link from "@/components/Link";
import { useRef } from "react";
import { User } from "lucide-react";
import { useTrackInView } from "@/hooks/useTrackInView";
import { track } from "@/lib/productAnalytics";
import { Sticker } from "@/components/landing/Sticker";

export type Testimonial = {
  quote: string;
  highlight?: string;
  name: string;
  role: string;
  company?: { label: string; href: string };
  image?: StaticImageData;
  /** What they use it for, in a word or two from their own quote. */
  use: string;
};

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "using lazur for 3 months now. it's one of those tools that quietly becomes part of your daily workflow. it feels like having a smart teammate in every app.",
    highlight: "smart teammate in every app",
    name: "Akshat Thakur",
    use: "3 months in",
    role: "Founder",
    company: { label: "SafeExam", href: "https://safexam.in" },
    image: akshatPhoto,
  },
  {
    quote:
      "i keep lazur running while i code. i point at a broken layout, ask what's wrong, and it tells me exactly what to change. no more pasting screenshots into a chat window.",
    highlight: "no more pasting screenshots",
    name: "Kushagra Gangrade",
    use: "while coding",
    role: "Web Developer",
    image: kushagraPhoto,
  },
  {
    quote:
      "i hold two keys and ask how to do something in figma, and it shows me right there on the screen. it's like sitting next to someone who never minds a silly question.",
    highlight: "never minds a silly question",
    name: "Vince DSouza",
    use: "in figma",
    role: "Lead Designer",
  },
  {
    quote:
      "I use Lazur every day for 95% of what I do. It feels like having a second brain across my work apps.",
    highlight: "second brain",
    name: "Kai",
    use: "every day",
    role: "Engineer",
  },
];

export function TestimonialAvatar({
  testimonial,
  size = 40,
}: {
  testimonial: Testimonial;
  size?: number;
}) {
  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-full border border-[var(--border)] bg-[var(--background-deep)]"
      style={{ width: size, height: size }}
    >
      {testimonial.image ? (
        <Image
          src={testimonial.image}
          alt={testimonial.name}
          fill
          className="object-cover"
          sizes={`${size}px`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <User className="h-4 w-4 text-[var(--foreground-faint)]" strokeWidth={1.5} />
        </div>
      )}
    </div>
  );
}

function Company({ t }: { t: Testimonial }) {
  if (!t.company) return null;
  return (
    <>
      {" "}
      of{" "}
      <Link
        href={t.company.href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() =>
          track("outbound_link_clicked", {
            location: "testimonials",
            label: t.company!.label,
            url: t.company!.href,
          })
        }
        className="underline underline-offset-2 hover:opacity-70"
      >
        {t.company.label}
      </Link>
    </>
  );
}

/** The quote, with its highlight run over by a marker. */
function Quote({ t }: { t: Testimonial }) {
  const i = t.highlight ? t.quote.indexOf(t.highlight) : -1;
  if (i < 0) return <>&ldquo;{t.quote}&rdquo;</>;
  return (
    <>
      &ldquo;{t.quote.slice(0, i)}
      <mark className="box-decoration-clone rounded-[5px] bg-[#ffd6dc] px-1 text-inherit">{t.highlight}</mark>
      {t.quote.slice(i + t.highlight!.length)}&rdquo;
    </>
  );
}

const CARD = "relative overflow-hidden rounded-[22px] border-[1.5px] border-[#1c1917] bg-white text-[#1c1917] shadow-[0_3px_0_rgba(28,25,23,0.9)]";

function Person({ t, face = true }: { t: Testimonial; face?: boolean }) {
  return (
    <footer className="flex items-center gap-3">
      {!face ? null : t.image ? (
        <TestimonialAvatar testimonial={t} size={44} />
      ) : (
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[linear-gradient(160deg,#c5dae9,#fee1c8)] font-display text-[18px] font-semibold lowercase" aria-hidden>
          {t.name[0]}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold lowercase leading-tight">{t.name}</p>
        <p className="mt-0.5 text-[14px] lowercase leading-tight text-[var(--foreground-muted)]">
          {t.role}
          <Company t={t} />
        </p>
      </div>
      <span className="shrink-0 rounded-full bg-[#f3f1ec] px-3 py-1 text-[13px] font-medium lowercase">{t.use}</span>
    </footer>
  );
}

/** A person with a photo: the photo fills one side, the words the other. */
function PhotoCard({ t, className = "" }: { t: Testimonial; className?: string }) {
  return (
    <blockquote className={`${CARD} grid sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] ${className}`}>
      <div className="relative min-h-[260px] border-b-[1.5px] border-[#1c1917] sm:min-h-[360px] sm:border-b-0 sm:border-r-[1.5px]">
        <Image src={t.image!} alt={t.name} fill unoptimized placeholder="blur" className="object-cover object-[center_25%]" sizes="(min-width: 1024px) 300px, (min-width: 640px) 45vw, 92vw" />
      </div>
      <div className="flex flex-col justify-between gap-8 p-6 md:p-7">
        <p className="font-display text-[1.2rem] font-medium lowercase leading-[1.32] tracking-[-0.02em] md:text-[1.3rem]"><Quote t={t} /></p>
        <Person t={t} face={false} />
      </div>
    </blockquote>
  );
}

function WordsCard({ t, className = "" }: { t: Testimonial; className?: string }) {
  return (
    <blockquote className={`${CARD} flex flex-col justify-between gap-8 p-6 md:p-7 ${className}`}>
      <p className="font-display text-[1.2rem] font-medium lowercase leading-[1.32] tracking-[-0.02em] md:text-[1.3rem]"><Quote t={t} /></p>
      <Person t={t} />
    </blockquote>
  );
}

/**
 * Proof that people really use it: each person with their face (when we have it), what they do, what
 * they use Lazur for, and their own words with the telling bit marked. Photos get the wide cards on
 * the first row, words alone the second. Only real people go in TESTIMONIALS.
 */
export function TestimonialsSection() {
  const ref = useRef<HTMLElement>(null);
  useTrackInView(ref, "section_viewed", { section: "testimonials" });
  const photos = TESTIMONIALS.filter((t) => t.image);
  const words = TESTIMONIALS.filter((t) => !t.image);

  return (
    <section ref={ref} data-guide-section="love" className="relative py-20 md:py-28">
      {/* "Trust" links land here. */}
      <div id="love" className="absolute top-0" aria-hidden />
      <div className="landing-container">
        <div className="text-center">
          <h2 className="font-display text-[clamp(2.3rem,4.6vw,4rem)] font-medium lowercase leading-[1] tracking-[-0.04em] text-[var(--foreground)]">
            real people, <span className="whitespace-nowrap font-[family-name:var(--font-garamond)] text-[1.12em] font-normal italic tracking-[-0.02em]">real work</span>.
          </h2>
          <p className="mt-5 text-[17px] lowercase text-[var(--foreground-muted)]">what they use lazur for, in their own words.</p>
        </div>

        <div className="relative mx-auto mt-12 grid max-w-6xl gap-5 md:mt-16 lg:grid-cols-2">
          <Sticker name="heart" size={84} rotate={12} className="absolute -right-3 -top-10 z-10 md:-right-8" />
          {photos.map((t) => <PhotoCard key={t.name} t={t} />)}
          {words.map((t) => <WordsCard key={t.name} t={t} />)}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-3 text-center">
          <p className="text-[16px] lowercase text-[var(--foreground-muted)]">using lazur? tell us what it does for you, good or bad.</p>
          <a
            href="mailto:hello@lazur.app?subject=My%20Lazur%20review"
            onClick={() => track("cta_clicked", { location: "testimonials", label: "Send us yours", destination: "mailto" })}
            className="inline-flex min-h-[44px] items-center rounded-full border-[1.5px] border-[#1c1917] bg-white px-5 text-[15px] font-bold lowercase text-[#1c1917] shadow-[0_2px_0_rgba(28,25,23,0.9)] transition-transform hover:-translate-y-0.5"
          >
            send us yours
          </a>
        </div>
      </div>
    </section>
  );
}
