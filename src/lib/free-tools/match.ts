import { toolOrigin } from "./host";
import { freeToolBySubdomain } from "./registry";

/**
 * Picks the free tools that fit a page's topic, so blog posts and how-to pages on www link to the
 * right tool subdomains (they have the authority; the tools need the links).
 *
 * Every page shows `max` tools: the ones its topic matches first, then tools from FILL, picked by a
 * hash of the topic so different pages link to different tools. Without the fill most pages only
 * matched "dictation", and most tools got no links from www at all.
 */
const TOPICS: [string, RegExp][] = [
  ["mic-test", /\b(mic|mics|microphone|microphones|hear (myself|yourself))\b/i],
  ["webcam-test", /\b(webcam|camera)\b/i],
  ["speaker-test", /\b(speaker|speakers|headphones|audio output|sound not working)\b/i],
  ["keyboard-test", /\b(keyboard|keyboards|keys? (not working|stuck))\b/i],
  ["typing-speed-test", /\b(typing speed|words per minute|wpm|type faster|touch typing)\b/i],
  ["click-speed-test", /\b(click speed|cps|clicks per second)\b/i],
  ["mouse-test", /\b(mouse|mice|double[- ]click\w*|trackpad)\b/i],
  ["reaction-time-test", /\b(reaction time|reflex\w*)\b/i],
  ["decibel-meter", /\b(decibels?|db meter|noise level|background noise|noisy|too loud)\b/i],
  ["dead-pixel-test", /\b(dead pixels?|stuck pixels?|monitor|display)\b/i],
  ["screen-recorder", /\b(screen record\w*|record (your|my) screen|loom)\b/i],
  ["dictation", /\b(dictat\w*|talk to text|speak to type)\b/i],
  ["voice-typing", /\b(voice typing|voice type|type with your voice|hindi|tamil|telugu|marathi|spanish|french)\b/i],
  ["audio-to-text", /\b(transcri\w*|audio to text|speech to text|mp3|recordings?)\b/i],
  ["voice-note-to-text", /\b(voice notes?|voice memos?|whatsapp)\b/i],
  ["voice-recorder", /\b(voice recorder|record (audio|your voice|my voice))\b/i],
  ["audio-to-notes", /\b(lectures?|class notes|podcasts?|note[- ]taking)\b/i],
  ["meeting-minutes", /\b(meetings?|minutes|stand-?ups?|zoom|google meet|teams call)\b/i],
  ["youtube-transcript", /\byoutube (transcripts?|captions?)\b/i],
  ["youtube-summarizer", /\byoutube\b/i],
  ["teleprompter", /\b(teleprompter|read (a|your) script|record (a )?video)\b/i],
  ["words-to-minutes", /\b(speech|speeches|presentations?|talk length|toast)\b/i],
  ["pronunciation-checker", /\b(pronunci\w*|accents?|esl|english learners?)\b/i],
  ["dictation-practice", /\b(listening practice|ielts|toefl|learn english)\b/i],
  ["text-to-speech", /\b(text to speech|read aloud|tts|screen readers?)\b/i],
  ["read-pdf-aloud", /\b(read (a |the )?pdf|listen to (a |the )?pdf)\b/i],
  ["image-to-text", /\b(screenshots?|ocr|text from (an )?image)\b/i],
  ["handwriting-to-text", /\b(handwrit\w*|paper notes|notebooks?)\b/i],
  ["image-to-excel", /\b(receipts?|invoices?|tables? from)\b/i],
  ["pdf-to-text", /\bpdfs?\b/i],
  ["chat-with-pdf", /\b(ask (a|your) pdf|chat with (a|your) pdf|research papers?|contracts?)\b/i],
  ["image-to-prompt", /\b(midjourney|image generat\w*|dall-?e|stable diffusion)\b/i],
  ["color-picker", /\b(colou?rs?|hex codes?|palettes?|brand kit|designers?)\b/i],
  ["font-identifier", /\b(fonts?|typefaces?|typography)\b/i],
  ["image-translator", /\b(translat\w*|foreign language|menus? in)\b/i],
  ["describe-image", /\b(alt text|accessib\w*|describe (an |the )?(image|photo|picture))\b/i],
  ["prompt-generator", /\b(prompts?|chatgpt|claude|gemini)\b/i],
  ["excel-formula", /\b(excel|spreadsheets?|google sheets)\b/i],
  ["sql-generator", /\b(sql|database|queries)\b/i],
  ["regex-generator", /\b(regex|regular expressions?)\b/i],
  ["email-writer", /\b(write (an |the )?emails?|cold emails?|outreach|newsletter)\b/i],
  ["email-reply", /\b(email|e-mail|gmail|outlook|inbox)\b/i],
  ["linkedin-message", /\b(linkedin (message|dm|inmail)|networking|recruiters?)\b/i],
  ["text-reply", /\b(texts?|text messages?|imessage|slack|reply|replies|dms?)\b/i],
  ["email-signature", /\b(signatures?)\b/i],
  ["summarizer", /\b(summar\w+|tl;?dr)\b/i],
  ["grammar-checker", /\b(grammar|proofread\w*)\b/i],
  ["spell-checker", /\b(spell\w*|typos?|misspell\w*)\b/i],
  ["paraphrasing-tool", /\b(paraphras\w*|rewrit\w*|reword\w*)\b/i],
  ["paragraph-generator", /\b(paragraphs?|essays?|first drafts?|writer'?s block)\b/i],
  ["ai-humanizer", /\b(humaniz\w*|sound (more )?human)\b/i],
  ["ai-detector", /\b(ai detect\w*|ai-generated|turnitin|gptzero)\b/i],
  ["word-counter", /\b(word count|character count|word limit)\b/i],
  ["case-converter", /\b(uppercase|lowercase|title case|caps lock|sentence case)\b/i],
  ["text-compare", /\b(compare (two )?(texts?|documents?|versions?)|diff|track changes)\b/i],
  ["bio-generator", /\b(bio|about me|profile)\b/i],
  ["linkedin-headline", /\blinkedin (headline|profile)\b/i],
  ["linkedin-post", /\blinkedin\b/i],
  ["caption-generator", /\b(captions?|instagram|tiktok|social media)\b/i],
  ["cover-letter", /\b(cover letters?|job applications?|resumes?|cv)\b/i],
  ["resignation-letter", /\b(resign\w*|quit(ting)? (your|my) job|two weeks'? notice)\b/i],
];

/** Tools that suit almost any reader of the www pages (people who type a lot at work). */
const FILL = [
  "dictation", "typing-speed-test", "mic-test", "voice-typing", "meeting-minutes", "summarizer",
  "paraphrasing-tool", "grammar-checker", "text-reply", "email-writer", "email-reply", "audio-to-text",
  "word-counter", "spell-checker", "keyboard-test", "image-to-text", "text-to-speech", "pdf-to-text",
];

export type ToolLink = { href: string; name: string; tagline: string };

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function toolsForTopic(text: string, max = 3): ToolLink[] {
  if (!text) return [];
  const matched = TOPICS.map(([sub, re]) => ({ sub, hits: (text.match(new RegExp(re.source, "gi")) ?? []).length }))
    .filter((x) => x.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .map((x) => x.sub);
  const picks = [...new Set(matched)].filter((s) => freeToolBySubdomain(s)).slice(0, max);
  const pool = FILL.filter((s) => !picks.includes(s) && freeToolBySubdomain(s));
  for (let i = hash(text); picks.length < max && pool.length; i++) picks.push(pool.splice(i % pool.length, 1)[0]);
  return picks
    .map((sub) => freeToolBySubdomain(sub))
    .filter((t): t is NonNullable<typeof t> => !!t)
    .map((t) => ({ href: toolOrigin(t.subdomain), name: t.name, tagline: t.tagline }));
}
