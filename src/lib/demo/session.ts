// One conversation session shared by the chat and voice demos (browser memory only — nothing is stored or sent).
// Adds what the single-message engines can't do: language choice, context (booking slot → name),
// duplicate-input protection, clarification → human handover, and the Visionary AI sales mode.
import type { Industry } from "./industries";
import { answer, detectIntent, greeting, texts, MAX_INPUT, type EngineReply } from "./faqEngine.ts";
import { canonical, detectScript, normalise, type Lang } from "./lang.ts";
import { newVaiCtx, vaiAnswer, vaiGreeting, type VaiCtx } from "./vaiServices.ts";

export type Mode = "business" | "vai";
export interface Session {
  mode: Mode;
  lang: Lang;
  langLocked: boolean; // the visitor picked a language by hand → don't auto-switch
  awaitSlot: boolean; // slots were offered
  awaitName: string | null; // slot chosen, waiting for the name
  unknowns: number;
  last: { text: string; at: number } | null;
  vai: VaiCtx;
}
export interface Turn {
  reply: EngineReply;
  note?: string; // system note shown in the demo (e.g. "Lead captured → CRM (sample)")
}

export const DUPLICATE_MS = 2500;

export const newSession = (
  mode: Mode = "business",
  lang: Lang = "en",
  langLocked = false,
): Session => ({
  mode,
  lang,
  langLocked,
  awaitSlot: false,
  awaitName: null,
  unknowns: 0,
  last: null,
  vai: newVaiCtx(),
});

export const opening = (s: Session, b: Industry): EngineReply =>
  s.mode === "vai" ? vaiGreeting(s.lang) : greeting(b, s.lang);

/** Which offered slot did the customer mean? "today 5", "tomorrow 11 am", "రేపు 4" … or null. */
export function matchSlot(input: string, slots: string[]): string | null {
  const t = canonical(input).split(" ");
  const nums = t.filter((w) => /^\d+$/.test(w)).map(Number);
  if (!nums.length) return null;
  const day = t.includes("tomorrow") ? "tomorrow" : t.includes("today") ? "today" : null;
  let best: { slot: string; score: number } | null = null;
  for (const slot of slots) {
    const st = normalise(slot).split(" ");
    const sn = st.filter((w) => /^\d+$/.test(w)).map(Number);
    if (!nums.some((n) => sn[0] === n)) continue; // the hour must match
    let score = 2;
    if (day) score += st.includes(day) ? 1 : -3;
    if (nums.length > 1 && sn.includes(nums[1])) score += 1;
    if (score > 0 && (!best || score > best.score)) best = { slot, score };
  }
  return best?.slot ?? null;
}

/** Strip "my name is", "naa peru", "मेरा नाम … है" etc. */
export function cleanName(input: string): string {
  return input
    .replace(
      /^\s*(my name is|i am|i'm|this is|name is|naa peru|na peru|mera naam|నా పేరు|मेरा नाम)\s*/i,
      "",
    )
    .replace(/\s*(hai|है|అండి|andi)\s*[.!]*$/i, "")
    .trim()
    .slice(0, 40);
}

export function pickSlot(s: Session, slot: string, b: Industry): { s: Session; turn: Turn } {
  return {
    s: { ...s, awaitSlot: false, awaitName: slot, unknowns: 0 },
    turn: { reply: { intent: "booking", text: texts(s.lang).pick(slot) } },
  };
}

export function setLang(s: Session, lang: Lang, locked = true): Session {
  return { ...s, lang, langLocked: locked };
}

/**
 * One customer message → one reply. Returns turn = null for a duplicate (same text again within
 * DUPLICATE_MS — e.g. the speech engine delivering the same final transcript twice).
 */
export function respond(
  prev: Session,
  input: string,
  b: Industry,
  now = Date.now(),
): { s: Session; turn: Turn | null } {
  const text = String(input || "")
    .trim()
    .slice(0, MAX_INPUT);
  let s: Session = { ...prev };
  const key = normalise(text);
  if (key && s.last && s.last.text === key && now - s.last.at < DUPLICATE_MS)
    return { s, turn: null };
  s.last = key ? { text: key, at: now } : s.last;

  const script = detectScript(text);
  if (script && !s.langLocked) s.lang = script;
  const t = texts(s.lang);
  if (!key) return { s, turn: { reply: { intent: "unknown", text: t.empty } } };

  if (s.mode === "vai") {
    const r = vaiAnswer(text, s.vai, s.lang);
    return { s: { ...s, vai: r.ctx }, turn: { reply: r.reply } };
  }

  const intent = detectIntent(text);
  // Name for a chosen slot (unless the customer clearly changed the subject).
  if (s.awaitName && (intent === "unknown" || intent === "greeting")) {
    const name = cleanName(text) || text.slice(0, 40);
    const slot = s.awaitName;
    s = { ...s, awaitName: null, unknowns: 0 };
    return {
      s,
      turn: {
        reply: {
          intent: "booking",
          text: t.booked(name, slot, b.business),
          quick: [t.q.location, t.q.thanks],
        },
        note: `Lead captured → CRM: ${name} · ${slot} · source: chat (sample)`,
      },
    };
  }
  s.awaitName = null;
  if (s.awaitSlot) {
    const slot = matchSlot(text, b.slots);
    if (slot) return pickSlot(s, slot, b);
  }

  const r = answer(text, b, s.lang);
  s.awaitSlot = r.intent === "booking";
  if (r.intent === "unknown") {
    s.unknowns++;
    if (s.unknowns >= 2)
      return {
        s,
        turn: { reply: { intent: "unknown", text: t.escalate, quick: [t.q.staff, t.q.prices] } },
      };
  } else s.unknowns = 0;
  return {
    s,
    turn: {
      reply: r,
      note:
        r.intent === "human" ? "Team alert sent → staff takes over this chat (preview)" : undefined,
    },
  };
}
