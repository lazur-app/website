import { ThreeJobs, YoureInCharge } from "@/components/buddy/BuddySections";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import { LandingPricingSection } from "@/components/landing/LandingPricingSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";

/**
 * After the hero (the flow, the apps it works in, the films): the three jobs (does, shows
 * how, types) and privacy, then proof and price. The dictation comparisons live on /compare.
 */
export function LandingPageSections() {
  return (
    <div className="relative isolate">
      {/* The hero's sky carries on down the page as a faint tint at both edges. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: "linear-gradient(to right, rgba(255,205,170,0.2), transparent 9%, transparent 91%, rgba(170,206,232,0.22))", maskImage: "linear-gradient(to bottom, transparent, #000 500px)", WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 500px)" }}
      />
      <ThreeJobs />
      <YoureInCharge />
      <TestimonialsSection />
      <LandingPricingSection />
      <FaqSection />
      <FinalCtaSection />
    </div>
  );
}
