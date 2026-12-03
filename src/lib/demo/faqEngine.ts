// Zero-cost business knowledge engine (runs in the browser, no AI API).
// Flow: input validation → intent matching → business FAQ search → template reply → safe fallback.
// It only ever answers from the business data it is given; it never invents prices or policies.
import type { Industry } from "./industries";

export type Intent =
  | "greeting"
  | "price"
  | "timings"
  | "location"
  | "booking"
  | "human"
  | "thanks"
  | "faq"
  | "service"
  | "unknown";

export interface EngineReply {
  intent: Intent;
  text: string;
  quick?: string[]; // suggested quick replies
  slots?: string[]; // booking slots to show
}

export const MAX_INPUT = 300;

// English + common romanised Telugu / Hindi words.
const INTENTS: { intent: Intent; words: string[] }[] = [
  {
    intent: "human",
    words: ["human", "person", "staff", "agent", "call me", "manager", "talk to", "callback"],
  },
  {
    intent: "booking",
    words: [
      "book",
      "appointment",
      "slot",
      "schedule",
      "visit",
      "reserve",
      "booking",
      "demo class",
      "site visit",
    ],
  },
  {
    intent: "price",
    words: [
      "price",
      "prices",
      "pricing",
      "cost",
      "fee",
      "fees",
      "charge",
      "rate",
      "how much",
      "entha",
      "enta",
      "kitna",
      "dhara",
      "budget",
      "menu",
    ],
  },
  {
    intent: "timings",
    words: [
      "timing",
      "timings",
      "open",
      "close",
      "hours",
      "time",
      "when",
      "eppudu",
      "kab",
      "today open",
    ],
  },
  {
    intent: "location",
    words: ["where", "location", "address", "map", "direction", "ekkada", "kahan", "near"],
  },
  { intent: "thanks", words: ["thanks", "thank you", "thx", "ok thanks", "dhanyavad", "great"] },
  {
    intent: "greeting",
    words: ["hi", "hello", "hey", "namaste", "namaskaram", "good morning", "good evening", "hii"],
  },
];

export function normalise(s: string): string {
  return String(s || "")
    .toLowerCase()
    .slice(0, MAX_INPUT)
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const hasWord = (text: string, w: string) =>
  w.includes(" ") ? text.includes(w) : new RegExp(`(^|\\s)${w}(\\s|$)`).test(text);

export function detectIntent(text: string): Intent {
  for (const { intent, words } of INTENTS) if (words.some((w) => hasWord(text, w))) return intent;
  return "unknown";
}

const list = (b: Industry) => b.services.map((s) => `• ${s.name} — ${s.price}`).join("\n");

export function greeting(b: Industry): EngineReply {
  return {
    intent: "greeting",
    text: `Hello! 👋 Welcome to ${b.business}. I can share prices, timings and location, or book a slot for you. How can I help?`,
    quick: ["Prices", "Timings", "Book a slot", "Talk to staff"],
  };
}

/** Answers one message for the given sample business. Pure function — no network, no storage. */
export function answer(input: string, b: Industry): EngineReply {
  const text = normalise(input);
  if (!text)
    return {
      intent: "unknown",
      text: "Please type your question 🙂",
      quick: ["Prices", "Timings"],
    };

  // 1. A specific service mentioned → its price.
  const svc = b.services.find((s) =>
    normalise(s.name)
      .split(" ")
      .filter((w) => w.length > 3)
      .some((w) => hasWord(text, w)),
  );

  // 2. Business FAQ search (keyword overlap) — checked before generic intents so specific answers win.
  let best: { score: number; a: string } = { score: 0, a: "" };
  for (const f of b.faqs) {
    const score = f.keys.filter((k) => hasWord(text, k)).length;
    if (score > best.score) best = { score, a: f.a };
  }

  const intent = detectIntent(text);
  if (best.score > 0 && intent !== "booking" && intent !== "human")
    return { intent: "faq", text: best.a, quick: ["Book a slot", "Prices"] };
  if (svc && (intent === "price" || intent === "unknown"))
    return {
      intent: "service",
      text: `${svc.name}: ${svc.price}. Would you like to book a slot?`,
      quick: ["Book a slot", "All prices"],
    };

  switch (intent) {
    case "greeting":
      return greeting(b);
    case "price":
      return {
        intent,
        text: `Here are our prices:\n${list(b)}`,
        quick: ["Book a slot", "Location"],
      };
    case "timings":
      return { intent, text: `We are open ${b.timings}.`, quick: ["Book a slot", "Location"] };
    case "location":
      return {
        intent,
        text: `We are in ${b.location}. (Sample address — a real assistant shares your Google Maps link.)`,
        quick: ["Timings", "Book a slot"],
      };
    case "booking":
      return { intent, text: "Sure! Pick a slot that suits you:", slots: b.slots };
    case "human":
      return {
        intent,
        text: "No problem — I've alerted our team and someone will reply here shortly. (In a live setup your staff gets this chat with the full history.)",
      };
    case "thanks":
      return {
        intent,
        text: "You're welcome! 😊 Anything else I can help with?",
        quick: ["Prices", "Book a slot"],
      };
    default:
      // 3. Safe fallback — never guess.
      return {
        intent: "unknown",
        text: "Sorry, I don't have that information yet. I can pass your question to our team, or you can ask about prices, timings, location or booking.",
        quick: ["Talk to staff", "Prices", "Book a slot"],
      };
  }
}
