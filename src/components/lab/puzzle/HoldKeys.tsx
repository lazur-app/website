"use client";

import { useEffect, useState } from "react";
import styles from "./puzzle.module.css";

/**
 * The shortcut under the headline: the two keys you hold to talk to Lazur. They press themselves
 * down together now and then, and light up for real while the visitor holds them.
 */
export function HoldKeys() {
  const [option, setOption] = useState(false);
  const [command, setCommand] = useState(false);

  useEffect(() => {
    // The flags on the event, not a list of keys held: macOS drops the keyup of keys released with ⌘ down.
    const read = (e: KeyboardEvent) => {
      setOption(e.altKey);
      setCommand(e.metaKey);
    };
    const clear = () => {
      setOption(false);
      setCommand(false);
    };
    window.addEventListener("keydown", read);
    window.addEventListener("keyup", read);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", read);
      window.removeEventListener("keyup", read);
      window.removeEventListener("blur", clear);
    };
  }, []);

  const touched = option || command;
  const key = (down: boolean) => `${styles.key} ${touched ? "" : styles.keyIdle} ${down ? styles.keyDown : ""}`;

  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 font-display text-[15px] font-medium tracking-[-0.01em] text-[#3d3935]">
      <span>hold</span>
      <span className="flex items-center gap-2">
        <kbd className={key(option)}>
          <span aria-hidden>⌥</span>option
        </kbd>
        <span aria-hidden>+</span>
        <kbd className={key(command)}>
          <span aria-hidden>⌘</span>command
        </kbd>
      </span>
      <span>→ say it → it&apos;s done</span>
    </div>
  );
}
