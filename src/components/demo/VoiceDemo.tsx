import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, PhoneOff, Send, Volume2, VolumeX, RotateCcw, Trash2 } from "lucide-react";
import { MAX_INPUT } from "@/lib/demo/faqEngine";
import type { Industry } from "@/lib/demo/industries";
import { LANGS, localeOf, type Lang } from "@/lib/demo/lang";
import { newSession, opening, respond, setLang, type Mode, type Session } from "@/lib/demo/session";
import { VOICE_GENDERS, sampleQuestions, welcomeFor, type VoiceGender } from "@/lib/demo/voiceStudio";
import {
  MIC_DELAY_MS,
  VM0,
  isEcho,
  micShouldRun,
  pickVoice,
  speakTimeoutMs,
  speechText,
  vnext,
  type VEvent,
  type VM,
} from "@/lib/demo/voice";

// Browser-only voice demo: Web Speech API (recognition + synthesis). No phone numbers, no paid STT/TTS,
// no recordings stored. Recognition may be processed by the browser vendor; support varies by device.
const SILENCE_MS = 9_000; // stop listening after this long with no speech
const MAX_RETRIES = 2; // silent / network retries before pausing (never loops forever)

type Line = { who: "caller" | "agent"; text: string; link?: string };
type RecResult = { isFinal: boolean; 0: { transcript: string } };
type Rec = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<RecResult> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  onspeechstart: (() => void) | null;
};
type RecCtor = new () => Rec;
const recCtor = (): RecCtor | undefined => {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
  return w.SpeechRecognition || w.webkitSpeechRecognition;
};

const VOICE_API = "https://api.visionaryaiautomations.com/api/voice";
/** Same anonymous visitor id as the chat widget / track.js (no personal data). */
// Server speech-to-text (Sarvam) is used only where the browser has no free recogniser (iPhone Safari, Firefox).
const canRecord = () =>
  typeof window !== "undefined" && typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia;

function visitorId(): string {
  try {
    let v = localStorage.getItem("vai_vid");
    if (!v || !/^[a-zA-Z0-9_-]{12,64}$/.test(v)) {
      v = (crypto.randomUUID?.() || `${Date.now()}${Math.random()}`).replace(/[^a-zA-Z0-9]/g, "").slice(0, 32);
      localStorage.setItem("vai_vid", v);
    }
    return v;
  } catch {
    return "demo_visitor_anon01";
  }
}

const STATUS: Record<VM["s"], { label: string; cls: string }> = {
  idle: { label: "Ready", cls: "bg-zinc-700 text-zinc-200" },
  listening: { label: "Listening…", cls: "bg-emerald-500/20 text-emerald-300" },
  processing: { label: "Thinking…", cls: "bg-sky-500/20 text-sky-300" },
  speaking: { label: "Speaking…", cls: "bg-violet-500/20 text-violet-300" },
  paused: { label: "Mic paused", cls: "bg-amber-500/20 text-amber-300" },
  error: { label: "Error", cls: "bg-rose-500/20 text-rose-300" },
  ended: { label: "Conversation ended", cls: "bg-zinc-700 text-zinc-300" },
};

