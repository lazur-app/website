"use client";

import { useSyncExternalStore } from "react";
import { isMacDesktopVisitor } from "@/hooks/useIsMacVisitor";
import { isWindowsWaitlistVisitor } from "@/hooks/useIsWindowsVisitor";
import { MAC_DOWNLOAD_URL, triggerMacDownload } from "@/lib/download";

/**
 * "The download has started", shared between the button that started it (on any page) and the
 * download page, which then opens on its welcome instead of its button. Kept for this tab for half
 * an hour, so a refresh or the back button never starts a second download.
 */
const KEY = "lazur:download-started";
const FRESH_MS = 30 * 60 * 1000;

let startedAt: number | null = null;
const listeners = new Set<() => void>();

function read(): boolean {
  if (startedAt === null) {
    startedAt = 0;
    try {
      startedAt = Number(sessionStorage.getItem(KEY)) || 0;
    } catch {
      // storage blocked: remembered until the page is reloaded
    }
  }
  return Date.now() - startedAt < FRESH_MS;
}

export function markDownloadStarted() {
  startedAt = Date.now();
  try {
    sessionStorage.setItem(KEY, String(startedAt));
  } catch {
    // as above
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useDownloadStarted(): boolean {
  return useSyncExternalStore(subscribe, read, () => false);
}

/**
 * Starts the Mac download for someone on a Mac; the caller then goes to /download. Does nothing on
 * a phone, a PC, or while there is no installer: there the download page explains what to do.
 */
export function startMacDownload() {
  if (!MAC_DOWNLOAD_URL || !isMacDesktopVisitor() || isWindowsWaitlistVisitor()) return;
  markDownloadStarted();
  void triggerMacDownload();
}
