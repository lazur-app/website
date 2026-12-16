import { track } from "@/lib/productAnalytics";
import { detectMacChip, type MacChip } from "@/lib/platform";

export const MAC_DOWNLOAD_URL =
  process.env.NEXT_PUBLIC_MAC_DOWNLOAD_URL?.trim() ?? "";

export const MAC_DOWNLOAD_URL_INTEL =
  process.env.NEXT_PUBLIC_MAC_DOWNLOAD_URL_INTEL?.trim() ?? "";

export const WINDOWS_DOWNLOAD_URL =
  process.env.NEXT_PUBLIC_WINDOWS_DOWNLOAD_URL?.trim() ?? "";

function filenameFromDownloadUrl(url: string): string | null {
  if (!url) return null;

  try {
    const segment = new URL(url).pathname.split("/").filter(Boolean).pop();
    return segment ? decodeURIComponent(segment) : null;
  } catch {
    const segment = url.split("/").filter(Boolean).pop()?.split("?")[0];
    return segment ? decodeURIComponent(segment) : null;
  }
}

/** Kept for release tooling. UI never shows these. */
export const MAC_DOWNLOAD_FILENAME =
  process.env.NEXT_PUBLIC_MAC_DOWNLOAD_FILENAME?.trim() ||
  filenameFromDownloadUrl(MAC_DOWNLOAD_URL) ||
  "Lazur.dmg";

export const MAC_DOWNLOAD_FILENAME_INTEL =
  process.env.NEXT_PUBLIC_MAC_DOWNLOAD_FILENAME_INTEL?.trim() ||
  filenameFromDownloadUrl(MAC_DOWNLOAD_URL_INTEL) ||
  "Lazur.dmg";

const SAVE_AS = "Lazur.dmg";
const SAVE_AS_WINDOWS = "Lazur.exe";

export function hasIntelMacBuild() {
  return Boolean(MAC_DOWNLOAD_URL_INTEL);
}

export function hasWindowsBuild() {
  return Boolean(WINDOWS_DOWNLOAD_URL);
}

export async function resolveMacDownloadUrl(
  chip?: MacChip,
): Promise<string> {
  const resolved = chip ?? (await detectMacChip());
  if (resolved === "intel" && MAC_DOWNLOAD_URL_INTEL) {
    return MAC_DOWNLOAD_URL_INTEL;
  }
  return MAC_DOWNLOAD_URL;
}

export function triggerFileDownload(url: string, saveAs: string) {
  if (!url) return false;

  // In a hidden frame, not by following a link: the visitor is on their way to the download page at
  // the same moment, and a bad link must never replace the page they are on with an error.
  const frame = document.createElement("iframe");
  frame.hidden = true;
  frame.title = "Download";
  frame.src = url;
  document.body.appendChild(frame);
  window.setTimeout(() => frame.remove(), 60_000);
  pingDownload(saveAs.endsWith(".exe") ? "windows" : url === MAC_DOWNLOAD_URL_INTEL ? "mac-intel" : "mac");
  return true;
}

/** Tells the team (Slack #lazur-signups) a download started. Fire and forget. */
function pingDownload(platform: string) {
  try {
    const api = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
    if (!api) return;
    void fetch(`${api}/exclusive-access/download`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ platform, location: window.location.pathname.slice(0, 64) || "/" }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // never block a download
  }
}

export async function triggerMacDownload(
  urlOrChip?: string | MacChip,
) {
  track("download_clicked", { platform: "mac", chip: typeof urlOrChip === "string" && !urlOrChip.startsWith("http") ? urlOrChip : "auto" });
  let url = MAC_DOWNLOAD_URL;
  if (typeof urlOrChip === "string" && urlOrChip.startsWith("http")) {
    url = urlOrChip;
  } else if (urlOrChip === "intel" || urlOrChip === "apple-silicon") {
    url = await resolveMacDownloadUrl(urlOrChip);
  } else {
    url = await resolveMacDownloadUrl();
  }
  return triggerFileDownload(url, SAVE_AS);
}

export function triggerWindowsDownload() {
  return triggerFileDownload(WINDOWS_DOWNLOAD_URL, SAVE_AS_WINDOWS);
}
