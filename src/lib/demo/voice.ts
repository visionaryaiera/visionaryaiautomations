// Voice helpers for the browser voice demo (Web Speech API, ₹0): conversation state machine,
// voice selection and text-to-speech clean-up. Pure functions — unit-tested without a browser.
import type { Lang } from "./lang.ts";

// ---- State machine --------------------------------------------------------------------------
// IDLE → LISTENING → PROCESSING → SPEAKING → LISTENING … ; PAUSED (mic muted), ERROR, ENDED.
// The microphone runs ONLY in "listening", so the assistant can never hear its own voice.
export type VState =
  | "idle"
  | "listening"
  | "processing"
  | "speaking"
  | "paused"
  | "error"
  | "ended";
export interface VM {
  s: VState;
  active: boolean; // a voice conversation is running (Start pressed, End not pressed)
  muted: boolean;
}
export type VEvent =
  | "START" // Start conversation
  | "HEARD" // final transcript or typed message received
  | "SPEAK" // reply ready, start speaking
  | "SPOKEN" // speech finished, was stopped, or no suitable voice (text only)
  | "MUTE"
  | "UNMUTE"
  | "NO_SPEECH" // silence after the allowed retries → pause, never loop forever
  | "ERROR"
  | "RETRY"
  | "END";

export const VM0: VM = { s: "idle", active: false, muted: false };

export function vnext(m: VM, e: VEvent): VM {
  switch (e) {
    case "START":
      return { s: "listening", active: true, muted: false };
    case "HEARD":
      return { ...m, s: "processing" };
    case "SPEAK":
      return { ...m, s: "speaking" };
    case "SPOKEN":
      if (m.s !== "speaking" && m.s !== "processing") return m;
      if (!m.active) return { ...m, s: "idle" };
      return { ...m, s: m.muted ? "paused" : "listening" };
    case "MUTE":
      if (!m.active) return m;
      return { ...m, muted: true, s: m.s === "listening" || m.s === "error" ? "paused" : m.s };
    case "UNMUTE":
      if (!m.active) return m;
      return { ...m, muted: false, s: m.s === "paused" ? "listening" : m.s };
    case "NO_SPEECH":
      return m.active && m.s === "listening" ? { ...m, s: "paused", muted: true } : m;
    case "ERROR":
      return { ...m, s: "error" };
    case "RETRY":
      return m.active ? { ...m, s: "listening", muted: false } : m;
    case "END":
      return { s: "ended", active: false, muted: false };
  }
}
export const micShouldRun = (m: VM) => m.active && m.s === "listening";

// ---- Voice selection --------------------------------------------------------------------------
export interface VoiceLike {
  lang: string;
  name: string;
  localService?: boolean;
  default?: boolean;
}
const tag = (l: string) => l.replace("_", "-").toLowerCase();

/**
 * Best voice for the language. Telugu / Hindi: only a voice of that language — never an English voice
 * reading Telugu or Hindi (returns null → show text only). English: en-IN first, then any English.
 */
export function pickVoice<V extends VoiceLike>(voices: V[], lang: Lang): V | null {
  const want = { en: "en-in", te: "te-in", hi: "hi-in" }[lang];
  const base = want.slice(0, 2);
  const rank = (v: V) => (/google|microsoft|natural|neural/i.test(v.name) ? 0 : 1);
  const exact = voices.filter((v) => tag(v.lang) === want).sort((a, b) => rank(a) - rank(b));
  if (exact[0]) return exact[0];
  const same = voices.filter((v) => tag(v.lang).startsWith(base + "-") || tag(v.lang) === base);
  if (same[0]) return same.sort((a, b) => rank(a) - rank(b))[0];
  return null;
}

// ---- Text → natural speech ---------------------------------------------------------------------
const W = {
  en: { rupees: "rupees", to: "to", more: "and more", or: "or" },
  te: { rupees: "రూపాయలు", to: "నుండి", more: "ఇంకా మరికొన్ని ఉన్నాయి", or: "లేదా" },
  hi: { rupees: "रुपये", to: "से", more: "और भी हैं", or: "या" },
};
const DAYS: Record<string, string> = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
  Sun: "Sunday",
};

/**
 * Turns a chat reply into short spoken text: no emoji, URLs, Markdown, bullets, brackets or symbols;
 * "₹4,500" → "4500 rupees"; ranges "10 AM – 8 PM" → "10 AM to 8 PM"; long lists cut to 3 items.
 */
export function speechText(text: string, lang: Lang = "en", maxItems = 3): string {
  const w = W[lang] ?? W.en;
  const lines = String(text || "").split("\n");
  const items = lines.filter((l) => /^\s*[•\-*]\s/.test(l));
  let kept = lines;
  if (items.length > maxItems) {
    let n = 0;
    kept = lines.filter((l) => !/^\s*[•\-*]\s/.test(l) || ++n <= maxItems);
    const lastItem = kept.map((l) => /^\s*[•\-*]\s/.test(l)).lastIndexOf(true);
    kept.splice(lastItem + 1, 0, w.more);
  }
  let s = kept
    .map((l) => l.replace(/^\s*[•\-*]\s*/, "").trim())
    .filter(Boolean)
    .map((l) => (/[.!?।:,]$/.test(l) ? l : l + "."))
    .join(" ");
  s = s
    .replace(/https?:\/\/\S+|www\.\S+|\b[\w-]+\.(com|in|org|net)(\/\S*)?/gi, "")
    .replace(/\([^)]*\)/g, "")
    .replace(/[*_`#>|~]/g, "")
    .replace(/\p{Extended_Pictographic}|️|‍/gu, "")
    .replace(/₹\s?([\d,]+)/g, (_, n: string) => `${n.replace(/,/g, "")} ${w.rupees}`)
    .replace(/(\d),(\d)/g, "$1$2")
    .replace(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/g, (d) => DAYS[d])
    .replace(/\s*[–—]\s*(?=[\p{L}\p{N}])/gu, (m, off: number, str: string) =>
      /\d|AM|PM|day/i.test(str.slice(Math.max(0, off - 8), off)) ? ` ${w.to} ` : ", ",
    )
    .replace(/(?<=\p{L})\s*\/\s*(?=\p{L})/gu, ` ${w.or} `)
    .replace(/\bCRM\b/g, "C R M")
    .replace(/\bAI\b/g, "A.I.")
    .replace(/\s+([.,!?।])/g, "$1")
    .replace(/([.,!?।])\1+/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
  return s;
}

/** Rough speaking time guard (Chrome sometimes never fires onend for long utterances). */
export const speakTimeoutMs = (text: string, rate = 1) =>
  Math.round((3000 + text.length * 85) / Math.max(0.5, rate));

// ---- Echo guard ----------------------------------------------------------------------------------
/**
 * True when the "heard" text is really the assistant's own last reply picked up by the microphone
 * (speaker echo on phones / laptops). Compares words: 70 %+ of the heard words come from what we said.
 */
export function isEcho(heard: string, spoken: string | null): boolean {
  if (!spoken) return false;
  const norm = (s: string) =>
    String(s || "")
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 3 || /^\d+$/.test(w));
  const h = norm(heard);
  if (h.length < 4) return false; // short answers ("yes book a slot") are never treated as echo
  const said = new Set(norm(spoken));
  const hits = h.filter((w) => said.has(w)).length;
  return hits / h.length >= 0.7;
}

/** Pause after the assistant stops speaking before the mic opens (lets speaker echo die down). */
export const MIC_DELAY_MS = 700;
