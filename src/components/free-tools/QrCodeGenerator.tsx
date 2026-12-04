"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import { track } from "@/lib/productAnalytics";
import { downloadBlob } from "./Dictation";
import { useEmailGate } from "./EmailGate";
import { useLazurMoment } from "./Letter";
import { Btn, Notice, Panel, inputClass } from "./ui";

type Mode = "url" | "text" | "wifi" | "email";
const MODES: { id: Mode; name: string }[] = [
  { id: "url", name: "Link" },
  { id: "text", name: "Text" },
  { id: "wifi", name: "Wi-Fi" },
  { id: "email", name: "Email" },
];
// Wi-Fi QR fields escape \ ; , : and "
const esc = (s: string) => s.replace(/([\\;,:"])/g, "\\$1");

/** Makes static QR codes in the browser. They hold the data itself, so they never expire. */
export function QrCodeGenerator(props: { page?: string }) {
  const first = (["url", "text", "wifi", "email"] as Mode[]).includes(props.page as Mode) ? (props.page as Mode) : "url";
  const [mode, setMode] = useState<Mode>(first);
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");
  const [ssid, setSsid] = useState("");
  const [pass, setPass] = useState("");
  const [sec, setSec] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [hidden, setHidden] = useState(false);
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [fg, setFg] = useState("#1c1917");
  const [bg, setBg] = useState("#ffffff");
  const [error, setError] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);
  const started = useRef(false);
  const gate = useEmailGate();
  const moment = useLazurMoment();

  const data = useMemo(() => {
    if (mode === "url") {
      const u = url.trim();
      return u && !/^[a-z][a-z0-9+.-]*:/i.test(u) ? `https://${u}` : u;
    }
    if (mode === "text") return text;
    if (mode === "wifi") return ssid ? `WIFI:T:${sec};S:${esc(ssid)};${sec === "nopass" ? "" : `P:${esc(pass)};`}${hidden ? "H:true;" : ""};` : "";
    if (!to.trim()) return "";
    const q = [subject && `subject=${encodeURIComponent(subject)}`, body && `body=${encodeURIComponent(body)}`].filter(Boolean).join("&");
    return `mailto:${to.trim()}${q ? `?${q}` : ""}`;
  }, [mode, url, text, ssid, pass, sec, hidden, to, subject, body]);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    if (!data) {
      c.getContext("2d")?.clearRect(0, 0, c.width, c.height);
      return;
    }
    if (!started.current) {
      started.current = true;
      track("tool_started", { tool: "qr-code-generator", mode });
    }
    QRCode.toCanvas(c, data, { width: 320, margin: 2, errorCorrectionLevel: "M", color: { dark: fg, light: bg } })
      .then(() => setError(""))
      .catch(() => setError("That's too much for one QR code. Shorten the text."));
  }, [data, fg, bg, mode]);

  const save = (kind: "png" | "svg") =>
    gate("QR code", async () => {
      if (kind === "png") {
        const url = await QRCode.toDataURL(data, { width: 1024, margin: 2, errorCorrectionLevel: "M", color: { dark: fg, light: bg } });
        downloadBlob(await (await fetch(url)).blob(), "qr-code.png");
      } else {
        const svg = await QRCode.toString(data, { type: "svg", margin: 2, errorCorrectionLevel: "M", color: { dark: fg, light: bg } });
        downloadBlob(new Blob([svg], { type: "image/svg+xml" }), "qr-code.svg");
      }
      track("tool_completed", { tool: "qr-code-generator", mode, kind });
      moment({ label: "your QR code is downloading", every: true, delay: 500 });
    });

  const input = (label: string, value: string, set: (v: string) => void, ph: string, type = "text") => (
    <label className="block text-[14px]">
      <span className="mb-1 block font-medium">{label}</span>
      <input type={type} value={value} onChange={(e) => set(e.target.value)} placeholder={ph} className={inputClass} />
    </label>
  );

  return (
    <Panel className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {MODES.map((m) => (
          <Btn key={m.id} tone={mode === m.id ? "dark" : "ghost"} onClick={() => setMode(m.id)}>
            {m.name}
          </Btn>
        ))}
      </div>
      <div className="grid gap-6 md:grid-cols-[1fr_auto]">
        <div className="space-y-3">
          {mode === "url" ? input("Link", url, setUrl, "lazur.app", "url") : null}
          {mode === "text" ? (
            <label className="block text-[14px]">
              <span className="mb-1 block font-medium">Text</span>
              <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} placeholder="Any text, up to about 1,000 characters" className={inputClass} />
            </label>
          ) : null}
          {mode === "wifi" ? (
            <>
              {input("Network name (SSID)", ssid, setSsid, "Home WiFi")}
              {sec !== "nopass" ? input("Password", pass, setPass, "Your Wi-Fi password") : null}
              <label className="block text-[14px]">
                <span className="mb-1 block font-medium">Security</span>
                <select value={sec} onChange={(e) => setSec(e.target.value as typeof sec)} className={inputClass}>
                  <option value="WPA">WPA / WPA2 / WPA3</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">No password</option>
                </select>
              </label>
              <label className="flex min-h-[44px] items-center gap-2 text-[14px]">
                <input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} className="h-5 w-5" /> Hidden network
              </label>
            </>
          ) : null}
          {mode === "email" ? (
            <>
              {input("Email address", to, setTo, "hello@company.com", "email")}
              {input("Subject (optional)", subject, setSubject, "Question about my order")}
              {input("Message (optional)", body, setBody, "Hi,")}
            </>
          ) : null}
          <div className="flex flex-wrap gap-4 pt-1 text-[14px]">
            <label className="flex min-h-[44px] items-center gap-2">
              <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="h-8 w-8 cursor-pointer border-0 bg-transparent p-0" /> Code color
            </label>
            <label className="flex min-h-[44px] items-center gap-2">
              <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-8 w-8 cursor-pointer border-0 bg-transparent p-0" /> Background
            </label>
          </div>
        </div>
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-[260px] w-[260px] items-center justify-center overflow-hidden rounded-[18px] border-[1.5px] border-[#1c1917]/20 bg-white">
            <canvas ref={canvas} className={`h-[240px] w-[240px] ${data && !error ? "" : "hidden"}`} aria-label="QR code" />
            {!data ? <span className="px-6 text-center text-[14px] text-[var(--foreground-muted)]">Your QR code appears here as you type</span> : null}
          </div>
          <div className="flex gap-2">
            <Btn disabled={!data || !!error} onClick={() => save("png")}>
              Download PNG
            </Btn>
            <Btn tone="ghost" disabled={!data || !!error} onClick={() => save("svg")}>
              SVG
            </Btn>
          </div>
        </div>
      </div>
      {error ? <Notice tone="warn">{error}</Notice> : null}
      <p className="text-[13px] text-[var(--foreground-muted)]">
        These are static QR codes: the link or text is inside the code itself, so it works forever and nothing is tracked. Keep enough contrast between the two colors, and test the code with your phone before printing.
      </p>
    </Panel>
  );
}
