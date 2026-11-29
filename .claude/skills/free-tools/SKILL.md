---
name: free-tools
description: How Lazur's free tools (<tool>.lazur.app, 49 of them) are built, written, limited, tracked and shipped. Use whenever you add, change, fix, write pages for, price, test or deploy a free tool, or touch the founders' letter, the download email gate, the AI run limits, the Cloudflare Worker routing or the tool SEO pages.
---

# Lazur free tools

49 free tools, each on its own subdomain (`mic-test.lazur.app`, `summarizer.lazur.app`…), served by this
Next.js app. They exist to bring search traffic and turn visitors into Lazur users: every tool works
without sign-up, and at the moment it works, a note from the founders points to the Lazur app.

- 19 hand-built tools run entirely in the browser (mic, webcam, speaker, keyboard, click speed, dead
  pixel, screen recorder, dictation, voice typing, voice recorder, text to speech, pronunciation,
  dictation practice, teleprompter, words to minutes, word counter, color picker, email signature,
  read PDF aloud).
- 30 AI tools share one template (`AiTool`) and call Gemini on the server.

The original plan is `docs/free-tools-build-plan.md`; names, titles and pages are in `docs/free-tools-naming.md`.

## How a request reaches a tool

1. `*.lazur.app/*` hits the Cloudflare Worker `lazur-web-proxy` (`edge/`). Tool subdomains are listed in
   `edge/src/tool-subdomains.ts`; images./releases. are R2 passthroughs; unknown hosts go to www.
2. The Worker answers the limit endpoints itself (`/api/free-tools/status|signup|claim|score` and the
   run counter around `/run`) with KV, caches tool HTML for 10 minutes, and proxies the rest to Cloud Run
   (`lazur-website`) with `x-forwarded-host`.
3. `src/proxy.ts` rewrites a tool host to `/sub/<tool>` (static files pass through; `/sub` 404s on www).
4. `src/app/sub/[tool]/page.tsx` (home) and `[page]/page.tsx` (keyword pages) render `ToolFrame`, which
   wraps everything in `LazurLetterProvider` and `EmailGateProvider`. `widgets.tsx` maps subdomain → widget.

## Where things live

| What | File |
|---|---|
| Tool list (name, title, tagline, category, subdomain) | `src/lib/free-tools/data.generated.json` (from `docs/free-tools-naming.md` via `node scripts/free-tools-parse.mjs`) |
| Stickers, second sticker, permissions, related tools | `src/lib/free-tools/registry.ts` (`META`, `SECOND`) |
| FAQs | `src/lib/free-tools/faq.generated.json` (`node scripts/free-tools-faq.mjs`) |
| Page content (home + keyword pages) | `content/free-tools/pages/<tool>.json`, read by `src/lib/free-tools/content.ts` |
| Widget for each hand-built tool | `src/components/free-tools/<Name>.tsx`, mapped in `src/app/sub/[tool]/widgets.tsx` |
| AI tool form | `src/components/free-tools/ai-config.ts` |
| AI tool prompt | `src/lib/free-tools/prompts.ts` (`TOOL_PROMPTS`) |
| AI run endpoint | `src/app/api/free-tools/run/route.ts` |
| Gemini client + fallback chain | `src/lib/free-tools/gemini.ts` |
| Daily limits (shared by Worker and local dev) | `src/lib/free-tools/limiter.ts` |
| Founders' letter | `src/components/free-tools/Letter.tsx` |
| Download email gate | `src/components/free-tools/EmailGate.tsx` |
| Score sharing + weekly stats | `ScoreBox.tsx`, `src/lib/free-tools/stats.ts`, `score-image/route.tsx` |
| Embeds | `embed.tsx`, `src/lib/free-tools/embeddable.ts`, `src/app/sub/[tool]/embed/page.tsx` |
| Analytics | `ToolAnalytics.tsx` + `track()` from `@/lib/productAnalytics` (PostHog) |
| Blog/how-to links to tools | `src/lib/free-tools/match.ts` (`toolsForTopic`) |
| Sitemaps, llms.txt | `src/app/sub/[tool]/sitemap.xml`, `src/app/sitemap.ts`, `src/app/llms.txt/route.ts` |

## Adding a tool

1. **Name it after the search.** Add it to `docs/free-tools-naming.md` (phrase people type = name =
   subdomain with hyphens; title = phrase first, then "Free / Online / No Sign-up", then `| Lazur`).
   Run `node scripts/free-tools-parse.mjs` to regenerate `data.generated.json` and `edge/src/tool-subdomains.ts`.
