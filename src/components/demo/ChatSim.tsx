import { useEffect, useRef, useState } from "react";
import { Send, CheckCheck, MessageCircle, X } from "lucide-react";
import { MAX_INPUT, type EngineReply } from "@/lib/demo/faqEngine";
import type { Industry } from "@/lib/demo/industries";
import { LANGS, type Lang } from "@/lib/demo/lang";
import {
  newSession,
  opening,
  pickSlot as pickSlotTurn,
  respond,
  setLang,
  type Mode,
  type Session,
  type Turn,
} from "@/lib/demo/session";
import {
  DEMO_MSG_LIMIT,
  DEMO_WARN_AT,
  INVITE_CTA,
  INVITE_DISMISS,
  INVITE_TEXT,
  inviteReason,
  isMeaningful,
  limitNote,
  trialHref,
} from "@/lib/demo/trialInvite";
import { useLang } from "@/i18n";

type Msg = {
  from: "user" | "bot" | "system" | "invite";
  text: string;
  quick?: string[];
  slots?: string[];
  link?: string;
};

/** Chat flow shared by the WhatsApp and website-chatbot demos. Session-only state, no network. */
function useChat(b: Industry) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const [mode, setModeState] = useState<Mode>("business");
  const [lang, setLangState] = useState<Lang>("en");
  const session = useRef<Session>(newSession());
  const sent = useRef(0);
  const meaningful = useRef(0);
  const invite = useRef({ shown: false, dismissed: false });
  useEffect(() => {
    try {
      const v = JSON.parse(sessionStorage.getItem("vai_demo_invite") || "{}");
      invite.current = { shown: !!v.shown, dismissed: !!v.dismissed };
    } catch {
      /* private mode: in-memory only */
    }
  }, []);
  const saveInvite = () => {
    try {
      sessionStorage.setItem("vai_demo_invite", JSON.stringify(invite.current));
    } catch {
      /* ignore */
    }
  };
  /** Adds a message after every queued bot reply (never interrupts an answer). */
  const after = (msg: Msg) => {
    const id = window.setTimeout(
      () => {
        timers.current = timers.current.filter((t) => t !== id);
        setMsgs((m) => [...m, msg]);
      },
      Math.max(0, nextAt.current - Date.now()) + 400,
    );
    timers.current.push(id);
  };
  // Replies are queued (never dropped): each one appears 650 ms after the previous reply.
  const timers = useRef<number[]>([]);
  const nextAt = useRef(0);
  const pending = useRef(0);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    pending.current = 0;
    nextAt.current = 0;
  };
  const restart = (m: Mode) => {
    clearTimers();
    session.current = newSession(m, session.current.lang, session.current.langLocked);
    setMsgs([{ from: "bot", ...opening(session.current, b) }]);
    setTyping(false);
  };

  useEffect(() => {
    restart(mode);
    return clearTimers;
  }, [b]); // eslint-disable-line react-hooks/exhaustive-deps

  const botSay = (r: Pick<EngineReply, "text" | "quick" | "slots" | "link">, note?: string) => {
    setTyping(true);
    pending.current++;
    const now = Date.now();
    nextAt.current = Math.max(now, nextAt.current) + 650;
    const id = window.setTimeout(() => {
      timers.current = timers.current.filter((t) => t !== id);
      pending.current = Math.max(0, pending.current - 1);
      if (!pending.current) setTyping(false);
      setMsgs((m) => [
        ...m,
        { from: "bot", text: r.text, quick: r.quick, slots: r.slots, link: r.link },
        ...(note ? [{ from: "system" as const, text: note }] : []),
      ]);
    }, nextAt.current - now);
    timers.current.push(id);
  };
  const play = (turn: Turn | null) => {
    if (turn) botSay(turn.reply, turn.note);
  };

  const send = (raw: string) => {
    const text = raw.trim().slice(0, MAX_INPUT);
    if (!text) return;
    const l = session.current.lang;
    if (sent.current >= DEMO_MSG_LIMIT) {
      setMsgs((m) => [...m, { from: "system", text: limitNote(l, 0) }]);
      return;
    }
    sent.current++;
    setMsgs((m) => [...m, { from: "user", text }]);
    const r = respond(session.current, text, b);
    session.current = r.s;
    setLangState(r.s.lang);
    play(r.turn);
    const intent = r.turn?.reply.intent || "unknown";
    if (isMeaningful(intent)) meaningful.current++;
    const left = DEMO_MSG_LIMIT - sent.current;
    if (sent.current >= DEMO_WARN_AT) after({ from: "system", text: limitNote(r.s.lang, left) });
    const why = inviteReason({ sent: sent.current, meaningful: meaningful.current, intent, text, ...invite.current });
    if (why) {
      invite.current.shown = true;
      saveInvite();
      after({ from: "invite", text: INVITE_TEXT[r.s.lang] });
    }
  };
  const dismissInvite = () => {
    invite.current.dismissed = true;
    saveInvite();
    setMsgs((m) => m.filter((x) => x.from !== "invite"));
  };

  const pickSlot = (slot: string) => {
    setMsgs((m) => [...m, { from: "user", text: slot }]);
    const r = pickSlotTurn(session.current, slot, b);
    session.current = r.s;
    play(r.turn);
  };

  const chooseLang = (l: Lang) => {
    session.current = setLang(session.current, l);
    setLangState(l);
  };
  const chooseMode = (m: Mode) => {
    setModeState(m);
    restart(m);
  };

  return { msgs, typing, send, pickSlot, lang, chooseLang, mode, chooseMode, dismissInvite };
}

