// One conversation session shared by the chat and voice demos (browser memory only — nothing is stored or sent).
// Adds what the single-message engines can't do: language choice, conversation memory (what we just offered,
// so "yes" / "avunu" / "haan" / "no" make sense), booking slot → name, duplicate protection, varied
// clarification → human handover, no word-for-word repeats, polite closing, and the Visionary AI sales mode.
import type { Industry } from "./industries";
import { answer, detectIntent, greeting, texts, MAX_INPUT, type EngineReply } from "./faqEngine.ts";
import { canonical, detectScript, hasWord, normalise, type Lang } from "./lang.ts";
import { newVaiCtx, vaiAnswer, vaiGreeting, vaiTexts, type VaiCtx } from "./vaiServices.ts";

export type Mode = "business" | "vai";
/** What the assistant's last message offered — so a short "yes" / "no" can be understood. */
export type Offer = "book" | "staff" | "prices" | "more" | null;
export interface Session {
  mode: Mode;
  lang: Lang;
  langLocked: boolean; // the visitor picked a language by hand → don't auto-switch
  awaitSlot: boolean; // slots were offered
  awaitName: string | null; // slot chosen, waiting for the name
  offer: Offer;
  unknowns: number;
  lastReply: string | null; // never say exactly the same thing twice in a row
  last: { text: string; at: number } | null;
  vai: VaiCtx;
}
export interface Turn {
  reply: EngineReply;
  note?: string; // system note shown in the demo (e.g. "Lead captured → CRM (sample)")
  end?: boolean; // the customer said goodbye → the voice demo ends the call after speaking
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
  offer: null,
  unknowns: 0,
  lastReply: null,
  last: null,
  vai: newVaiCtx(),
});

export const opening = (s: Session, b: Industry): EngineReply =>
  s.mode === "vai" ? vaiGreeting(s.lang) : greeting(b, s.lang);

const YES = [
  "yes",
  "yeah",
  "yep",
  "yup",
  "ok",
  "okay",
  "sure",
  "please",
  "go ahead",
  "fine",
  "alright",
  "of course",
  "correct",
];
const NO = ["no", "nope", "not now", "later", "nothing"];
const BYE = [
  "bye",
  "goodbye",
  "thats all",
  "that s all",
  "nothing else",
  "no thanks",
  "no thank you",
];
const has = (c: string, list: string[]) => list.some((w) => hasWord(c, w));

/** Short yes / no reply (≤ 4 words, no real question in it), or null. */
export function yesNo(input: string): "yes" | "no" | null {
  const c = canonical(input);
  if (normalise(input).split(" ").length > 4) return null;
  const i = detectIntent(input);
  if (i !== "unknown" && i !== "greeting") return null; // "ok thanks" is thanks, not yes
  if (has(c, NO)) return "no";
  if (has(c, YES)) return "yes";
  return null;
}
export const isBye = (input: string) => {
  const c = canonical(input);
  return has(c, BYE) && normalise(input).split(" ").length <= 6;
};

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
  const reply: EngineReply = { intent: "booking", text: texts(s.lang).pick(slot) };
  return {
    s: { ...s, awaitSlot: false, awaitName: slot, unknowns: 0, offer: null, lastReply: reply.text },
    turn: { reply },
  };
}

export function setLang(s: Session, lang: Lang, locked = true): Session {
  return { ...s, lang, langLocked: locked };
}

/** What a reply offers next (drives the meaning of a following "yes" / "no"). */
function offerOf(r: EngineReply): Offer {
  switch (r.intent) {
    case "service":
    case "price":
    case "timings":
    case "location":
      return "book";
    case "overview":
      return "prices";
    case "thanks":
      return "more";
    default:
      return null;
  }
}

