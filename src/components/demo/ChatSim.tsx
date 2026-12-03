import { useEffect, useRef, useState } from "react";
import { Send, CheckCheck, MessageCircle, X } from "lucide-react";
import { answer, greeting, MAX_INPUT, type EngineReply } from "@/lib/demo/faqEngine";
import type { Industry } from "@/lib/demo/industries";

type Msg = { from: "user" | "bot" | "system"; text: string; quick?: string[]; slots?: string[] };

/** Chat flow shared by the WhatsApp and website-chatbot demos. Session-only state, no network. */
function useChat(b: Industry) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const [awaitName, setAwaitName] = useState<string | null>(null); // slot waiting for a name
  // Replies are queued (never dropped): each one appears 650 ms after the previous reply.
  const timers = useRef<number[]>([]);
  const nextAt = useRef(0);
  const pending = useRef(0);

  useEffect(() => {
    const g = greeting(b);
    setMsgs([{ from: "bot", ...g }]);
    setAwaitName(null);
    setTyping(false);
    return () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
      pending.current = 0;
      nextAt.current = 0;
    };
  }, [b]);

  const botSay = (r: Pick<Msg, "text" | "quick" | "slots">, note?: string) => {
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
        { from: "bot", ...r },
        ...(note ? [{ from: "system" as const, text: note }] : []),
      ]);
    }, nextAt.current - now);
    timers.current.push(id);
  };

  const send = (raw: string) => {
    const text = raw.trim().slice(0, MAX_INPUT);
    if (!text) return;
    setMsgs((m) => [...m, { from: "user", text }]);
    if (awaitName) {
      const name = text.slice(0, 40);
      setAwaitName(null);
      botSay(
        {
          text: `✅ Booked! ${name}, your slot is ${awaitName} at ${b.business}.
You'll get a reminder 2 hours before. (Simulation — no real booking was made.)`,
          quick: ["Location", "Thanks"],
        },
        `Lead captured → CRM: ${name} · ${awaitName} · source: chat (sample)`,
      );
      return;
    }
    const r: EngineReply = answer(text, b);
    botSay(
      r,
      r.intent === "human" ? "Team alert sent → staff takes over this chat (preview)" : undefined,
    );
  };

  const pickSlot = (slot: string) => {
    setMsgs((m) => [...m, { from: "user", text: slot }]);
    setAwaitName(slot);
    botSay({ text: `Great choice — ${slot}. May I have your name to confirm?` });
  };

  return { msgs, typing, send, pickSlot };
}

function Bubbles({
  msgs,
  typing,
  onQuick,
  onSlot,
  theme,
}: {
  msgs: Msg[];
  typing: boolean;
  onQuick: (q: string) => void;
  onSlot: (s: string) => void;
  theme: "wa" | "web";
}) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // scroll only the chat box, never the page
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [msgs, typing]);
  const last = msgs.length - 1;
  return (
    <div ref={box} className="flex-1 space-y-2 overflow-y-auto p-3" aria-live="polite">
      {msgs.map((m, i) =>
        m.from === "system" ? (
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
  const { msgs, typing, send, pickSlot } = useChat(b);
  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,380px)_1fr]">
      <div className="mx-auto flex h-[560px] w-full max-w-[380px] flex-col overflow-hidden rounded-[2rem] border-4 border-zinc-800 bg-[#0b141a] shadow-2xl">
        <div className="flex items-center gap-3 bg-[#202c33] px-4 py-3">
          <span
            className="flex size-9 items-center justify-center rounded-full text-lg"
            style={{ background: b.color }}
          >
            {b.emoji}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{b.business}</p>
            <p className="text-[11px] text-emerald-300">
              {typing ? "typing…" : "online · AI assistant (demo)"}
            </p>
          </div>
        </div>
        <Bubbles msgs={msgs} typing={typing} onQuick={send} onSlot={pickSlot} theme="wa" />
        <Composer onSend={send} dark />
      </div>
      <Tips b={b} />
    </div>
  );
}

export function WebChatSim({ b }: { b: Industry }) {
  const { msgs, typing, send, pickSlot } = useChat(b);
  const [open, setOpen] = useState(true);
  return (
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
          <Bubbles msgs={msgs} typing={typing} onQuick={send} onSlot={pickSlot} theme="web" />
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
  );
}

function Tips({ b }: { b: Industry }) {
  return (
    <div className="rounded-3xl border border-white/5 bg-surface p-6 text-sm text-zinc-300">
      <h2 className="text-base font-semibold text-white">Try asking</h2>
      <ul className="mt-3 space-y-1.5">
        <li>• "What are your prices?" / "entha?" / "kitna?"</li>
        <li>• "{b.services[1].name} price"</li>
        <li>• "{b.faqs[0].q}"</li>
        <li>• "Book a slot" → pick a time → give a name</li>
        <li>• "Talk to staff" (human handover)</li>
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
