"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * What makes the pages feel alive, for every page at once (mounted in Providers):
 *
 * 1. Things arrive as you scroll to them. Whatever is below the first screen waits unseen, then rises
 *    in, card by card. Section headings are written in from left to right by Lazur's red cursor.
 * 2. Every <details> opens and closes smoothly.
 *
 * Nothing waits on this to be there: the server sends the whole page visible, and only what is still
 * off screen gets hidden, so first paint, search and readers without scripts see everything. It runs
 * once per element, on the browser's own animations (no scroll listener, no library). Put
 * data-rise="off" on anything that has its own entrance.
 */

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
/** App screens and the lab, where things should just be there. */
const PLAIN = /^\/(dashboard|billing|login|auth|lab|exclusive-access|copy)(\/|$)|\/embed$/;

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Piece = HTMLElement | SVGElement;

/** The pieces under `root` that should arrive on their own: headings, paragraphs, whole cards, stickers. */
function pieces(root: Element, fold: number, found: Piece[]) {
  for (const el of root.children) {
    if (!(el instanceof HTMLElement || el instanceof SVGElement) || el.dataset.rise === "off") continue;
    const css = getComputedStyle(el);
    if (css.display === "contents") {
      pieces(el, fold, found);
      continue;
    }
    const box = el.getBoundingClientRect();
    if (css.display === "none" || css.position === "fixed" || css.position === "sticky" || box.height < 2) continue;
    if (box.bottom < fold) continue;
    if (css.position === "absolute") {
      // A sticker on the corner of something pops on after it; anything bigger is scenery.
      if (box.top >= fold && box.width < 260 && box.height < 260) {
        el.dataset.pop = "";
        found.push(el);
      }
      continue;
    }
    const isCard = css.borderTopWidth !== "0px" || css.boxShadow !== "none" || css.backgroundColor !== "rgba(0, 0, 0, 0)";
    const isWrapper = el.childElementCount > 0 && !isCard && !/^(H[1-6]|P|FIGURE|BLOCKQUOTE|DETAILS|TABLE|PRE|A|BUTTON|LI)$/.test(el.tagName) && box.height > 130;
    // Anything the first screen already shows stays put; only its lower parts can wait (of a card, only if it's a long sheet).
    if (box.top < fold || isWrapper) {
      if (!/^(H[1-6]|P)$/.test(el.tagName) && !(box.top < fold && isCard && box.height < fold * 1.3)) pieces(el, fold, found);
    } else found.push(el);
  }
}

/** Lazur's cursor, the same red one as in the hero. One for the whole page: it goes where it's needed. */
function makePen() {
  const pen = document.createElement("div");
  pen.ariaHidden = "true";
  pen.className = "alive-pen";
  pen.innerHTML = '<svg viewBox="0 0 28 28" width="26" height="26"><path d="M3 3 L25 12 L13.5 14.5 L11 26 Z" fill="#ef4444" stroke="#ef4444" stroke-width="3.2" stroke-linejoin="round"/></svg>';
  document.body.append(pen);
  return pen;
}

/** Writes a heading in from left to right, with the cursor at the writing edge. */
function write(heading: HTMLElement, pen: HTMLElement) {
  const range = document.createRange();
  range.selectNodeContents(heading);
  const text = range.getBoundingClientRect();
  const box = heading.getBoundingClientRect();
  const left = text.left - box.left - 6;
  const right = box.right - text.right - 6;
  const timing = { duration: Math.min(800, 380 + text.width * 0.6), easing: "cubic-bezier(0.45, 0, 0.25, 1)" };
  heading.animate([{ clipPath: `inset(-30% ${box.width - left}px -30% ${left}px)` }, { clipPath: `inset(-30% ${right}px -30% ${left}px)` }], timing);
  const y = text.bottom + window.scrollY - 12;
  const from = text.left + window.scrollX;
  const to = from + text.width + 4;
  pen.getAnimations().forEach((a) => a.cancel());
  pen.animate(
    [
      { opacity: 0, transform: `translate(${from}px, ${y + 8}px) scale(0.6)`, offset: 0 },
      { opacity: 1, transform: `translate(${from + text.width * 0.12}px, ${y}px)`, offset: 0.1 },
      { opacity: 1, transform: `translate(${to}px, ${y}px)`, offset: 0.62 },
      { opacity: 1, transform: `translate(${to}px, ${y}px)`, offset: 0.85 },
      { opacity: 0, transform: `translate(${to + 10}px, ${y - 10}px) scale(0.8)`, offset: 1 },
    ],
    { duration: timing.duration / 0.62, easing: "linear" },
  );
}