export function VoiceDemo({ b }: { b: Industry }) {
  // On our own site the demo opens as OUR sales assistant (Visionary AI services + published prices).
  // A shared industry link (?industry=salon) or picking a sample business switches to that business.
  const [mode, setMode] = useState<Mode>("vai");
  const [vm, setVm] = useState<VM>(VM0);
  const vmRef = useRef<VM>(VM0);
  const [lines, setLines] = useState<Line[]>([]);
  const linesRef = useRef<Line[]>([]);
  linesRef.current = lines;
  const [interim, setInterim] = useState("");
  const [note, setNote] = useState("");
  const [typed, setTyped] = useState("");
  const [rate, setRate] = useState(1);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [support, setSupport] = useState({ rec: false, tts: false });
  const session = useRef<Session>(newSession("vai"));
  const [lang, setLangState] = useState<Lang>("en");
  const token = useRef(0); // bumps on End / Clear / mode change → late callbacks are ignored
  const retries = useRef(0);
  const speakTimer = useRef<number | null>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const lastSpoken = useRef<string | null>(null); // for the echo guard
  const endAfterSpeak = useRef(false); // customer said goodbye → end the call after the reply
  const rateRef = useRef(1);
  // Natural Indian voice from our server (Sarvam). The key stays on the server; daily ₹ cap there. Browser voice is the fallback.
  const [sarvam, setSarvam] = useState(false);
  const sarvamRef = useRef(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const [gender, setGender] = useState<VoiceGender>("female");
  const genderRef = useRef<VoiceGender>("female");
  genderRef.current = gender;
  const [sample, setSample] = useState<Line[] | null>(null);
  const aiOnRef = useRef(false); // demo AI answers (owner switch "demo_ai" in the CRM)
  // Pre-generated welcome audio (owner generates once in the CRM; playing it costs nothing). Text may be owner-edited.
  type Clip = { text: string; female?: string; male?: string };
  const [clips, setClips] = useState<Record<string, Partial<Record<Lang, Clip>>>>({});
  const clipsRef = useRef(clips);
  clipsRef.current = clips;
  sarvamRef.current = sarvam;
  voicesRef.current = voices;
  rateRef.current = rate;

  const go = (e: VEvent) => {
    vmRef.current = vnext(vmRef.current, e);
    setVm(vmRef.current);
  };

  // Feature detection + voices (they load asynchronously in Chrome).
  useEffect(() => {
    const tts = "speechSynthesis" in window;
    setSupport({ rec: !!recCtor(), tts });
    fetch(VOICE_API)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => setSarvam(!!j?.on))
      .catch(() => {});
    fetch(`${VOICE_API}/answer`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => (aiOnRef.current = !!j?.on))
      .catch(() => {});
    fetch(`${VOICE_API}/samples`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => j?.samples && setClips(j.samples))
      .catch(() => {});
    if (!tts) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", load);
      window.speechSynthesis.cancel();
    };
  }, []);

  const reset = (m: Mode = mode) => {
    token.current++;
    if (speakTimer.current) window.clearTimeout(speakTimer.current);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    audio.current?.pause();
    session.current = { ...newSession(m, session.current.lang, session.current.langLocked) };
    vmRef.current = VM0;
    setVm(VM0);
    closeSession();
    setLines([]);
    setSample(null);
    preview.current?.pause();
    setPreviewing(false);
    setInterim("");
    setNote("");
  };
  // New sample business → fresh conversation.
  const firstB = useRef(true);
  useEffect(() => {
    const m: Mode = firstB.current && !new URLSearchParams(window.location.search).has("industry") ? "vai" : "business";
    firstB.current = false;
    setMode(m);
    reset(m);
  }, [b]); // eslint-disable-line react-hooks/exhaustive-deps

  const canSpeak = sarvam || (support.tts && !!pickVoice(voices, lang));

  const finishSpeaking = (tk: number) => {
    if (tk !== token.current) return;
    if (speakTimer.current) window.clearTimeout(speakTimer.current);
    speakTimer.current = null;
    go("SPOKEN");
    if (endAfterSpeak.current) {
      endAfterSpeak.current = false;
      token.current++;
      go("END");
    }
  };

  // Reads refs, not render values: this also runs from recogniser callbacks created on earlier renders.
  const say = (text: string, l: Lang) => {
    const tk = token.current;
    if (sarvamRef.current) {
      const spoken = speechText(text, l);
      if (!spoken) return finishSpeaking(tk);
      lastSpoken.current = spoken;
      go("SPEAK");
      fetch(`${VOICE_API}/tts?lang=${l}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorId: visitorId(), text: spoken, voice: genderRef.current }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((j: { audio?: string } | null) => {
          if (tk !== token.current) return;
          if (!j?.audio) return browserSay(text, l, tk); // cap reached / provider down → browser voice
          window.speechSynthesis?.cancel();
          audio.current?.pause();
          const a = new Audio(`data:audio/wav;base64,${j.audio}`);
          a.playbackRate = rateRef.current;
          audio.current = a;
          a.onended = () => finishSpeaking(tk);
          a.onerror = () => finishSpeaking(tk);
          a.play().catch(() => finishSpeaking(tk));
          speakTimer.current = window.setTimeout(() => {
            a.pause();
            finishSpeaking(tk);
          }, speakTimeoutMs(spoken, rateRef.current) + 8000);
        })
        .catch(() => browserSay(text, l, tk));
      return;
    }
    browserSay(text, l, tk);
  };
  // Stored sample audio: no API call, no cost. Falls back to live voice if the file cannot play.
  const playUrl = (url: string, text: string) => {
    const tk = token.current;
    window.speechSynthesis?.cancel();
    audio.current?.pause();
    lastSpoken.current = speechText(text, session.current.lang);
    go("SPEAK");
    const a = new Audio(url);
    a.playbackRate = rateRef.current;
    audio.current = a;
    a.onended = () => finishSpeaking(tk);
    a.onerror = () => { if (tk === token.current) say(text, session.current.lang); };
    a.play().catch(() => { if (tk === token.current) say(text, session.current.lang); });
    speakTimer.current = window.setTimeout(() => { a.pause(); finishSpeaking(tk); }, 30_000);
  };
  const [previewing, setPreviewing] = useState(false);
  const preview = useRef<HTMLAudioElement | null>(null);
  const listenWelcome = () => {
    const url = clips[b.id]?.[lang]?.[gender];
    if (!url) return;
    if (previewing) { preview.current?.pause(); return setPreviewing(false); }
    preview.current?.pause();
    const a = new Audio(url);
    preview.current = a;
    a.onended = a.onerror = () => setPreviewing(false);
    setPreviewing(true);
    a.play().catch(() => setPreviewing(false));
  };
  const browserSay = (text: string, l: Lang, tk: number) => {
    const voice = "speechSynthesis" in window ? pickVoice(voicesRef.current, l) : null;
    if (!voice) return finishSpeaking(tk); // text only — never a wrong-language voice
    const rate = rateRef.current;
    const spoken = speechText(text, l);
    lastSpoken.current = spoken;
    if (!spoken) return finishSpeaking(tk);
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(spoken);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = rate;
    u.pitch = 1;
    u.onend = () => finishSpeaking(tk);
    u.onerror = () => finishSpeaking(tk);
    if (vmRef.current.s !== "speaking") go("SPEAK");
    window.speechSynthesis.speak(u);
    speakTimer.current = window.setTimeout(
      () => {
        window.speechSynthesis.cancel();
        finishSpeaking(tk);
      },
      speakTimeoutMs(spoken, rate),
    );
  };

  // Live demo session from our server: default 60 s, 2 per visitor per day, one at a time (owner can change/stop it).
  const demo = useRef<{ id: string | null; until: number } | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const [starting, setStarting] = useState(false);
  const tick = useRef<number | null>(null);
  const endRef = useRef<() => void>(() => {});
  const overLimit = () => demo.current !== null && Date.now() > demo.current.until;
  const stopTimer = () => {
    if (tick.current) window.clearInterval(tick.current);
    tick.current = null;
    setLeft(null);
  };
  const openSession = async (): Promise<boolean> => {
    const r = await fetch(`${VOICE_API}/session`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitorId: visitorId() }),
      signal: AbortSignal.timeout(6000),
    }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (r && !r.ok) {
      setNote(
        r.status === 429
          ? "You've used today's free live demos. You can still listen to the samples — or start a free 3-day trial for your own business."
          : r.status === 409
            ? "A live demo is already running in another tab. Close it, or wait a minute."
            : r.status === 503
              ? "The live demo is paused right now — you can still listen to the samples."
              : "Couldn't start the live demo. Please try again.",
      );
      return false;
    }
    const sec = r ? Number(j.seconds) || 60 : 60; // server unreachable → a local 60 s demo (free browser voice only)
    demo.current = { id: r ? String(j.session || "") : null, until: Date.now() + sec * 1000 };
    setLeft(sec);
    if (tick.current) window.clearInterval(tick.current);
    tick.current = window.setInterval(() => {
      const s = Math.max(0, Math.ceil(((demo.current?.until ?? 0) - Date.now()) / 1000));
      setLeft(s);
      if (s <= 0) {
        endRef.current();
        setNote("Demo time is up. Like it? Start a free 3-day trial trained on your own business.");
      }
    }, 1000);
    return true;
  };
  const closeSession = () => {
    stopTimer();
    const d = demo.current;
    demo.current = null;
    if (d?.id)
      fetch(`${VOICE_API}/session/end`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorId: visitorId(), session: d.id }),
      }).catch(() => {});
  };

  const handle = (heard: string) => {
    const text = heard.trim().slice(0, MAX_INPUT);
    if (!text) return;
    if (overLimit()) {
      setNote("Demo time is up. Like it? Start a free 3-day trial trained on your own business.");
      return endRef.current();
    }
    const r = respond(session.current, text, b);
    session.current = r.s;
    if (r.s.lang !== lang) setLangState(r.s.lang);
    if (!r.turn) return; // duplicate final transcript → ignored
    if (r.turn.end) endAfterSpeak.current = true;
    if (r.turn.slower) {
      // "speak slowly" → lower the speech rate now (the slider follows)
      rateRef.current = Math.max(0.8, Math.round((Math.min(rateRef.current, 1) - 0.2) * 10) / 10);
      setRate(rateRef.current);
    }
    go("HEARD");
    const { reply } = r.turn;
    const out = reply.slots ? `${reply.text} ${reply.slots.join(", ")}?` : reply.text;
    // Not understood by the free rule engine → ask the demo AI (sample-business facts only); else the rule reply.
    if (reply.intent === "unknown" && r.s.mode === "business" && aiOnRef.current) {
      const tk = token.current;
      setLines((l) => [...l, { who: "caller", text }]);
      void askAi(text, r.s.lang).then((ai) => {
        if (tk !== token.current) return;
        const final = ai ?? out;
        setLines((l) => [...l, { who: "agent", text: final, link: ai ? undefined : reply.link }]);
        say(final, r.s.lang);
      });
      return;
    }
    setLines((l) => [...l, { who: "caller", text }, { who: "agent", text: out, link: reply.link }]);
    say(out, r.s.lang);
  };
  const askAi = async (text: string, l: Lang): Promise<string | null> => {
    const history = linesRef.current.slice(-4);
    const r = await fetch(`${VOICE_API}/answer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitorId: visitorId(), session: demo.current?.id, industry: b.id, lang: l, text, history }),
      signal: AbortSignal.timeout(9000),
    }).catch(() => null);
    if (r?.status === 429 || r?.status === 503) aiOnRef.current = false; // limit reached / switched off → rule engine only
    const j = r?.ok ? await r.json().catch(() => null) : null;
    return typeof j?.text === "string" && j.text.trim() ? j.text.trim() : null;
  };

  // Microphone: runs ONLY while the machine is "listening"; leaving that state aborts it.
  useEffect(() => {
    if (!micShouldRun(vm)) return;
    const R = recCtor();
    if (!R && sarvamRef.current && canRecord()) return serverListen();
    if (!R) {
      setNote(
        "Voice input isn't supported in this browser — type below (Chrome or Edge work best).",
      );
      go("MUTE");
      return;
    }
    const tk = token.current;
    let heard = false;
    let errored = false;
    const r = new R();
    r.lang = localeOf(lang);
    r.interimResults = true;
    r.continuous = false;
    r.maxAlternatives = 1;
    const silence = window.setTimeout(() => r.stop(), SILENCE_MS);
    r.onresult = (e) => {
      if (tk !== token.current) return;
      let fin = "";
      let mid = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) fin += res[0].transcript;
        else mid += res[0].transcript;
      }
      setInterim(mid);
      if (fin.trim() && isEcho(fin, lastSpoken.current)) {
        // our own voice came back through the mic → ignore it and keep listening
        setInterim("");
        retries.current = 0;
        return;
      }
      if (fin.trim()) {
        heard = true;
        retries.current = 0;
        setInterim("");
        handle(fin);
      }
    };
    r.onerror = (e) => {
      if (tk !== token.current || e.error === "aborted") return;
      errored = true;
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        setNote("Microphone permission was blocked. Allow it in the address bar, or type below.");
        go("ERROR");
      } else if (e.error === "language-not-supported") {
        setNote("This browser can't recognise this language. Try English, or type below.");
        go("ERROR");
      } else if (e.error === "no-speech" || e.error === "network") {
        errored = false; // handled by onend retry logic
        if (e.error === "network") setNote("Network problem with voice input — retrying…");
      } else {
        setNote(`Voice input unavailable (${e.error}). You can type below.`);
        go("ERROR");
      }
    };
    r.onend = () => {
      window.clearTimeout(silence);
      setInterim("");
      if (tk !== token.current || heard || errored) return;
      if (!micShouldRun(vmRef.current)) return;
      if (retries.current < MAX_RETRIES) {
        retries.current++;
        // restart by re-entering "listening" (fresh recogniser)
        vmRef.current = { ...vmRef.current };
        setVm(vmRef.current);
      } else {
        retries.current = 0;
        setNote("I didn't hear anything, so the mic is paused. Check that your microphone is not muted, then tap Unmute.");
        go("NO_SPEECH");
      }
    };
    // Open the mic a moment after speaking ends, so the speaker's echo isn't recorded.
    const opener = window.setTimeout(() => {
      try {
        r.start();
      } catch {
        setNote("Couldn't start the microphone. Type below instead.");
        go("ERROR");
      }
    }, MIC_DELAY_MS);
    return () => {
      window.clearTimeout(opener);
      window.clearTimeout(silence);
      r.onresult = null;
      r.onerror = null;
      r.onend = null;
      try {
        r.abort();
      } catch {
        /* already stopped */
      }
    };
  }, [vm, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  // Record one utterance → our server (Sarvam STT) → text. Stops by itself after ~1.4 s of silence (max 10 s);
  // a silent recording is never uploaded (no cost). Returns the cleanup for the mic effect.
  const serverListen = () => {
    const tk = token.current;
    let stream: MediaStream | null = null, ctx: AudioContext | null = null, rec: MediaRecorder | null = null;
    let raf = 0, stopped = false;
    const timers: number[] = [];
    const release = () => {
      cancelAnimationFrame(raf);
      timers.forEach((t) => window.clearTimeout(t));
      stream?.getTracks().forEach((t) => t.stop());
      ctx?.close().catch(() => {});
    };
    const retryOrPause = () => {
      if (tk !== token.current) return;
      if (retries.current < MAX_RETRIES) {
        retries.current++;
        go("SPOKEN"); // processing → listening: listen again
      } else {
        retries.current = 0;
        go("SPOKEN");
        setNote("I didn't hear anything, so the mic is paused. Check that your microphone is not muted, then tap Unmute.");
        go("NO_SPEECH");
      }
    };
    const upload = async (blob: Blob, sec: number) => {
      const l = session.current.lang;
      const r = await fetch(`${VOICE_API}/stt?lang=${l}&sec=${Math.ceil(sec)}&visitorId=${visitorId()}`, {
        method: "POST",
        headers: { "Content-Type": blob.type || "audio/webm" },
        body: blob,
      }).catch(() => null);
      if (tk !== token.current) return;
      const j = r ? await r.json().catch(() => ({})) : {};
      if (r?.ok && j.text) {
        retries.current = 0;
        if (isEcho(j.text, lastSpoken.current)) return go("SPOKEN");
        setInterim("");
        return handle(j.text);
      }
      if (r && (r.status === 429 || r.status === 503)) {
        setNote("Voice input limit reached for today — please type below.");
        go("SPOKEN");
        return go("MUTE");
      }
      if (!r) setNote("Network problem with voice input — please try again or type below.");
      retryOrPause();
    };
    const opener = window.setTimeout(async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      } catch {
        if (tk !== token.current) return;
        setNote("Microphone permission was blocked. Allow it in the browser settings, or type below.");
        return go("ERROR");
      }
      if (tk !== token.current || stopped) return release();
      const chunks: Blob[] = [];
      rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      const t0 = Date.now();
      let heardAt = 0, peak = 0;
      rec.onstop = () => {
        release();
        if (tk !== token.current || stopped) return;
        go("HEARD"); // shows "Processing"
        if (peak < 0.02) return retryOrPause(); // nothing said → nothing sent (no cost)
        void upload(new Blob(chunks, { type: rec?.mimeType || "audio/webm" }), (Date.now() - t0) / 1000);
      };
      rec.start();
      try {
        ctx = new AudioContext();
        const an = ctx.createAnalyser();
        an.fftSize = 1024;
        ctx.createMediaStreamSource(stream).connect(an);
        const buf = new Float32Array(an.fftSize);
        const tick = () => {
          an.getFloatTimeDomainData(buf);
          let sum = 0;
          for (const v of buf) sum += v * v;
          const rms = Math.sqrt(sum / buf.length);
          peak = Math.max(peak, rms);
          const now = Date.now();
          if (rms > 0.02) heardAt = now;
          const quietAfterSpeech = heardAt && now - heardAt > 1400;
          const noSpeech = !heardAt && now - t0 > SILENCE_MS;
          if ((quietAfterSpeech || noSpeech || now - t0 > 10_000) && rec?.state === "recording") return rec.stop();
          raf = requestAnimationFrame(tick);
        };
        tick();
      } catch {
        timers.push(window.setTimeout(() => rec?.state === "recording" && rec.stop(), 6000)); // no analyser: fixed 6 s clip
      }
    }, MIC_DELAY_MS);
    return () => {
      // the state left "listening" (we moved to processing, or the user muted / ended): close the mic.
      window.clearTimeout(opener);
      if (rec?.state === "recording") {
        stopped = true; // muted / ended / typed meanwhile → drop the clip (a finished clip already stopped itself)
        rec.stop();
      } else release();
    };
  };

  const start = async () => {
    if (starting) return; // rapid clicks → one request
    setNote("");
    setStarting(true);
    const ok = await openSession();
    setStarting(false);
    if (!ok) return;
    token.current++;
    retries.current = 0;
    preview.current?.pause();
    setPreviewing(false);
    go("START");
    if (!support.rec && !(sarvam && canRecord()))
      setNote(
        "Voice input isn't supported in this browser — type below (Chrome or Edge work best).",
      );
    if (!lines.length) {
      const og = opening(session.current, b);
      const l0 = session.current.lang;
      const clip = session.current.mode === "business" ? clipsRef.current[b.id]?.[l0] : undefined;
      const w = session.current.mode === "business" ? (clip?.text ?? welcomeFor(b, l0)) : null;
      const g = w ? { ...og, text: w } : og;
      setLines([{ who: "agent", text: g.text }]);
      go("HEARD"); // stop the mic while greeting
      const url = clip?.[genderRef.current];
      if (url) playUrl(url, g.text);
      else say(g.text, l0);
    }
  };
  const showSample = () => {
    if (sample) return setSample(null);
    let ss: Session = newSession("business", lang, true);
    const out: Line[] = [{ who: "agent", text: clips[b.id]?.[lang]?.text ?? welcomeFor(b, lang) ?? opening(ss, b).text }];
    let at = Date.now();
    for (const q of sampleQuestions(lang)) {
      const r = respond(ss, q, b, (at += 5000));
      ss = r.s;
      const rp = r.turn?.reply;
      const opts = rp?.slots?.length ? `\n• ${rp.slots.slice(0, 4).join("\n• ")}` : "";
      if (rp) out.push({ who: "caller", text: q }, { who: "agent", text: rp.text + opts });
    }
    setSample(out);
  };
  const end = () => {
    token.current++;
    if (speakTimer.current) window.clearTimeout(speakTimer.current);
    window.speechSynthesis?.cancel();
    audio.current?.pause();
    setInterim("");
    closeSession();
    go("END");
  };
  endRef.current = end;
  useEffect(() => () => closeSession(), []); // eslint-disable-line react-hooks/exhaustive-deps -- leaving the page frees the session
  const stopSpeaking = () => {
    window.speechSynthesis?.cancel();
    audio.current?.pause();
    finishSpeaking(token.current);
  };
  const chooseLang = (l: Lang) => {
    session.current = setLang(session.current, l);
    setLangState(l);
    setSample(null);
    setNote("");
  };
  const chooseMode = (m: Mode) => {
    setMode(m);
    reset(m);
  };

  const active = vm.active;
  const st = STATUS[vm.s];
  const btn =
    "inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs text-zinc-200 hover:bg-white/5 disabled:opacity-40";

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,380px)_1fr]">
      <div className="rounded-3xl border border-white/5 bg-surface p-6 text-center">
        <div
          className="mb-3 inline-flex rounded-full border border-white/10 p-0.5 text-xs"
          role="group"
          aria-label="Who answers"
        >
          {(
            [
              ["business", "Sample business"],
              ["vai", "Our AI sales assistant"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => chooseMode(id)}
              aria-pressed={mode === id}
              className={`rounded-full px-3 py-1 ${mode === id ? "bg-white/10 text-white" : "text-zinc-400"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="text-sm text-zinc-400">Calling (browser demo)</p>
        <p className="mt-1 text-lg font-semibold">
          {mode === "vai" ? "🤖 Visionary AI Automations" : `${b.emoji} ${b.business}`}
        </p>
        <div className="mt-4 flex justify-center gap-1.5" role="group" aria-label="Language">
          {LANGS.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => chooseLang(l.id)}
              aria-pressed={lang === l.id}
              className={`rounded-full px-3 py-1 text-xs ${lang === l.id ? "bg-accent-cyan text-canvas" : "border border-white/10 text-zinc-300"}`}
            >
              {l.label}
            </button>
          ))}
        </div>
        <div className="mt-2 flex justify-center gap-1.5" role="group" aria-label="Voice">
          {VOICE_GENDERS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGender(g.id)}
              aria-pressed={gender === g.id}
              className={`rounded-full px-3 py-1 text-xs ${gender === g.id ? "bg-white/10 text-white" : "border border-white/10 text-zinc-400"}`}
            >
              {g.label[lang]}
            </button>
          ))}
        </div>
        {mode === "business" && !active && clips[b.id]?.[lang]?.[gender] && (
          <button type="button" onClick={listenWelcome} className="mt-2 mr-3 text-xs text-accent-cyan underline-offset-2 hover:underline">
            {previewing ? "⏹ Stop" : "🔊 Listen to the welcome"}
          </button>
        )}
        {mode === "business" && (
          <button type="button" onClick={showSample} className="mt-2 text-xs text-accent-cyan underline-offset-2 hover:underline">
            {sample ? "Hide sample conversation" : "📄 See a sample conversation"}
          </button>
        )}
        {sample && mode === "business" && (
          <div className="mx-auto mt-2 max-w-md space-y-1.5 rounded-2xl border border-white/10 bg-white/5 p-3 text-left text-xs">
            {sample.map((l, i) => (
              <p key={i} className={l.who === "caller" ? "text-zinc-300" : "text-white"}>
                <span className="font-semibold">{l.who === "caller" ? "Caller: " : "AI: "}</span>
                <span className="whitespace-pre-line">{l.text}</span>
              </p>
            ))}
          </div>
        )}
        {!canSpeak && (!support.tts || voices.length > 0) && (
          <p className="mt-2 text-[11px] leading-relaxed text-amber-300">
            No {LANGS.find((l) => l.id === lang)?.label} voice on this device — replies show as
            text.
            {lang !== "en" && (
              <>
                {" "}
                To hear it: Android → Settings → Text-to-speech → Google → install{" "}
                {lang === "te" ? "Telugu" : "Hindi"}; Windows → Settings → Time &amp; language →
                Speech → add {lang === "te" ? "Telugu" : "Hindi"}; or open this page in Chrome / Edge.
              </>
            )}
          </p>
        )}

        <button
          type="button"
          onClick={active ? end : () => void start()}
          disabled={starting}
          aria-label={active ? "End conversation" : "Start voice conversation"}
          className={`mx-auto mt-5 flex size-24 items-center justify-center rounded-full text-white shadow-xl transition ${active ? "bg-rose-500 hover:bg-rose-600" : "bg-[#25D366] hover:scale-105"} ${vm.s === "listening" ? "animate-pulse" : ""}`}
        >
          {active ? <PhoneOff className="size-9" /> : <Mic className="size-9" />}
        </button>
        <p className="mt-2 text-xs text-zinc-400">
          {active ? "Tap to end" : "Tap to start talking"}
        </p>
        <p
          className={`mx-auto mt-2 w-fit rounded-full px-3 py-1 text-xs font-medium ${st.cls}`}
          role="status"
          aria-live="polite"
        >
          {st.label}
          {active && left !== null && ` · ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")} left`}
        </p>

        <div className="mt-4 flex flex-wrap justify-center gap-1.5">
          <button
            type="button"
            className={btn}
            disabled={vm.s !== "speaking"}
            onClick={stopSpeaking}
          >
            <VolumeX className="size-3.5" /> Stop speaking
          </button>
          <button
            type="button"
            className={btn}
            disabled={!active}
            onClick={() => go(vm.muted ? "UNMUTE" : "MUTE")}
            aria-pressed={vm.muted}
          >
            {vm.muted ? <Mic className="size-3.5" /> : <MicOff className="size-3.5" />}
            {vm.muted ? "Unmute" : "Mute mic"}
          </button>
          {vm.s === "error" && (
            <button type="button" className={btn} onClick={() => (active ? go("RETRY") : start())}>
              <RotateCcw className="size-3.5" /> Retry
            </button>
          )}
          <button type="button" className={btn} onClick={() => reset()} disabled={!lines.length}>
            <Trash2 className="size-3.5" /> Clear
          </button>
        </div>
        <label className="mt-3 flex items-center justify-center gap-2 text-[11px] text-zinc-500">
          Speed
          <input
            type="range"
            min={0.8}
            max={1.2}
            step={0.1}
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            aria-label="Speaking speed"
            className="w-24 accent-cyan-400"
          />
          {rate.toFixed(1)}×
        </label>

        {note && <p className="mt-3 text-xs text-amber-300">{note}</p>}
        {!support.tts && (
          <p className="mt-2 text-xs text-zinc-500">
            Spoken replies aren't supported here; replies show as text.
          </p>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handle(typed);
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
          Not a phone call. Rule-based demo: your voice is recognised in your browser and is not
          recorded or stored by us.{" "}
          {sarvam
            ? "Replies are read aloud with a natural Indian AI voice (only the reply text goes to our voice provider)."
            : "Replies use your browser's built-in voice."}
        </p>
      </div>
      <div className="rounded-3xl border border-white/5 bg-surface p-6">
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <Volume2 className="size-4 text-accent-cyan" /> Live transcript
        </h2>
        <div className="mt-3 max-h-[460px] space-y-2 overflow-y-auto text-sm" aria-live="polite">
          {lines.length === 0 && (
            <p className="text-zinc-500">
              {mode === "vai"
                ? "Tap the mic and ask about WhatsApp AI, voice agents, websites, CRM, prices or a demo — in English, తెలుగు or हिन्दी."
                : "Tap the mic and ask about prices, timings, location or booking — in English, తెలుగు or हिन्दी."}
            </p>
          )}
          {lines.map((l, i) => (
            <p
              key={i}
              className={`whitespace-pre-line ${l.who === "agent" ? "text-zinc-100" : "text-accent-cyan"}`}
            >
              <span className="text-xs uppercase tracking-wide text-zinc-500">
                {l.who === "agent" ? "AI agent" : "Caller"}:{" "}
              </span>
              {l.text}
              {l.link && (
                <a
                  href={l.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-1 text-accent-cyan underline"
                >
                  {l.link.replace(/^https?:\/\//, "")}
                </a>
              )}
            </p>
          ))}
          {interim && <p className="italic text-zinc-500">Caller: {interim}…</p>}
        </div>
      </div>
    </div>
  );
}
