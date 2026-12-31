"use client";

import { motion, useReducedMotion } from "framer-motion";
import { FounderSticker } from "@/components/landing/FounderSticker";

/**
 * The download, acted out once: Lazur's cursor glides in on a little parachute, drops into the
 * Downloads folder and peeks out, with Vaidik cheering. With reduced motion it has landed already.
 */

const RED = "#ef4444";
const INK = "#1c1917";
const LAND = 2.5; // seconds until it is in the folder

/** Pen strokes that burst out of the folder on landing: where they point, how far, what colour. None on the right, where Lazur says hi. */
const BURST = [
  [-66, 96, "#e11d48"],
  [-46, 106, "#f2b632"],
  [-24, 112, "#2f62a8"],
  [0, 118, "#e11d48"],
  [23, 112, "#3aa36f"],
  [46, 106, "#8a4a9c"],
] as const;

export function FriendLanding() {
  const reduced = useReducedMotion();
  const from = <T,>(state: T) => (reduced ? false : state);

  return (
    <div className="relative z-10 flex items-end justify-center gap-1 sm:gap-10" aria-hidden>
      <FounderSticker who="vaidik" pose="yay" size="clamp(88px, 14vw, 138px)" className="mb-1" />

      <div className="relative z-10 h-[270px] w-[200px] sm:w-[240px]">
        {/* The burst sits behind the folder, centred on its mouth. */}
        {BURST.map(([angle, far, color], i) => (
          <span key={angle} className="absolute left-1/2 top-[164px]" style={{ rotate: `${angle}deg` }}>
            <motion.span
              className="absolute -left-[2px] block w-1 rounded-full"
              style={{ background: color, height: i % 2 ? 16 : 22 }}
              initial={from({ y: -30, opacity: 0, scaleY: 0.2 })}
              animate={{ y: -far, opacity: 1, scaleY: 1 }}
              transition={{ delay: LAND + 0.05 + (i % 3) * 0.04, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            />
          </span>
        ))}

        <div className="absolute bottom-0 left-1/2 h-[132px] w-[180px] -translate-x-1/2">
          <motion.div
            className="absolute inset-0 origin-bottom"
            animate={reduced ? undefined : { scaleY: [1, 0.88, 1.05, 1], scaleX: [1, 1.05, 0.98, 1] }}
            transition={{ delay: LAND - 0.1, duration: 0.5 }}
          >
            {/* Folder, back. */}
            <svg viewBox="0 0 180 132" className="absolute inset-0 overflow-visible">
              <path d="M6 22 Q6 8 20 8 H62 Q70 8 74 15 L79 23 H160 Q174 23 174 37 V116 Q174 126 164 126 H16 Q6 126 6 116 Z" fill="#7fb4e6" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
            </svg>

            {/* Lazur, coming down between the folder's back and its front. */}
            <motion.div
              className="absolute left-1/2 top-[-14px] -ml-[34px] h-[68px] w-[68px]"
              initial={from({ y: -230, x: -460, opacity: 0 })}
              animate={reduced ? { y: -4, x: 0, opacity: 1 } : { y: [-230, -84, 22, -4], x: [-460, -130, 0, 0], opacity: 1 }}
              transition={reduced ? { duration: 0 } : { duration: LAND + 0.45, times: [0, 0.5, 0.85, 1], ease: "easeInOut", opacity: { duration: 0.3 } }}
            >
              <motion.div
                className="absolute inset-0 origin-top"
                animate={reduced ? undefined : { rotate: [-16, -12, 5, 0] }}
                transition={{ duration: LAND, ease: "easeInOut" }}
              >
                <motion.svg
                  viewBox="0 0 120 100"
                  className="absolute -top-[92px] left-1/2 w-[128px] origin-bottom -translate-x-1/2 overflow-visible"
                  initial={from({ opacity: 1, scaleY: 1 })}
                  animate={{ opacity: 0, scaleY: 0.2 }}
                  transition={reduced ? { duration: 0 } : { delay: LAND - 0.15, duration: 0.3 }}
                >
                  <path d="M8 48 L56 98 M42 48 L58 98 M78 48 L62 98 M112 48 L64 98" stroke={INK} strokeWidth="1.8" fill="none" />
                  <path d="M6 48 C6 18 30 4 60 4 C90 4 114 18 114 48 Q103 40 95 48 Q86 40 78 48 Q69 40 60 48 Q51 40 42 48 Q34 40 25 48 Q17 40 6 48 Z" fill="#fff" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
                  <path d="M25 48 C25 26 40 8 60 4 C47 14 42 30 42 48 Q34 40 25 48 Z M95 48 C95 26 80 8 60 4 C73 14 78 30 78 48 Q86 40 95 48 Z" fill={RED} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
                </motion.svg>
                {/* Lazur's cursor, with a face for the occasion. */}
                <svg viewBox="0 0 28 28" className="absolute inset-0 overflow-visible">
                  <path d="M3 3 L25 12 L13.5 14.5 L11 26 Z" fill={RED} stroke={INK} strokeWidth="4.4" strokeLinejoin="round" />
                  <path d="M3 3 L25 12 L13.5 14.5 L11 26 Z" fill={RED} stroke={RED} strokeWidth="2.6" strokeLinejoin="round" />
                  <circle cx="8.2" cy="8.8" r="1.15" fill={INK} />
                  <circle cx="12.8" cy="10.4" r="1.15" fill={INK} />
                  <path d="M8 11.6 Q9.4 13.8 11.6 12.8" stroke={INK} strokeWidth="1" strokeLinecap="round" fill="none" />
                </svg>
              </motion.div>
            </motion.div>

            {/* Folder, front. */}
            <svg viewBox="0 0 180 132" className="absolute inset-0 overflow-visible">
              <path d="M4 56 Q4 46 14 46 H166 Q176 46 176 56 L172 116 Q171 126 161 126 H19 Q9 126 8 116 Z" fill="#a9d2f5" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
            </svg>
            <span className="absolute inset-x-0 bottom-[30px] text-center font-[family-name:var(--font-caveat)] text-[25px] font-semibold leading-none text-[#1c1917]">downloads</span>
          </motion.div>
        </div>

        <motion.span
          className="absolute left-[calc(50%+44px)] top-[112px] whitespace-nowrap font-[family-name:var(--font-caveat)] text-[26px] font-semibold leading-none text-[#e11d48]"
          initial={from({ opacity: 0, y: 6 })}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: LAND + 0.5, duration: 0.35 }}
        >
          hi, it&apos;s me!
        </motion.span>
      </div>

      {/* As wide as the sticker, so the folder stays in the middle. */}
      <span className="w-[clamp(88px,14vw,138px)] shrink-0" />
    </div>
  );
}
