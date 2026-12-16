// @ts-check
/**
 * What Lazur is and can do, as of the date below. Every prompt gets LAZUR_FACTS_PROMPT, and the
 * "Faster with Lazur" blocks are limited to the capabilities listed here (the schema only accepts
 * these ids). Update this file when the product changes; pages refresh against it weekly.
 * Source of truth: content/llms/full.md, src/lib/pricingPlans.ts, the changelog.
 */

export const LAZUR_FACTS_UPDATED = "2026-12-16";

export const LAZUR = {
  name: "Lazur",
  oneLiner: "An AI friend for Mac that lives at the notch and by your cursor.",
  pitch:
    "Hold a key and talk. Lazur sees your screen, points at things, answers out loud and helps you get the work done in any app.",
  platform: "macOS (Apple silicon and Intel). Windows is planned, not available.",
  askShortcut: "⌥ ⌘ (hold Option + Command)",
  dictateShortcut: "fn (hold)",
  trial: "7-day Pro trial, no credit card. Starts when you first open the app.",
  plans: [
    { name: "Pro", monthly: 12, annualPerMonth: 10, annual: 120, note: "AI use shown as % used, unlimited dictation (fair use)" },
    { name: "Power", monthly: 39, annualPerMonth: 32.5, annual: 390, note: "6× the AI use of Pro, unlimited dictation (fair use)" },
  ],
  privacy:
    "Listens and looks at the screen only while you hold the shortcut. Audio and the screenshot are sent to AI providers to answer and are not stored. Content is never used to train AI models.",
  downloadPath: "/download",
  pricingPath: "/pricing",
};

/**
 * The only things a "Faster with Lazur" block may show Lazur doing. `does` is how pages phrase it.
 * Keep these honest: in a guide the user clicks; Lazur itself clicks and types only in its own Chrome tabs
 * (background jobs), or on one named control or menu item when asked.
 */
export const LAZUR_CAPABILITIES = {
  explain: {
    label: "Explains what's on screen",
    does: "Lazur looks at your screen and answers out loud.",
  },
  point: {
    label: "Points at it",
    does: "Lazur draws a circle and a label around the button or menu you need.",
  },
  guide: {
    label: "Walks you through it",
    does: "Lazur guides you one click at a time and waits for each click.",
  },
  dictate: {
    label: "Types what you say",
    does: "Hold fn and talk. Clean, formatted text appears at your cursor.",
  },
  draft: {
    label: "Drafts it",
    does: "Lazur reads what's on screen and writes the draft at your cursor for you to check.",
  },
  research: {
    label: "Researches in the background",
    does: "Lazur runs the research in its own Chrome tabs and comes back with a summary and a report.",
  },
  everyday: {
    label: "Handles the small stuff",
    does: "Timers, reminders, calendar events, notes, music, opening apps and links, Shortcuts.",
  },
};

export const LAZUR_CAPABILITY_IDS = /** @type {(keyof typeof LAZUR_CAPABILITIES)[]} */ (
  Object.keys(LAZUR_CAPABILITIES)
);

export const LAZUR_FACTS_PROMPT = `ABOUT LAZUR (the product this site sells; facts as of ${LAZUR_FACTS_UPDATED}, do not add to them):
- ${LAZUR.oneLiner} ${LAZUR.pitch}
- Hold ${LAZUR.askShortcut} to ask about anything on screen; Lazur answers out loud.
- Ask where something is and Lazur draws a circle and a label around it on your screen.
- Ask how to do something and Lazur guides you one click at a time, waiting for each click.
- Everyday actions by voice: timers, Apple Reminders, Calendar events, notes, music and volume, opening apps and links, web search, Shortcuts.
- Background jobs: Lazur works in its own Chrome tabs (Google Chrome with the Lazur for Chrome extension). It reads, clicks and types on web pages, fills in web forms and stops before Submit, and comes back with a summary and a report. It can also find, create and move files in Desktop, Documents and Downloads.
- It asks before anything final: sending, submitting or deleting.
- It can choose a menu item, click one control you name, and type at your cursor when you ask.
- Whiteboard: it draws a diagram by hand while it explains.
- Connected apps, after you connect them: Gmail, Google Calendar, Slack, Notion, GitHub, Spotify, YouTube.
- Hold ${LAZUR.dictateShortcut} to dictate clean, formatted text at the cursor in any app. Snippets, a personal dictionary and clipboard slots. Removes filler words and applies spoken corrections. Languages: English, Spanish, French, German, Portuguese and Hinglish. Dictation is included, it is not the headline.
- Memory of what you asked and did, kept on the Mac.
- Platform: ${LAZUR.platform}
- Pricing: ${LAZUR.trial} Pro $12/month or ₹599 in India ($120/year, 2 months free). Power $39/month or ₹1,999 in India ($390/year). Power has 6× the AI use of Pro. AI usage shows as a percentage that resets each month. Dictation is unlimited on both (fair use). Never give a number of AI actions or requests.
- Privacy: ${LAZUR.privacy}
- In a guide the user does the clicking. Outside Chrome, Lazur does not work through multi-step tasks in desktop apps by itself. It needs the internet. It does not transcribe recordings or meetings. It is not a plugin or add-in for any app. No partnerships with any app maker.
- In "Faster with Lazur" blocks pick one capability id: ${LAZUR_CAPABILITY_IDS.join(", ")}.`;
