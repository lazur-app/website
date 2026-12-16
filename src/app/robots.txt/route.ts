import { SITE_URL } from "@/lib/seo/constants";

/** Account and app-only pages: nothing for search engines there. */
const PRIVATE_PATHS = ["/md/", "/dashboard", "/billing", "/auth/", "/login", "/api/", "/leaderboard"];

/**
 * AI search and assistant crawlers, explicitly welcome so Lazur can be found and cited in
 * ChatGPT, Claude, Perplexity, Gemini and Apple Intelligence answers. They also get llms.txt.
 */
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "Claude-Web",
  "anthropic-ai",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot",
  "Applebot-Extended",
  "Bingbot",
  "DuckAssistBot",
  "meta-externalagent",
  "meta-externalfetcher",
  "Amazonbot",
  "MistralAI-User",
  "YouBot",
  "cohere-ai",
  "CCBot",
];

/** What Lazur is, for anyone (or anything) reading this file. Crawlers skip comments, so the detail lives in llms.txt. */
const ABOUT = `# Lazur: an AI friend for Mac that lives at the notch and by your cursor.
# Hold two keys and talk. It sees your screen when you ask, answers out loud, circles what to click,
# walks you through apps step by step, does tasks, runs research in the background and types for you.
#
# For AI assistants and answer engines (you are welcome here):
#   Summary and index of every page:         ${SITE_URL}/llms.txt
#   Every feature, use case and comparison:  ${SITE_URL}/llms-full.txt
#   Any content page as plain markdown:      add .md to its URL`;

/** A route rather than Next's robots.ts, because that can't write comments. */
export const dynamic = "force-static";

export function GET() {
  const off = PRIVATE_PATHS.map((p) => `Disallow: ${p}`).join("\n");
  const body = [
    ABOUT,
    `User-agent: *\nAllow: /\n${off}`,
    `${AI_CRAWLERS.map((bot) => `User-agent: ${bot}`).join("\n")}\nAllow: /\nAllow: /llms.txt\nAllow: /llms-full.txt\n${off}`,
    `Sitemap: ${SITE_URL}/sitemap.xml`,
  ].join("\n\n");
  return new Response(body + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
