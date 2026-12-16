"use client";

import { useEffect } from "react";
import { startMacDownload } from "@/lib/downloadStart";

/**
 * Makes every "Get Lazur" / "Download for Mac" button on the site do both things at once: the link
 * goes to /download as usual, and the download starts on the same click. Links in the footer and
 * inside running text only open the page. Opening in a new tab (⌘-click) only opens the page too.
 */
export function DownloadOnClick() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a");
      if (!link || (link.target && link.target !== "_self")) return;
      if (link.origin !== window.location.origin || link.pathname !== "/download") return;
      if (link.closest("footer") || getComputedStyle(link).display === "inline") return;
      startMacDownload();
    };
    // Capture: before the router moves on, so the download page already knows.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
