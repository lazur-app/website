import type { Metadata } from "next";
import { PRICING_TOKENS } from "@/lib/pricingPlans";
import { SITE_URL, shareImages } from "@/lib/seo/constants";

// The pricing page itself is a client component, so its link preview lives here.
export const metadata: Metadata = {
  openGraph: {
    title: `Lazur pricing: ${PRICING_TOKENS.trial_days} days free, then ${PRICING_TOKENS.pro_month} a month`,
    description: "Three simple plans. Every plan starts with a free 7-day Pro trial, no credit card. Cancel anytime.",
    type: "website",
    url: `${SITE_URL}/pricing`,
    images: shareImages("pricing").openGraph,
  },
  twitter: {
    card: "summary_large_image",
    title: `Lazur pricing: ${PRICING_TOKENS.trial_days} days free, then ${PRICING_TOKENS.pro_month} a month`,
    description: "Three simple plans. Every plan starts with a free 7-day Pro trial, no credit card.",
    images: shareImages("pricing").twitter,
  },
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
