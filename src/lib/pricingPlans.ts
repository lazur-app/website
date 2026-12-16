export type PlanFeature = {
  text: string;
  included: boolean;
};

export type PricingRegion = "international" | "india";
export type BillingInterval = "monthly" | "annual";

type RegionalPricing = {
  currency: "USD" | "INR";
  monthly: number;
  annual: number;
  gstExclusive?: boolean;
};

export type PlanPriceDisplay = {
  price: string;
  period?: string;
  savingsLabel?: string;
  /** Total $/₹ saved vs paying monthly for 12 months, shown under the price */
  savingsNote?: string;
  alternateHint?: string;
};

export type WebsitePlan = {
  id: "free" | "pro" | "power";
  name: string;
  international: RegionalPricing | null;
  india: RegionalPricing | null;
  /** One or two lines shown under the plan title. */
  descriptionLines: string[];
  featured?: boolean;
  featuredBadge?: string;
  planType?: "pro" | "power";
  /** Shown under the price, e.g. trial callout */
  trialNote?: string;
  /** Primary button destination */
  cta: "download" | "checkout";
  buttonText: string;
  features: PlanFeature[];
};

export const INDIA_GST_RATE_LABEL = "18%";
export const INDIA_GST_SUFFIX = "+ GST";
export const INDIA_GST_NOTE =
  "India pricing is tax-exclusive. GST is added at checkout on top of listed INR amounts (Polar).";


export const WEBSITE_PLANS: WebsitePlan[] = [
  {
    id: "free",
    name: "Trial",
    international: { currency: "USD", monthly: 0, annual: 0 },
    india: { currency: "INR", monthly: 0, annual: 0 },
    descriptionLines: ["try Pro free for 7 days", "no credit card needed"],
    trialNote: "Starts when you first open Lazur on your Mac",
    cta: "download",
    buttonText: "Download for Mac",
    features: [
      { text: "Everything in Pro, for 7 days", included: true },
      { text: "Starts when you open the app", included: true },
      { text: "No credit card", included: true },
    ],
  },
  {
    id: "pro",
    name: "Pro",
    international: { currency: "USD", monthly: 12, annual: 120 },
    india: { currency: "INR", monthly: 599, annual: 5990 },
    descriptionLines: ["talk all day. no word limits.", "best for everyday use"],
    featured: true,
    featuredBadge: "Most popular",
    planType: "pro",
    cta: "download",
    buttonText: "Start free trial",
    features: [
      { text: "10× more AI use than the trial", included: true },
      { text: "Unlimited dictation", included: true },
      { text: "Works in the background, uses Chrome for you, writes reports", included: true },
    ],
  },
  {
    id: "power",
    name: "Power",
    international: { currency: "USD", monthly: 39, annual: 390 },
    india: { currency: "INR", monthly: 1999, annual: 19990 },
    descriptionLines: ["for all-day use.", "6× the AI use of Pro"],
    planType: "power",
    cta: "checkout",
    buttonText: "Get Power",
    features: [
      { text: "60× more AI use than the trial", included: true },
      { text: "Unlimited dictation", included: true },
      { text: "Everything in Pro", included: true },
    ],
  },
];

export function annualSavingsPercent(monthly: number, annual: number): number {
  if (monthly <= 0) return 0;
  const yearlyAtMonthly = monthly * 12;
  return Math.round((1 - annual / yearlyAtMonthly) * 100);
}

export function formatAmount(amount: number, currency: "USD" | "INR"): string {
  if (currency === "INR") {
    return `₹${amount.toLocaleString("en-IN")}`;
  }
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
}

/** "2 months free" when a year costs ten months (how our plans are priced). */
export function annualSavingsLabel(monthly: number, annual: number): string | null {
  if (monthly <= 0) return null;
  const freeMonths = Math.round(12 - annual / monthly);
  return freeMonths >= 1 && Math.abs(annual - monthly * (12 - freeMonths)) < 1 ? `${freeMonths} months free` : null;
}

function formatMonthlyAnnualNudge(
  monthly: number,
  annual: number,
  currency: "USD" | "INR",
): string {
  const free = annualSavingsLabel(monthly, annual);
  if (free) return `${free.charAt(0).toUpperCase()}${free.slice(1)} if billed annually`;
  const saved = monthly * 12 - annual;
  if (currency === "INR") {
    return `Save ₹${saved.toLocaleString("en-IN")} if billed annually`;
  }
  const dollars = Number.isInteger(saved) ? `$${saved}` : `$${saved.toFixed(2)}`;
  return `Save ${dollars} if billed annually`;
}

function regionalPricing(
  plan: WebsitePlan,
  region: PricingRegion,
): RegionalPricing | null {
  return region === "india" ? plan.india : plan.international;
}

function alternateRegion(region: PricingRegion): PricingRegion {
  return region === "india" ? "international" : "india";
}