/** Language + "who answers" switches shown above each chat demo. */
function ChatControls({
  lang,
  onLang,
  mode,
  onMode,
}: {
  lang: Lang;
  onLang: (l: Lang) => void;
  mode: Mode;
  onMode: (m: Mode) => void;
}) {
  const pill = (on: boolean) =>
    `rounded-full px-2.5 py-1 ${on ? "bg-white/10 text-white" : "text-zinc-400 hover:text-zinc-200"}`;
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
      <div
        className="inline-flex rounded-full border border-white/10 p-0.5"
        role="group"
        aria-label="Who answers"
      >
        <button
          type="button"
          aria-pressed={mode === "business"}
          className={pill(mode === "business")}
          onClick={() => onMode("business")}
        >
          Sample business
        </button>
        <button
          type="button"
          aria-pressed={mode === "vai"}
          className={pill(mode === "vai")}
          onClick={() => onMode("vai")}
        >
          Our AI sales assistant
        </button>
      </div>
      <div
        className="inline-flex rounded-full border border-white/10 p-0.5"
        role="group"
        aria-label="Reply language"
      >
        {LANGS.map((l) => (
          <button
            key={l.id}
            type="button"
            aria-pressed={lang === l.id}
            className={pill(lang === l.id)}
            onClick={() => onLang(l.id)}
          >
            {l.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function Bubbles({
  msgs,
  typing,
  onQuick,
  onSlot,
  theme,
  industry,
  chatLang,
  onDismiss,
}: {
  msgs: Msg[];
  typing: boolean;
  onQuick: (q: string) => void;
  onSlot: (s: string) => void;
  theme: "wa" | "web";
  industry: string;
  chatLang: Lang;
  onDismiss: () => void;
}) {
  const siteLang = useLang();
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // scroll only the chat box, never the page
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [msgs, typing]);
  const last = msgs.length - 1;
  return (
    <div ref={box} className="flex-1 space-y-2 overflow-y-auto p-3" aria-live="polite">
      {msgs.map((m, i) =>
        m.from === "invite" ? (
          <div
            key={i}
            role="note"
            className="mx-auto max-w-[92%] rounded-2xl border border-accent-cyan/30 bg-accent-cyan/10 p-3 text-xs text-zinc-200"
          >
            <p>{m.text}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <a
                href={trialHref(industry, siteLang)}
                className="rounded-full bg-[#25D366] px-3 py-1.5 font-semibold text-white hover:bg-[#20BF5B]"
              >
                {INVITE_CTA[chatLang]}
              </a>
              <button
                type="button"
                onClick={onDismiss}
                className="rounded-full px-2 py-1 text-zinc-400 hover:text-zinc-200"
              >
                {INVITE_DISMISS[chatLang]}
              </button>
            </div>
          </div>
        ) : m.from === "system" ? (
          <p
            key={i}
            className="mx-auto w-fit rounded-md bg-amber-400/15 px-2 py-1 text-center text-[11px] text-amber-200"
          >
            {m.text}
          </p>
        ) : (
          <div key={i} className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3 py-2 text-sm shadow ${
                m.from === "user"
                  ? theme === "wa"
                    ? "rounded-tr-sm bg-[#005c4b] text-white"
                    : "rounded-tr-sm bg-accent-blue text-white"
                  : theme === "wa"
                    ? "rounded-tl-sm bg-[#202c33] text-zinc-100"
                    : "rounded-tl-sm bg-white text-zinc-800"
              }`}
            >
              {m.text}
              {m.link && (
                <a
                  href={m.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 block break-all text-xs font-medium underline opacity-90"
                >
                  {m.link.replace(/^https?:\/\//, "")}
                </a>
              )}
              {m.from === "user" && theme === "wa" && (
                <CheckCheck className="ml-1 inline size-3.5 text-sky-300" />
              )}
              {i === last && m.slots && (
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  {m.slots.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => onSlot(s)}
                      className="rounded-lg border border-current/20 bg-black/10 px-2 py-1.5 text-xs font-medium hover:bg-black/20"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ),
      )}
      {typing && <p className="text-xs text-zinc-400">typing…</p>}
      {msgs[last]?.quick && !typing && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {msgs[last].quick!.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => onQuick(q)}
              className="rounded-full border border-accent-cyan/40 px-3 py-1 text-xs text-accent-cyan hover:bg-accent-cyan/10"
            >
              {q}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Composer({ onSend, dark }: { onSend: (t: string) => void; dark: boolean }) {
  const [v, setV] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSend(v);
        setV("");
      }}
      className={`flex items-center gap-2 p-2 ${dark ? "bg-[#202c33]" : "border-t bg-white"}`}
    >
      <input
        value={v}
        onChange={(e) => setV(e.target.value)}
        maxLength={MAX_INPUT}
        placeholder="Type a message… e.g. price, timings, book"
        aria-label="Message"
        className={`flex-1 rounded-full px-4 py-2 text-sm focus:outline-none ${dark ? "bg-[#2a3942] text-white placeholder:text-zinc-400" : "bg-zinc-100 text-zinc-800"}`}
      />
      <button
        type="submit"
        aria-label="Send"
        className="inline-flex size-9 items-center justify-center rounded-full bg-[#00a884] text-white"
      >
        <Send className="size-4" />
      </button>
    </form>
  );
}

export function WhatsAppSim({ b }: { b: Industry }) {
  const { msgs, typing, send, pickSlot, lang, chooseLang, mode, chooseMode, dismissInvite } =
    useChat(b);
  const title = mode === "vai" ? "Visionary AI Automations" : b.business;
  return (
    <div>
      <ChatControls lang={lang} onLang={chooseLang} mode={mode} onMode={chooseMode} />
      <div className="grid gap-6 md:grid-cols-[minmax(0,380px)_1fr]">
        <div className="mx-auto flex h-[560px] w-full max-w-[380px] flex-col overflow-hidden rounded-[2rem] border-4 border-zinc-800 bg-[#0b141a] shadow-2xl">
          <div className="flex items-center gap-3 bg-[#202c33] px-4 py-3">
            <span
              className="flex size-9 items-center justify-center rounded-full text-lg"
              style={{ background: b.color }}
            >
              {mode === "vai" ? "🤖" : b.emoji}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{title}</p>
              <p className="text-[11px] text-emerald-300">
                {typing ? "typing…" : "online · AI assistant (demo)"}
              </p>
            </div>
          </div>
          <Bubbles
            msgs={msgs}
            typing={typing}
            onQuick={send}
            onSlot={pickSlot}
            theme="wa"
            industry={b.label}
            chatLang={lang}
            onDismiss={dismissInvite}
          />
          <Composer onSend={send} dark />
        </div>
        <Tips b={b} mode={mode} />
      </div>
    </div>
  );
}

export function WebChatSim({ b }: { b: Industry }) {
  const { msgs, typing, send, pickSlot, lang, chooseLang, mode, chooseMode, dismissInvite } =
    useChat(b);
  const [open, setOpen] = useState(true);
  return (
    <div>
      <ChatControls lang={lang} onLang={chooseLang} mode={mode} onMode={chooseMode} />
      <div className="relative h-[600px] overflow-hidden rounded-3xl border border-white/10 bg-white">
        <div className="h-full overflow-hidden p-6 text-zinc-800">
          <div className="flex items-center justify-between border-b pb-3">
            <p className="font-semibold" style={{ color: b.color }}>
              {b.emoji} {b.business}
            </p>
            <div className="hidden gap-4 text-xs text-zinc-500 sm:flex">
              <span>Home</span>
              <span>Services</span>
              <span>Contact</span>
            </div>
          </div>
          <h3 className="mt-10 max-w-md text-3xl font-bold">
            Sample website for {b.label.toLowerCase()} businesses
          </h3>
          <p className="mt-3 max-w-md text-sm text-zinc-500">
            {b.location} · {b.timings}
          </p>
          <div className="mt-6 grid max-w-md grid-cols-2 gap-2 text-sm">
            {b.services.map((s) => (
              <div key={s.name} className="rounded-xl bg-zinc-100 p-3">
                <p className="font-medium">{s.name}</p>
                <p className="text-zinc-500">{s.price}</p>
              </div>
            ))}
          </div>
        </div>
        {open ? (
          <div className="absolute bottom-4 right-4 flex h-[440px] w-[min(340px,calc(100%-2rem))] flex-col overflow-hidden rounded-2xl bg-zinc-50 shadow-2xl ring-1 ring-black/10">
            <div
              className="flex items-center justify-between px-4 py-3 text-white"
              style={{ background: b.color }}
            >
              <p className="text-sm font-semibold">Chat with us · AI (demo)</p>
              <button type="button" aria-label="Close chat" onClick={() => setOpen(false)}>
                <X className="size-4" />
              </button>
            </div>
            <Bubbles
            msgs={msgs}
            typing={typing}
            onQuick={send}
            onSlot={pickSlot}
            theme="web"
            industry={b.label}
            chatLang={lang}
            onDismiss={dismissInvite}
          />
            <Composer onSend={send} dark={false} />
          </div>
        ) : (
          <button
            type="button"
            aria-label="Open chat"
            onClick={() => setOpen(true)}
            className="absolute bottom-4 right-4 inline-flex size-14 items-center justify-center rounded-full text-white shadow-xl"
            style={{ background: b.color }}
          >
            <MessageCircle className="size-6" />
          </button>
        )}
      </div>
    </div>
  );
}

function Tips({ b, mode }: { b: Industry; mode: Mode }) {
  if (mode === "vai")
    return (
      <div className="rounded-3xl border border-white/5 bg-surface p-6 text-sm text-zinc-300">
        <h2 className="text-base font-semibold text-white">Try asking</h2>
        <ul className="mt-3 space-y-1.5">
          <li>• "I need a WhatsApp bot for my clinic"</li>
          <li>• "మా బిజినెస్‌కి WhatsApp AI కావాలి"</li>
          <li>• "मुझे CRM चाहिए"</li>
          <li>• "voice agent price entha?"</li>
          <li>• "Show me the website demo" / "free trial"</li>
          <li>• "Talk to your team"</li>
        </ul>
        <p className="mt-4 text-xs text-zinc-500">
          Rule-based preview of our sales assistant: it answers only from our published services and
          prices, asks one question at a time and never guesses. Nothing you type is stored or sent.
        </p>
      </div>
    );
  return (
    <div className="rounded-3xl border border-white/5 bg-surface p-6 text-sm text-zinc-300">
      <h2 className="text-base font-semibold text-white">Try asking</h2>
      <ul className="mt-3 space-y-1.5">
        <li>• "What are your prices?" / "entha?" / "kitna?"</li>
        <li>• "{b.services[1].name} price"</li>
        <li>• "{b.faqs[0].q}"</li>
        <li>• "Book a slot" → pick a time → give a name</li>
        <li>• "Talk to staff" (human handover)</li>
        <li>• In Telugu or Hindi: "ధర ఎంత?" / "कितना है?" / "rate entha?"</li>
        <li>• Something it doesn't know — it says so instead of guessing</li>
      </ul>
      <p className="mt-4 text-xs text-zinc-500">
        This simulator answers only from the sample business data using simple matching in your
        browser. The real assistant uses AI trained on your business and runs on your WhatsApp
        number.
      </p>
    </div>
  );
}
