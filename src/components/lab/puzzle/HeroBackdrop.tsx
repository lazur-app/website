"use client";

import { useEffect, useRef } from "react";
import styles from "./puzzle.module.css";

/**
 * The painted sky behind the whole hero, navbar to the apps line, fading into the page. The sky is a
 * plain gradient; the clouds are see-through layers over it (cut by scripts/cut-clouds.mjs) that
 * drift on their own and lean away from the pointer, the nearer ones further.
 *
 * Only transforms move, so the browser never repaints. The pointer loop runs just until the clouds
 * settle; everything stops off screen, on touch screens (drift only) and under reduced motion.
 */
export function HeroBackdrop() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute("data-still", !e.isIntersecting));
    io.observe(el);
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return () => io.disconnect();

    const layers = Array.from(el.querySelectorAll<HTMLElement>("[data-depth]")).map((node) => ({ node, depth: Number(node.dataset.depth) }));
    let goal = [0, 0];
    const at = [0, 0];
    let frame = 0;
    const step = () => {
      at[0] += (goal[0] - at[0]) * 0.05;
      at[1] += (goal[1] - at[1]) * 0.05;
      for (const { node, depth } of layers) node.style.transform = `translate3d(${(-at[0] * depth).toFixed(2)}px, ${(-at[1] * depth * 0.45).toFixed(2)}px, 0)`;
      frame = Math.abs(goal[0] - at[0]) + Math.abs(goal[1] - at[1]) > 0.002 ? requestAnimationFrame(step) : 0;
    };
    const move = (e: PointerEvent) => {
      if (el.hasAttribute("data-still")) return;
      goal = [(e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1];
      if (!frame) frame = requestAnimationFrame(step);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={root} aria-hidden className={styles.sky}>
      <div className={styles.bank}>
        <div data-depth="14" className={styles.cloudLayer}><div className={styles.wisps} /></div>
        <div data-depth="34" className={styles.cloudLayer}><div className={styles.cloudLeft} /></div>
        <div data-depth="46" className={styles.cloudLayer}><div className={styles.cloudRight} /></div>
      </div>
      {/* A second bank behind the film, the same clouds swapped over. */}
      <div className={`${styles.bank} ${styles.bankLow}`}>
        <div data-depth="40" className={styles.cloudLayer}><div className={styles.cloudLeft} /></div>
        <div data-depth="28" className={styles.cloudLayer}><div className={styles.cloudRight} /></div>
      </div>
    </div>
  );
}