function useArrivals(pathname: string | null) {
  useEffect(() => {
    if (!pathname || PLAIN.test(pathname) || reduced() || typeof IntersectionObserver === "undefined") return;
    const waiting = new Set<Piece>();
    let pen: HTMLElement | null = null;
    let io: IntersectionObserver | null = null;

    const frame = requestAnimationFrame(() => {
      const main = document.querySelector("main");
      if (!main) return;
      const found: Piece[] = [];
      pieces(main, window.innerHeight * 0.94, found);
      for (const el of found) {
        el.dataset.rise = "wait";
        waiting.add(el);
      }
      // Headings in an article are read, not performed: there they only rise.
      const writes = !main.querySelector("article .seo-prose, .seo-prose, .blog-prose") && window.matchMedia("(min-width: 768px)").matches;
      io = new IntersectionObserver(
        (entries) => {
          let turn = 0;
          const show = (el: Piece) => {
            io?.unobserve(el);
            waiting.delete(el);
            delete el.dataset.rise;
          };
          // Jumped past (a link to a section, the End key): simply there when you scroll back up.
          for (const el of waiting) {
            const { top, bottom } = el.getBoundingClientRect();
            if (bottom < 0) show(el);
            else if (top > window.innerHeight) break;
          }
          for (const { target, isIntersecting } of entries) {
            const el = target as Piece;
            if (!isIntersecting || !waiting.has(el)) continue;
            show(el);
            if (writes && el instanceof HTMLElement && el.tagName === "H2") write(el, (pen ??= makePen()));
            else if (el.dataset.pop !== undefined)
              el.animate([{ opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1 }], {
                duration: 420,
                delay: 320,
                easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
                fill: "backwards",
              });
            else
              el.animate([{ opacity: 0, translate: "0 26px" }, { opacity: 1, translate: "0 0" }], {
                duration: 560,
                delay: Math.min(turn++ * 70, 280),
                easing: EASE,
                fill: "backwards",
              });
          }
        },
        { rootMargin: "0px 0px -7% 0px" },
      );
      for (const el of found) io.observe(el);
    });

    return () => {
      cancelAnimationFrame(frame);
      io?.disconnect();
      for (const el of waiting) delete el.dataset.rise;
      pen?.remove();
    };
  }, [pathname]);
}

/** Opens or closes a <details> by growing its height, from wherever it is right now. */
function useSmoothDetails() {
  useEffect(() => {
    const running = new WeakMap<HTMLDetailsElement, Animation>();
    const onClick = (e: MouseEvent) => {
      const summary = (e.target as Element | null)?.closest?.("summary");
      const box = summary?.parentElement;
      if (!(summary instanceof HTMLElement) || !(box instanceof HTMLDetailsElement) || e.defaultPrevented || reduced()) return;
      if ((e.target as Element).closest("a, button")) return;
      e.preventDefault();

      const from = box.offsetHeight;
      const opening = !box.open || box.hasAttribute("data-closing");
      running.get(box)?.cancel();
      box.toggleAttribute("data-closing", !opening);
      if (opening) box.open = true;
      const css = getComputedStyle(box);
      const around = parseFloat(css.paddingTop) + parseFloat(css.paddingBottom) + parseFloat(css.borderTopWidth) + parseFloat(css.borderBottomWidth);
      const to = opening ? box.offsetHeight : summary.offsetHeight + around;

      const timing = { duration: opening ? 340 : 260, easing: EASE };
      const size = box.animate([{ height: `${from}px`, overflow: "hidden" }, { height: `${to}px`, overflow: "hidden" }], timing);
      running.set(box, size);
      for (const child of box.children) {
        if (child !== summary) child.animate(opening ? [{ opacity: 0, translate: "0 -6px" }, { opacity: 1, translate: "0 0" }] : [{ opacity: 1 }, { opacity: 0 }], timing);
      }
      size.onfinish = () => {
        if (!opening) box.open = false;
        box.removeAttribute("data-closing");
      };
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
}

export function Alive() {
  useArrivals(usePathname());
  useSmoothDetails();
  return null;
}
