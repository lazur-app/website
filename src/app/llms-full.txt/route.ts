import fs from "fs";
import path from "path";
import { fillPricing } from "@/lib/pricingPlans";

/**
 * /llms-full.txt: the long product description for LLMs (content/llms/full.md). Prices and the
 * trial length come from {{tokens}} filled from src/lib/pricingPlans.ts, so they never go stale.
 */
export const dynamic = "force-static";

export function GET() {
  const body = fillPricing(fs.readFileSync(path.join(process.cwd(), "content/llms/full.md"), "utf8"));
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
