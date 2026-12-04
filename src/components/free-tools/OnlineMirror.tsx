"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/productAnalytics";
import { useMomentWhen } from "./Letter";
import { Btn, Notice, Panel, Unsupported } from "./ui";

/**
 * The webcam as a mirror: flipped like a real mirror, with an optional ring of light (a bright
 * border that lights your face) and a brightness boost. Nothing is recorded, saved or sent.
 */
export function OnlineMirror(props: { page?: string }) {
  const [state, setState] = useState<"off" | "on" | "denied" | "unsupported">("off");
  const [flip, setFlip] = useState(true);
  const [ring, setRing] = useState(props.page === "with-light");
  const [bright, setBright] = useState(1);
  const [secs, setSecs] = useState(0);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);

  const stop = () => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    setState("off");
  };
  useEffect(() => () => stream.current?.getTracks().forEach((t) => t.stop()), []);
  useEffect(() => {
    if (state !== "on") return;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [state]);

  const start = async () => {
    if (!navigator.mediaDevices?.getUserMedia) return setState("unsupported");
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      stream.current = s;
      setState("on");
      track("tool_started", { tool: "online-mirror" });
      requestAnimationFrame(() => {
        if (video.current) {
          video.current.srcObject = s;
          void video.current.play();
        }
      });
    } catch {
      setState("denied");
    }
  };

  useMomentWhen(state === "on" && secs >= 8, "your camera works. looking good", 500);

  return (
    <Panel className="space-y-5">
      {state === "unsupported" ? <Unsupported what="The camera" /> : null}
      {state === "denied" ? <Notice tone="warn">The browser blocked the camera. Allow it from the icon in the address bar, then press Start again. If another app is using the camera, close it first.</Notice> : null}

      <div className={`overflow-hidden rounded-[26px] transition-[padding] ${ring ? "bg-white p-4 shadow-[0_0_60px_20px_rgba(255,255,255,0.9)] sm:p-6" : "bg-[#1c1917] p-0"}`}>
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[18px] bg-[#1c1917]">
          {state === "on" ? (
            <video
              ref={video}
              muted
              playsInline
              disablePictureInPicture
              onContextMenu={(e) => e.preventDefault()}
              className="h-full w-full object-cover"
              style={{ transform: flip ? "scaleX(-1)" : undefined, filter: `brightness(${bright})` }}
            />
          ) : (
            <div className="flex h-full items-center justify-center px-6 text-center text-[15px] text-white/80">Press Start to see yourself. The picture stays on your device.</div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {state === "on" ? (
          <Btn tone="ghost" onClick={stop}>
            Stop camera
          </Btn>
        ) : (
          <Btn onClick={start}>Start mirror</Btn>
        )}
        <Btn tone="ghost" onClick={() => setRing((r) => !r)}>
          {ring ? "Light off" : "Light on"}
        </Btn>
        <Btn tone="ghost" onClick={() => setFlip((f) => !f)}>
          {flip ? "Show as others see me" : "Show as a mirror"}
        </Btn>
      </div>
      <label className="block text-[14px]">
        <span className="mb-1 block font-medium">Brightness {Math.round(bright * 100)}%</span>
        <input type="range" min={0.6} max={1.8} step={0.05} value={bright} onChange={(e) => setBright(+e.target.value)} className="h-11 w-full accent-[#1c1917]" />
      </label>
      <p className="text-[13px] text-[var(--foreground-muted)]">Nothing is recorded or saved. The camera turns off when you press Stop or close the page.</p>
    </Panel>
  );
}
