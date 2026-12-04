# Free tools: what's working and what's next

Written 2026-12-04, one week after the 49 tools went live (2026-11-28).

## What the data says

**Search Console** (`sc-domain:lazur.app`, Nov 27 – Dec 4):

- 37 of 49 tool home pages are indexed. The other 12 (all of Speaking and all of Profile and career)
  were "unknown to Google": they were added after Google last read the sitemap (Nov 28, 13:01, 1,729
  URLs; it now has 1,973). Fix: resubmit `https://www.lazur.app/sitemap.xml` and request indexing for
  those 12 home pages in Search Console.
- Tool pages: about 1,700 impressions, 5 clicks. Most rank on pages 5-9, normal for week-old subdomains.
- Clusters with impressions: **color picker** (610, dozens of "color / hex code from image" searches),
  **meeting minutes** (210, the only tool with clicks), **text reply** (131), **mic test** (119, "hear
  myself" at ~15), click speed, email signature, PDF to text, **AI detector** ("ai essay checker").
  "chatgpt email reply free" ranks 7th, the best position so far.

**PostHog** (124 tool views, mostly the team): the only real repeat use is the **paraphrasing tool**
(search visitors ran it, copied, and one hit the daily limit). Device tests (keyboard, click speed)
get people to actually use them. The founders' note was shown ~40 times and clicked 0 times, and no one
left an email. That is the biggest leak in the funnel and worth its own look.

**Cloudflare**: ~10-110 HTML requests a week per tool host, mostly crawlers.

## Why the tools weren't seen

www has the authority (~25k impressions a week), but its articles picked tools by matching the title
against 24 patterns, so almost all of them linked only to dictation. Color picker, text reply, click
speed and most others got no links from www.

Fixed in this change:
- `src/lib/free-tools/match.ts` covers every tool, and every article shows 3 tools: its matches first,
  then a rotating pick from 18 broadly useful tools (by a hash of the page), so links spread across tools.
- The footer has a "Free tools" column with 7 direct tool links on every page.
- `lazur.app/tools/typing-speed-test` redirects to `typing-speed-test.lazur.app` (one copy for Google).

## New tools (batch 1, tools 50-61)

DataForSEO (balance −$0.05) and both Serper keys are out of credit, so these were picked from Search
Console clusters plus Google's public autocomplete (how many variations people type). Candidates that
already exist as a page on another tool were dropped so they don't compete: character counter
(`word-counter/character-counter`) and color palette (`color-picker/palette-from-image`).

| Tool | Kind | Why |
|---|---|---|
| typing-speed-test | browser | device-test cluster; ties straight to Lazur (you speak ~3x faster) |
| mouse-test | browser | device tests get used; 43 autocomplete variants |
| decibel-meter | browser | mic cluster; 37 variants |
| reaction-time-test | browser | device tests; score sharing |
| case-converter | browser | text utility, word-counter style |
| text-compare | browser | text utility; 38 variants |
| font-identifier | AI | image cluster (color picker leads impressions); 41 variants |
| image-translator | AI | image cluster; 38 variants |
| describe-image | AI | image cluster; also alt text |
| email-writer | AI | email reply ranks best of all tools; 37 variants |
| spell-checker | AI | writing tools get the only repeat use |
| paragraph-generator | AI | writing; 40 variants |

## Next

- Top up DataForSEO (search volume costs cents per 1,000 keywords) or Serper, then run
  `scripts/free-tools-keywords.mjs` for the new tools to plan their keyword pages.
- More tools in the clusters above (batch 2).
- `/how-to/app/*` pages don't show the "Free tools for this" box; add it.
- Look at why the founders' note gets no clicks.