/** Finalise a turn: no word-for-word repeat of the previous reply, remember it. */
function finish(s: Session, turn: Turn, again: string): { s: Session; turn: Turn } {
  let text = turn.reply.text;
  if (s.lastReply && text === s.lastReply) text = `${again} ${text}`;
  const reply = { ...turn.reply, text };
  return { s: { ...s, lastReply: text }, turn: { ...turn, reply } };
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
    const v = vaiTexts(s.lang);
    if (isBye(text) || (yesNo(text) === "no" && s.vai.offer === "more"))
      return finish(
        { ...s, vai: { ...s.vai, offer: null, awaitQ: null } },
        { reply: { intent: "thanks", text: v.bye }, end: true },
        v.again,
      );
    const r = vaiAnswer(text, s.vai, s.lang, yesNo(text));
    return finish({ ...s, vai: r.ctx }, { reply: r.reply }, v.again);
  }

  const intent = detectIntent(text);
  const yn = yesNo(text);

  // Goodbye (or "no" to "anything else?") → polite closing; the voice call ends.
  if (isBye(text) || (yn === "no" && s.offer === "more")) {
    s = { ...s, offer: null, awaitSlot: false, awaitName: null, unknowns: 0 };
    return finish(s, { reply: { intent: "thanks", text: t.bye }, end: true }, t.again);
  }

  // Name for a chosen slot (unless the customer clearly changed the subject).
  if (s.awaitName && (intent === "unknown" || intent === "greeting") && !yn) {
    const name = cleanName(text) || text.slice(0, 40);
    const slot = s.awaitName;
    s = { ...s, awaitName: null, unknowns: 0, offer: null };
    return finish(
      s,
      {
        reply: {
          intent: "booking",
          text: t.booked(name, slot, b.business),
          quick: [t.q.location, t.q.thanks],
        },
        note: `Lead captured → CRM: ${name} · ${slot} · source: chat (sample)`,
      },
      t.again,
    );
  }
  if (s.awaitSlot) {
    const slot = matchSlot(text, b.slots);
    if (slot) return pickSlot({ ...s, awaitName: null }, slot, b);
  }

  // Short "yes" / "no" → answer what we just offered.
  if (yn) {
    const offer = s.offer;
    s = { ...s, offer: null, unknowns: 0 };
    if (yn === "no") {
      s.awaitSlot = false;
      s.awaitName = null;
      s.offer = "more";
      return finish(
        s,
        { reply: { intent: "thanks", text: t.noProblem, quick: [t.q.prices, t.q.book] } },
        t.again,
      );
    }
    if (s.awaitName)
      return finish(s, { reply: { intent: "booking", text: t.pick(s.awaitName) } }, t.again);
    if (offer === "book") {
      s.awaitSlot = true;
      return finish(s, { reply: { intent: "booking", text: t.booking, slots: b.slots } }, t.again);
    }
    if (offer === "staff")
      return finish(
        s,
        {
          reply: { intent: "human", text: t.human },
          note: "Team alert sent → staff takes over this chat (preview)",
        },
        t.again,
      );
    if (offer === "prices") {
      const r = answer("prices", b, s.lang);
      s.offer = offerOf(r);
      return finish(s, { reply: r }, t.again);
    }
    return finish(
      s,
      { reply: { intent: "unknown", text: t.which, quick: [t.q.prices, t.q.timings, t.q.book] } },
      t.again,
    );
  }

  s.awaitName = null;
  const r = answer(text, b, s.lang);
  s.awaitSlot = r.intent === "booking";
  s.offer = offerOf(r);
  if (r.intent === "unknown") {
    s.unknowns++;
    // Vary the clarification: list → simple examples → offer the team → repeat the cycle.
    const step = (s.unknowns - 1) % 3;
    if (step === 1)
      return finish(
        s,
        { reply: { intent: "unknown", text: t.unknown2, quick: [t.q.prices, t.q.book] } },
        t.again,
      );
    if (step === 2) {
      s.offer = "staff";
      return finish(
        s,
        { reply: { intent: "unknown", text: t.escalate, quick: [t.q.staff, t.q.prices] } },
        t.again,
      );
    }
  } else s.unknowns = 0;
  return finish(
    s,
    {
      reply: r,
      note:
        r.intent === "human" ? "Team alert sent → staff takes over this chat (preview)" : undefined,
    },
    t.again,
  );
}
