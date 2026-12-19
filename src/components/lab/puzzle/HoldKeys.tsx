"use client";

import { useEffect, useState } from "react";

/**
 * The shortcut at the start of the hero subtitle: the two keys you hold to talk to Lazur, written as
 * words. They light up while the visitor holds them.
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

  // Plain words in the sentence, not key caps: each word turns rose while the visitor holds that key.
  const word = (down: boolean) =>
    `font-semibold transition-colors duration-150 ${down ? "text-[#e11d48]" : "text-[#1c1917]"}`;

  return (
    <>
      Hold{" "}
      <span className="whitespace-nowrap">
        <span className={word(option)}>option</span> + <span className={word(command)}>command</span>
      </span>{" "}
      and ask.{" "}
    </>
  );
}
