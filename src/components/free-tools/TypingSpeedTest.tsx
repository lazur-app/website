"use client";

import { useState } from "react";
import { TypingTest } from "@/components/tools/TypingTest";
import { useMomentWhen } from "./Letter";
import { ScoreBox } from "./ScoreBox";
import { Panel } from "./ui";

/** 60-second WPM test (the same engine as lazur.app/tools/typing-speed-test), with score sharing. */
export function TypingSpeedTest(props: { page?: string }) {
  void props.page;
  const [result, setResult] = useState<{ wpm: number; accuracy: number } | null>(null);
  // Most people speak about 150 words a minute: the note compares the two.
  useMomentWhen(!!result, result ? (result.wpm < 140 ? `${result.wpm} words a minute typed. you speak about 150` : `${result.wpm} words a minute typed`) : "", 2500);
  return (
    <Panel className="space-y-5">
      <TypingTest tool="typing-speed-test" onResult={setResult} />
      {result ? <ScoreBox tool="typing-speed-test" value={result.wpm} unit="WPM" noun="typing speed test" /> : null}
    </Panel>
  );
}