export function planPrices(
  plan: WebsitePlan,
  region: PricingRegion,
  interval: BillingInterval,
  options?: { includeAlternate?: boolean },
): PlanPriceDisplay {
  const pricing = regionalPricing(plan, region);

  if (!pricing) {
    return {
      price: region === "india" ? "₹0" : "$0.00",
      period: "",
    };
  }

  if (pricing.monthly === 0) {
    return {
      price: pricing.currency === "INR" ? "₹0" : "$0",
      period: "for 7 days",
    };
  }

  const gst = pricing.gstExclusive ? ` ${INDIA_GST_SUFFIX}` : "";

  let display: PlanPriceDisplay;

  if (interval === "monthly") {
    display = {
      price: formatAmount(pricing.monthly, pricing.currency),
      period: `/ month${gst}`,
      savingsNote: formatMonthlyAnnualNudge(
        pricing.monthly,
        pricing.annual,
        pricing.currency,
      ),
    };
  } else {
    const savings = annualSavingsPercent(pricing.monthly, pricing.annual);
    display = {
      price: formatAmount(pricing.annual, pricing.currency),
      period: `/ year${gst}`,
      savingsLabel: annualSavingsLabel(pricing.monthly, pricing.annual) ?? `Save ${savings}%`,
    };
  }

  if (options?.includeAlternate) {
    const alt = planPrices(plan, alternateRegion(region), interval);
    const altLabel = alternateRegion(region) === "india" ? "India" : "International";
    display.alternateHint = `${altLabel}: ${alt.price}${alt.period ? ` ${alt.period}` : ""}${
      alt.savingsNote ? ` · ${alt.savingsNote}` : ""
    }`;
  }

  return display;
}

export function maxAnnualSavings(region: PricingRegion): number {
  return WEBSITE_PLANS.reduce((max, plan) => {
    const pricing = regionalPricing(plan, region);
    if (!pricing) return max;
    return Math.max(max, annualSavingsPercent(pricing.monthly, pricing.annual));
  }, 0);
}

export function regionCurrencyLabel(region: PricingRegion): string {
  return region === "india" ? "INR" : "USD";
}

export const PRICING_SNAPSHOT = WEBSITE_PLANS;

/** Length of a new Pro trial (backend: PRO_TRIAL_DAYS). */
export const TRIAL_DAYS = 7;
export const TRIAL_LABEL = "7-day Pro trial";
export const TRIAL_NOTE = "7 days · about 50 AI requests · 10,000 words · starts when you open the app";
export const PRO_FROM_LABEL = "From $12/mo";
export const PRO_FROM_LABEL_IN = "From ₹599/mo";
export const PRO_PRICE_NOTE = "Pro $12/mo · $120/yr";
export const PRO_PRICE_NOTE_IN = "Pro ₹599/mo · ₹5,990/yr";
export const POWER_FROM_LABEL = "From $39/mo";
export const POWER_FROM_LABEL_IN = "From ₹1,999/mo";
export const POWER_PRICE_NOTE = "Power $39/mo · 60× more AI use than the trial";
export const POWER_PRICE_NOTE_IN = "Power ₹1,999/mo · 60× more AI use than the trial";

export const FAIR_USE_FOOTNOTE =
  "* Marketed as unlimited with fair-usage limits enforced per plan.";

/* ---------------------------------------------------------------------------------------------
 * One source for every price and trial mention on the site.
 *
 * Change a price here (and on the Polar products, and backend app/billing/price_catalog.py) and
 * every page picks it up on the next deploy: pricing cards read WEBSITE_PLANS, and written content
 * (blog, SEO pages, llms.txt, llms-full.txt) uses {{tokens}} that fillPricing() replaces when the
 * file is loaded. Write {{pro_month}} instead of "$12" in content, never the number.
 * ------------------------------------------------------------------------------------------- */

function regional(id: "pro" | "power") {
  const plan = WEBSITE_PLANS.find((p) => p.id === id)!;
  return { usd: plan.international!, inr: plan.india! };
}

function usd(n: number): string {
  return Number.isInteger(n) ? `$${n.toLocaleString("en-US")}` : `$${n.toFixed(2)}`;
}

function inr(n: number): string {
  return `₹${n.toLocaleString("en-IN")}`;
}

const PRO = regional("pro");
const POWER = regional("power");

/** {{token}} → text. Keep values free of quotes and backslashes (they land inside JSON strings). */
export const PRICING_TOKENS: Record<string, string> = {
  trial_days: String(TRIAL_DAYS),
  trial: `${TRIAL_DAYS}-day`,
  pro_month: usd(PRO.usd.monthly),
  pro_year: usd(PRO.usd.annual),
  pro_year_per_month: usd(PRO.usd.annual / 12),
  power_month: usd(POWER.usd.monthly),
  power_year: usd(POWER.usd.annual),
  power_year_per_month: usd(POWER.usd.annual / 12),
  pro_month_inr: inr(PRO.inr.monthly),
  pro_year_inr: inr(PRO.inr.annual),
  power_month_inr: inr(POWER.inr.monthly),
  power_year_inr: inr(POWER.inr.annual),
  annual_deal: annualSavingsLabel(PRO.usd.monthly, PRO.usd.annual) ?? "a lower yearly price",
  india_prices: `In India, Pro is ${inr(PRO.inr.monthly)} a month or ${inr(PRO.inr.annual)} a year, and Power is ${inr(POWER.inr.monthly)} a month or ${inr(POWER.inr.annual)} a year.`,
};

/** Replace {{token}}s in content. Unknown tokens are left as they are, so a typo shows up. */
export function fillPricing(text: string): string {
  return text.replace(/\{\{\s*([a-z_]+)\s*\}\}/g, (whole, key: string) => PRICING_TOKENS[key] ?? whole);
}
