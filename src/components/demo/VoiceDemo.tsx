import { useEffect, useRef, useState } from "react";
import { Mic, Square, Send, Volume2 } from "lucide-react";
import { answer, greeting, MAX_INPUT } from "@/lib/demo/faqEngine";
import type { Industry } from "@/lib/demo/industries";

// Browser-only voice demo: Web Speech API (recognition + synthesis). No phone numbers, no paid STT/TTS,
// no recordings stored. Recognition may be processed by the browser vendor; support varies by device.
const LIMIT_MS = 5 * 60_000;
const LANGS = [
  { id: "en-IN", label: "English" },
  { id: "te-IN", label: "Telugu" },
  { id: "hi-IN", label: "Hindi" },
];

type Line = { who: "caller" | "agent"; text: string };
type Rec = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: { 0: { transcript: string } }[] & { length: number } }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

export function VoiceDemo({ b }: { b: Industry }) {
  const [lang, setLang] = useState("en-IN");
  const [lines, setLines] = useState<Line[]>([]);
  const [listening, setListening] = useState(false);
  const [note, setNote] = useState("");
  const [supported, setSupported] = useState({ rec: false, tts: false });
  const [typed, setTyped] = useState("");
  const rec = useRef<Rec | null>(null);
  const started = useRef<number | null>(null);

  useEffect(() => {
    const w = window as unknown as {
      SpeechRecognition?: new () => Rec;
      webkitSpeechRecognition?: new () => Rec;
    };
    setSupported({
      rec: !!(w.SpeechRecognition || w.webkitSpeechRecognition),
      tts: "speechSynthesis" in window,
    });
    return () => {
      rec.current?.stop();
      window.speechSynthesis?.cancel();
    };
  }, []);

  useEffect(() => {
    setLines([]);
  }, [b]);

  const speak = (text: string) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/\p{Extended_Pictographic}|•/gu, ""));
    u.lang = lang;
    const v = window.speechSynthesis.getVoices().find((x) => x.lang === lang);
    if (v) u.voice = v;
    else if (lang !== "en-IN")
      setNote("No voice for this language on your device — reading in the default voice.");
    window.speechSynthesis.speak(u);
  };

  const overLimit = () => started.current !== null && Date.now() - started.current > LIMIT_MS;

  const reply = (heard: string) => {
    const text = heard.trim().slice(0, MAX_INPUT);
    if (!text) return;
    const r = answer(text, b);
    const out = r.slots ? `${r.text} ${r.slots.slice(0, 2).join(" or ")}?` : r.text;
    setLines((l) => [...l, { who: "caller", text }, { who: "agent", text: out }]);
    speak(out);
  };

  const start = () => {
    setNote("");
    if (overLimit()) return setNote("Demo limit reached (5 minutes). Start a free trial for more.");
    started.current ??= Date.now();
    if (!lines.length) {
      const g = greeting(b).text;
      setLines([{ who: "agent", text: g }]);
      speak(g);
    }
    const w = window as unknown as {
      SpeechRecognition?: new () => Rec;
      webkitSpeechRecognition?: new () => Rec;
    };
    const R = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!R)
      return setNote(
        "Voice input isn't supported in this browser — type below instead (Chrome or Edge work best).",
      );
    const r = new R();
    r.lang = lang;
    r.interimResults = false;
    r.continuous = false;
    r.onresult = (e) => reply(e.results[e.results.length - 1][0].transcript);
    r.onerror = (e) =>
      setNote(
        e.error === "not-allowed" || e.error === "service-not-allowed"
          ? "Microphone permission was blocked. Allow it in the address bar, or type below."
          : e.error === "no-speech"
            ? "Didn't hear anything — tap the mic and speak again."
            : `Voice input unavailable (${e.error}). You can type below.`,
      );
    r.onend = () => setListening(false);
    rec.current = r;
    try {
      r.start();
      setListening(true);
    } catch {
      setNote("Couldn't start the microphone. Type below instead.");
    }
  };

  const stop = () => {
    rec.current?.stop();
    window.speechSynthesis?.cancel();
    setListening(false);
  };

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,360px)_1fr]">
      <div className="rounded-3xl border border-white/5 bg-surface p-6 text-center">
        <p className="text-sm text-zinc-400">Calling (browser demo)</p>
        <p className="mt-1 text-lg font-semibold">
          {b.emoji} {b.business}
        </p>
        <div className="mt-4 flex justify-center gap-1.5">
          {LANGS.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setLang(l.id)}
              aria-pressed={lang === l.id}
              className={`rounded-full px-3 py-1 text-xs ${lang === l.id ? "bg-accent-cyan text-canvas" : "border border-white/10 text-zinc-300"}`}
            >
              {l.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={listening ? stop : start}
          aria-label={listening ? "Stop" : "Start talking"}
          className={`mx-auto mt-6 flex size-24 items-center justify-center rounded-full text-white shadow-xl transition ${listening ? "animate-pulse bg-rose-500" : "bg-[#25D366] hover:scale-105"}`}
        >
          {listening ? <Square className="size-8" /> : <Mic className="size-9" />}
        </button>
        <p className="mt-3 text-xs text-zinc-400">
          {listening ? "Listening… speak now" : "Tap to talk"}
        </p>
        {note && <p className="mt-3 text-xs text-amber-300">{note}</p>}
        {!supported.tts && (
          <p className="mt-2 text-xs text-zinc-500">
            Spoken replies aren't supported here; replies show as text.
          </p>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (overLimit())
              return setNote("Demo limit reached (5 minutes). Start a free trial for more.");
            started.current ??= Date.now();
            reply(typed);
            setTyped("");
          }}
          className="mt-5 flex gap-2"
        >
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            maxLength={MAX_INPUT}
            placeholder="Or type what the caller says"
            aria-label="Type instead of speaking"
            className="flex-1 rounded-full bg-white/5 px-4 py-2 text-sm placeholder:text-zinc-500 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Send"
            className="inline-flex size-9 items-center justify-center rounded-full bg-accent-blue"
          >
            <Send className="size-4" />
          </button>
        </form>
        <p className="mt-4 text-[11px] text-zinc-500">
          Not a phone call. Uses your browser's speech features; nothing is recorded or stored by
          us.
        </p>
      </div>
      <div className="rounded-3xl border border-white/5 bg-surface p-6">
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <Volume2 className="size-4 text-accent-cyan" /> Live transcript
        </h2>
        <div className="mt-3 max-h-[420px] space-y-2 overflow-y-auto text-sm" aria-live="polite">
          {lines.length === 0 && (
            <p className="text-zinc-500">
              Tap the mic and ask about prices, timings, location or booking.
            </p>
          )}
          {lines.map((l, i) => (
            <p key={i} className={l.who === "agent" ? "text-zinc-100" : "text-accent-cyan"}>
              <span className="text-xs uppercase tracking-wide text-zinc-500">
                {l.who === "agent" ? "AI agent" : "Caller"}:{" "}
              </span>
              {l.text}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