2. **Registry:** add `META[sub]` (sticker + permissions) and `SECOND[sub]` (a different sticker) in `registry.ts`.
3. **Build it:**
   - Browser tool: a widget in `src/components/free-tools/`, using `Panel`, `Btn`, `CopyBtn`, `Field`,
     `inputClass`, `Stat`, `Notice` from `ui.tsx`. Map it in `widgets.tsx`.
   - AI tool: a form in `ai-config.ts` and a prompt in `prompts.ts` (see "AI tools" below). No new component.
4. **Wire the letter** (required, see below) and **gate every download** (required).
5. **Content:** keywords, capabilities, page JSON, photos, FAQ (see "Pages and SEO").
6. **Embeddable?** If it works in an iframe, add it to `EMBEDDABLE`.
7. Test locally, then PR, merge, deploy website, then deploy the Worker (the new subdomain only routes
   after the Worker knows it).

## The founders' letter (must fire on every tool)

The letter is the whole point of the tools. It is a card from Veer, Vaidik and Ayush, with a status pill
at the top saying what just happened, then a short note, then "download lazur" (Mac) or the Windows
waitlist (Windows visitors). It must fit one phone screen. Card style, not a "letter" look.

- **Copies** open it every time: `CopyBtn` does it; custom copy code calls `useLazurNudge()(ok, text)`.
  If you copy with `document.execCommand("copy")`, set `copyGuard.on = true` around it.
- **Copying by hand** (select + ctrl/cmd+C, right-click, long press on a phone) opens it automatically.
- **Downloads** open it every time: `useLazurMoment()({ label: "your recording is downloading", every: true, delay: 500 })`.
- **Tools with nothing to copy** must open it once per visit at the moment they work:
  `useMomentWhen(condition, label, afterMs)`. Put the hook before any early `return`. Use the visitor's
  own result in the label when there is one ("8.0 clicks a second", "84% pronunciation score").
  Never fire it while they are mid-task in full screen; fire after.
- AI tools: a copy opens it; if they only read the result, it opens once after 9 s.
- The letter gives focus back to where the visitor was when it closes (the keyboard test depends on this).

Every new tool needs at least one of these. Check: which moment proves this tool just worked?

## Download email gate (every download)

Wrap every download in `useEmailGate()`:

```tsx
const gate = useEmailGate();
gate("recording", () => { downloadBlob(blob, name); moment({ label: "your recording is downloading", every: true, delay: 500 }); });
```

First download on a device asks for an email (same signup as the AI tools, so it also unlocks 3 more AI
runs); later downloads go straight through (localStorage per subdomain, and the shared `lz_dev` cookie
via `/api/free-tools/status` across tools). Media players must use `controlsList="nodownload"` and block
the context menu, so the browser's own download can't skip the gate.

## AI tools

- Model: Gemini 3.1 Flash-Lite first, then 3.5 Flash-Lite, then 3.5 Flash (`gemini.ts`), on Vertex with
  `GEMINI_VERTEX_API_KEY` (Secret Manager `website-GEMINI_VERTEX_API_KEY`). A busy pool falls through to the next.
- `thinkingLevel` is `minimal` by default (about 1 s); use `think: "low"` only for tools that reason
  (SQL, regex, Excel, chat with PDF, AI detector).
- Prompts end with `PLAIN` (no markdown). `format: "notes"` puts an explanation after `---NOTES---`
  (shown, not copied); `format: "options"` splits answers with `---OPTION---`, each with its own Copy.
