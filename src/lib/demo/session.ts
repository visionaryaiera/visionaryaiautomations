// One conversation session shared by the chat and voice demos (browser memory only — nothing is stored or sent).
// Adds what the single-message engines can't do: language choice, conversation memory (what we just offered,
// so "yes" / "avunu" / "haan" / "no" make sense), booking slot → name, duplicate protection, varied
// clarification → human handover, no word-for-word repeats, polite closing, and the Visionary AI sales mode.
import { medicalGuard } from "./voiceStudio.ts";
import type { Industry } from "./industries";
import {
  answer,
  detectIntent,
  greeting,
  matchService,
  texts,
  MAX_INPUT,
  type EngineReply,
} from "./faqEngine.ts";
import { canonical, detectScript, hasWord, normalise, type Lang } from "./lang.ts";
import {
  detectServices,
  newVaiCtx,
  vaiAnswer,
  vaiGreeting,
  vaiTexts,
  type VaiCtx,
} from "./vaiServices.ts";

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
  prevReply: EngineReply | null; // full last reply, for "can you repeat?"
  last: { text: string; at: number } | null;
  vai: VaiCtx;
}
export interface Turn {
  reply: EngineReply;
  note?: string; // system note shown in the demo (e.g. "Lead captured → CRM (sample)")
  end?: boolean; // the customer said goodbye → the voice demo ends the call after speaking
  slower?: boolean; // the customer asked to speak slowly → the voice demo lowers the rate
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
  prevReply: null,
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
const REPEAT = [
  "repeat",
  "say again",
  "say that again",
  "come again",
  "pardon",
  "once more",
  "one more time",
  "what did you say",
  "didn t hear",
  "didnt hear",
  "not clear",
];
const HUH = ["what", "sorry", "pardon", "huh", "eh", "ha", "haa", "kya", "enti", "emiti"];
const FILLER = ["um", "umm", "hmm", "hm", "hmmm", "uh", "uhh", "ah", "aah", "er", "erm", "mm"];
const IDENTITY = [
  "your name",
  "who are you",
  "robot",
  "are you a bot",
  "are you human",
  "are you real",
  "are you ai",
  "is this ai",
  "రోబో",
  "रोबोट",
];
const SLOW = ["slowly", "slow", "too fast", "speak slow"];
const LATER = ["think", "think about it", "maybe later", "will decide", "later"];
const LANG_WORDS: [string, Lang][] = [
  ["telugu", "te"],
  ["hindi", "hi"],
  ["english", "en"],
];
const DAYS = ["today", "tomorrow", "saturday", "sunday"];
const SLOW_TXT: Record<Lang, string> = {
  en: "Sure, I'll speak slowly.",
  te: "సరే, నెమ్మదిగా మాట్లాడతాను.",
  hi: "ठीक है, मैं धीरे बोलूँगा।",
};

/** Conversation-control messages that are not business questions. */
export type Control = "repeat" | "filler" | "identity" | "slow" | "later" | { lang: Lang } | null;
export function control(input: string): Control {
  const ws = normalise(input).split(" ").filter(Boolean);
  if (!ws.length) return null;
  const c = canonical(input);
  const n = ws.length;
  if ((n <= 6 && has(c, REPEAT)) || (n <= 2 && ws.every((w) => HUH.includes(w)))) return "repeat";
  if (ws.every((w) => FILLER.includes(w))) return "filler";
  if (n <= 8 && has(c, IDENTITY)) return "identity";
  if (n <= 6 && has(c, SLOW)) return "slow";
  const i = detectIntent(input);
  const langs = LANG_WORDS.filter(([w]) => hasWord(c, w));
  const lang = langs.length === 1 ? langs[0] : null; // "english and telugu" is an answer, not a switch
  if (
    lang &&
    n <= 5 &&
    ["unknown", "greeting", "human", "overview"].includes(i) &&
    !detectServices(input).length
  )
    return { lang: lang[1] };
  if (n <= 8 && has(c, LATER) && ["unknown", "overview", "thanks", "greeting"].includes(i))
    return "later";
  return null;
}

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
  const day = DAYS.find((d) => t.includes(d)) ?? null;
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

// Parts of the day as hour ranges [from, to) for slot choice without an exact time ("tomorrow evening").
const PARTS: Record<string, [number, number]> = {
  morning: [5, 12],
  afternoon: [12, 16],
  evening: [16, 21],
  night: [19, 24],
};
const slotHour = (slot: string): number | null => {
  const m = /(\d{1,2})(?::\d{2})?\s*(AM|PM)/i.exec(slot);
  if (!m) return null;
  const h = Number(m[1]) % 12;
  return m[2].toUpperCase() === "PM" ? h + 12 : h;
};
/**
 * Slots that fit a day and / or part of the day without an exact time: "రేపు ఉదయం", "कल शाम", "Saturday".
 * Returns null when the message names neither (or has a number — then matchSlot decides).
 * Only ever returns slots from the business's own list: times are never invented.
 */
export function slotsFor(input: string, slots: string[]): string[] | null {
  const c = canonical(input);
  if (/\d/.test(normalise(input))) return null;
  const day = DAYS.find((d) => hasWord(c, d)) ?? null;
  const part = Object.keys(PARTS).find((p) => hasWord(c, p)) ?? null;
  if (!day && !part) return null;
  return slots.filter((slot) => {
    const st = normalise(slot).split(" ");
    if (day && !st.includes(day)) return false;
    if (!part) return true;
    const h = slotHour(slot);
    return h !== null && h >= PARTS[part][0] && h < PARTS[part][1];
  });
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
    s: {
      ...s,
      awaitSlot: false,
      awaitName: slot,
      unknowns: 0,
      offer: null,
      lastReply: reply.text,
      prevReply: reply,
    },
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
    case "faq":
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
function finish(
  s: Session,
  turn: Turn,
  again: string,
  slotsAgain?: string,
): { s: Session; turn: Turn } {
  let text = turn.reply.text;
  if (s.lastReply && text === s.lastReply)
    text = turn.reply.slots && slotsAgain ? slotsAgain : `${again} ${text}`;
  const reply = { ...turn.reply, text };
  return { s: { ...s, lastReply: text, prevReply: reply }, turn: { ...turn, reply } };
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

  // Clinic / hospital: emergencies and medical-advice questions get a fixed safe reply before anything else.
  const safe = s.mode === "business" ? medicalGuard(text, b, s.lang) : null;
  if (safe) {
    const reply: EngineReply = { intent: safe.kind === "emergency" ? "human" : "faq", text: safe.text };
    s.prevReply = reply;
    return { s, turn: { reply, note: safe.kind === "emergency" ? "Safety: emergency → 108 / 112" : "Safety: no medical advice" } };
  }

  // Conversation control (both modes): repeat, filler, who-are-you, slow down, "I'll think", language.
  const ctl = control(text);
  if (ctl === "repeat")
    return {
      s,
      turn: { reply: s.prevReply ?? { intent: "unknown", text: t.which } },
    };
  if (
    ctl &&
    typeof ctl === "object" &&
    !(s.mode === "business" && matchService(canonical(text), b)) &&
    !(s.mode === "vai" && s.vai.awaitQ)
  ) {
    s = setLang(s, ctl.lang, true);
    const reply: EngineReply =
      s.mode === "vai"
        ? {
            intent: "greeting",
            text: vaiTexts(ctl.lang).askService,
            quick: vaiTexts(ctl.lang).quick,
          }
        : { intent: "greeting", text: texts(ctl.lang).which };
    return finish(s, { reply }, texts(ctl.lang).again);
  }

  if (s.mode === "vai") {
    const v = vaiTexts(s.lang);
    if (ctl === "slow")
      return finish(
        s,
        {
          reply: { intent: "unknown", text: `${SLOW_TXT[s.lang]} ${v.askService}`, quick: v.quick },
          slower: true,
        },
        v.again,
      );
    if (ctl === "filler")
      return finish(s, { reply: { intent: "unknown", text: v.unknown2, quick: v.quick } }, v.again);
    if (ctl === "identity")
      return finish(s, { reply: { ...vaiGreeting(s.lang), intent: "unknown" } }, v.again);
    if (ctl === "later")
      return finish(
        { ...s, vai: { ...s.vai, offer: "more", awaitQ: null } },
        { reply: { intent: "thanks", text: v.later } },
        v.again,
      );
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

  if (ctl === "slow")
    return finish(
      s,
      { reply: { intent: "unknown", text: t.slow, quick: [t.q.prices, t.q.book] }, slower: true },
      t.again,
    );
  if (ctl === "filler")
    return finish(
      s,
      { reply: { intent: "unknown", text: t.filler, quick: [t.q.prices, t.q.book] } },
      t.again,
    );
  if (ctl === "identity")
    return finish(
      { ...s, offer: "staff" },
      { reply: { intent: "unknown", text: t.identity(b), quick: [t.q.staff, t.q.prices] } },
      t.again,
    );
  if (ctl === "later")
    return finish(
      { ...s, offer: "more", awaitSlot: false, awaitName: null },
      { reply: { intent: "thanks", text: t.later } },
      t.again,
    );

  // Goodbye (or "no" to "anything else?") → polite closing; the voice call ends.
  if (isBye(text) || (yn === "no" && s.offer === "more")) {
    s = { ...s, offer: null, awaitSlot: false, awaitName: null, unknowns: 0 };
    return finish(s, { reply: { intent: "thanks", text: t.bye }, end: true }, t.again);
  }

  // Name for a chosen slot (unless the customer clearly changed the subject).
  // A business question ("parking ఉందా", "root canal price") is answered, never taken as the name.
  const isQuestion = () => ["faq", "service"].includes(answer(text, b, s.lang).intent);
  if (s.awaitName && (intent === "unknown" || intent === "greeting") && !yn && isQuestion()) {
    // answer it, then ask for the name again (the chosen slot stays reserved in the conversation)
    const a = answer(text, b, s.lang);
    return finish(s, { reply: { ...a, text: `${a.text} ${t.pick(s.awaitName)}` } }, t.again);
  }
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
  // A time for a slot: "రేపు 4", "tomorrow 11 am", "आज 8 बजे" — also without asking for slots first.
  const c = canonical(text);
  const hasNum = /\d/.test(key);
  const slotLike = hasNum && ["booking", "unknown", "greeting"].includes(intent);
  if ((s.awaitSlot && hasNum) || (slotLike && DAYS.some((d) => hasWord(c, d)))) {
    const slot = matchSlot(text, b.slots);
    if (slot) return pickSlot({ ...s, awaitName: null }, slot, b);
    if (slotLike)
      return finish(
        { ...s, awaitSlot: true, awaitName: null, offer: null, unknowns: 0 },
        { reply: { intent: "booking", text: t.slotNA, slots: b.slots } },
        t.again,
        t.slotsAgain,
      );
  }

  // A day / part of the day without an exact time, while choosing a slot or asking to book:
  // "tomorrow morning", "రేపు సాయంత్రం", "कल शाम को", "book on Saturday".
  if ((s.awaitSlot || intent === "booking") && ["booking", "unknown", "greeting"].includes(intent) && !yn) {
    const fit = slotsFor(text, b.slots);
    if (fit && fit.length === 1) return pickSlot({ ...s, awaitName: null }, fit[0], b);
    if (fit)
      return finish(
        { ...s, awaitSlot: true, awaitName: null, offer: null, unknowns: 0 },
        {
          reply: fit.length
            ? { intent: "booking", text: t.slotsFit, slots: fit }
            : { intent: "booking", text: t.slotNA, slots: b.slots },
        },
        t.again,
        t.slotsAgain,
      );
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
    if (offer === "book" || s.awaitSlot) {
      s.awaitSlot = true;
      return finish(
        s,
        {
          reply: {
            intent: "booking",
            text: offer === "book" ? t.booking : t.slotsAgain,
            slots: b.slots,
          },
        },
        t.again,
        t.slotsAgain,
      );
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
        { reply: { intent: "unknown", text: t.unknown2(b), quick: [t.q.prices, t.q.book] } },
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
    t.slotsAgain,
  );
}