- Limits on input: 60,000 characters of text, 15 MB per file. Files go inline to Gemini and are never stored.
- Transcript-style tools are in `LONG_OUTPUT` (32k output tokens, 200 s). YouTube uses
  `MEDIA_RESOLUTION_LOW` (speech matters, frames don't).
- Rough cost per 1,000 uses (Flash-Lite, Nov 2026): text/image tools $1-3; PDF to text ~$9; audio ~$6-11;
  YouTube ~$16-20 for a 10-minute video. Browser tools cost us nothing per use.

## Limits (AI tools only)

`limiter.ts`, enforced by the Worker with KV namespace `lazur-free-tools`:

- 3 runs a day per device (cookie `lz_dev`, Domain `.lazur.app`), shared across all AI tools.
- Leaving an email: +3 that day, 6 a day after that.
- Then the pass card: download Lazur, sign in with that email, send feedback from the Mac app, press
  "I've sent feedback, unlock it". The Worker asks the backend
  `GET /internal/free-tools/feedback-status` (header `x-internal-key`, Worker secret
  `FREE_TOOLS_INTERNAL_KEY`, called on the API's run.app address, never api.lazur.app). Pass = 20 days at
  50 a day. **The 50 is only stated in the Terms** (lazur.app/terms#free-tools), never in the UI.
- Per-IP ceiling is 5x the device limit. Failed runs are refunded.
- Windows visitors get the waitlist instead of the pass (no Windows app yet).

**Cloudflare plan:** on the free Workers plan, KV allows 1,000 writes a day; each AI run writes 2 keys.
Past ~400 runs a day the counters fail. Workers Paid ($5/month) removes this; that's the owners' call.

## Pages and SEO

Every tool has a home page plus keyword pages (`/<slug>`), all from `content/free-tools/pages/<tool>.json`.

1. Keywords: `node scripts/free-tools-keywords.mjs [tool]` (Serper; key is in the servicerobotco
   folder) → `content/free-tools/keywords.json`, then `node scripts/free-tools-curate.mjs` to drop pages
   the tool can't serve or that another tool owns.
2. What the tool may claim: `content/free-tools/capabilities.json` (`node --experimental-strip-types scripts/free-tools-capabilities.mts`).
3. Write the pages by the brief in `content/free-tools/WRITING.md`: the **claim** (60-240 chars) sits right
   under the H1 and answers the search; 3-6 sections; 3-5 real FAQs; only true claims; Lazur at most once,
   at the end; plain English; no banned words. Haiku subagents with web search wrote the first 195 pages.
4. `node scripts/free-tools-validate.mjs [tool]` must pass with 0 errors.
5. Photos: `node scripts/free-tools-images.mjs [tool]` (Pexels, 200 requests an hour, resumes; credit is shown).
6. Pages get BreadcrumbList + FAQPage schema, go in the tool's sitemap, and `?score=` links get an OG score image.

## Look and feel

Same feel as the lazur.app landing page: navbar, footer, warm off-white, 1.5px dark borders with a hard
`0 3px 0 #1c1917` shadow on cards, rounded corners, two custom stickers per page (one each side, different
per tool). **No emojis, no arrows** (use stickers and lucide icons). Don't change fonts or how they load.
Site text is lowercased by CSS; wrap anything that must keep case in `.keep-case`. Buttons on phones are at
least 40-44px tall and nothing may overflow at 375px.

## Testing locally

- `preview_start` "website" (`npm run dev`, port 3000), then open `http://<tool>.localhost:3000/`.
- `.env.local` needs `FREE_TOOLS_LOCAL_LIMIT=1` and `FREE_TOOLS_FAKE_FEEDBACK=1` to run the limits in memory.
- A hidden browser pane pauses `requestAnimationFrame` (click test timers stall): show the pane.
- Synthetic key events and `execCommand("copy")` from scripts don't behave like real ones; use real key
  presses, or dispatch a `ClipboardEvent("copy")` to test hand copies.
- Mic, camera and speakers can't be exercised headless; test their logic and say so.
- Check at 375px: no horizontal overflow, buttons ≥ 40px, the letter and gate fit one screen.
- `npx tsc --noEmit -p .` and `npx eslint src/components/free-tools src/app/sub src/app/api/free-tools`.

## Shipping

1. Branch, PR to `main` (no direct pushes). The Vercel check always fails (account blocked); ignore it.
2. Merge, then deploy the website from a clean worktree:
   `git worktree add --detach ../website.deploy main`, then in it
   `gcloud builds submit --config cloudbuild.yaml --region=us-central1 --project lazur-project --account veeradyani2@gmail.com`
   (about 6 minutes). Remove the worktree after.
3. If `edge/` changed (new subdomain, Worker logic): `npx cf deploy` inside `edge/` with
   `CLOUDFLARE_API_TOKEN` from `edge/.env`. Afterwards check www, admin, api and one tool host, and that the
   Worker secret `FREE_TOOLS_INTERNAL_KEY` still exists.
4. Verify live: the tool returns 200, and a page chunk contains the new code. Tool pages are cached at the
   edge for 10 minutes.

## Rules learned the hard way

- Write files as UTF-8 (cp1252 writes broke pages); split on `/\r?\n/` (Windows CRLF).
- Server code can't import from a `"use client"` file (that's why `EMBEDDABLE` lives in `embeddable.ts`).
- Regex escapes get eaten by shell heredocs; edit those lines with the Edit tool.
- The Worker can't fetch its own routes (api.lazur.app); use the Cloud Run address.
- Nothing the visitor records or uploads is stored by us; keep it that way.
- Secrets stay in `.env.local`, `edge/.env` and Secret Manager. Never print them.
