// Zero-cost business knowledge engine (runs in the browser, no AI API).
// Flow: normalise → Telugu/Hindi/romanised/typo mapping → intent scoring → business FAQ search →
// template reply in the customer's language → clarification → safe fallback.
// It only ever answers from the business data it is given; it never invents prices or policies.
import type { Industry } from "./industries";
import { canonical, hasWord, normalise as norm, type Lang } from "./lang.ts";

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
  | "overview"
  | "unknown";

export interface EngineReply {
  intent: Intent;
  text: string;
  quick?: string[]; // suggested quick replies
  slots?: string[]; // booking slots to show
  link?: string; // action link: shown in chat, never read aloud
}

export const MAX_INPUT = 300;

// English + common romanised Telugu / Hindi words (native script is mapped to these by lang.ts).
// Order = tie-break priority.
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
      "available today",
      "availability",
      "available",
      "free slot",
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
      "charges",
      "rate",
      "how much",
      "budget",
      "menu",
    ],
  },
  {
    intent: "timings",
    words: ["timing", "timings", "open", "close", "hours", "time", "when", "today open"],
  },
  {
    intent: "location",
    words: ["where", "location", "address", "map", "direction", "directions", "near"],
  },
  {
    intent: "overview",
    words: [
      "about",
      "tell me more",
      "more details",
      "details",
      "information",
      "what do you do",
      "what services",
      "services",
      "overview",
      "know about",
      "tell me",
      "projects",
      "options",
      "what do you have",
      "what do you offer",
      "what all",
    ],
  },
  { intent: "thanks", words: ["thanks", "thank you", "thx", "ok thanks", "great"] },
  {
    intent: "greeting",
    words: ["hi", "hello", "hey", "hii", "good morning", "good evening"],
  },
];

export const normalise = (s: string) => norm(s, MAX_INPUT);

/**
 * Highest-scoring intent (number of matched keywords); ties go to the earlier intent.
 * "overview" is weak: "ధరల గురించి చెప్పండి" (tell me about prices) is a price question.
 */
export function detectIntent(text: string): Intent {
  const t = canonical(text);
  let best: { intent: Intent; score: number } = { intent: "unknown", score: 0 };
  let specific: Intent | null = null;
  for (const { intent, words } of INTENTS) {
    const score = words.filter((w) => hasWord(t, w)).length;
    if (score > best.score) best = { intent, score };
    if (score > 0 && !specific && !["overview", "thanks", "greeting"].includes(intent))
      specific = intent;
  }
  return best.intent === "overview" && specific ? specific : best.intent;
}

/** Booking words that clearly ask to book (not just "is X available?"). */
const STRONG_BOOKING = ["book", "booking", "appointment", "slot", "schedule"];

/** Example service for "you can ask …" hints: the business's own second service (e.g. "teeth cleaning"). */
const ex = (b: Industry) =>
  (b.services[1] ?? b.services[0])?.name.replace(/\s*\([^)]*\)/g, "").toLowerCase() ?? "";

// Fixed reply templates. Business data (names, prices, timings) is inserted as given.
const T = {
  en: {
    hello: (b: Industry) =>
      `Hello! 👋 Welcome to ${b.business}. I can share prices, timings and location, or book a slot for you. How can I help?`,
    helloQuick: ["Prices", "Timings", "Book a slot", "Talk to staff"],
    empty: "Please type your question 🙂",
    prices: "Here are our prices:",
    service: (n: string, p: string) => `${n}: ${p}. Would you like to book a slot?`,
    timings: (t: string) => `We are open ${t}.`,
    location: (l: string) =>
      `We are in ${l}. (Sample address — a real assistant shares your Google Maps link.)`,
    booking: "Sure! Pick a slot that suits you:",
    human:
      "No problem — I've alerted our team and someone will reply here shortly. (In a live setup your staff gets this chat with the full history.)",
    thanks: "You're welcome! 😊 Anything else I can help with?",
    unknown:
      "Sorry, I don't have that information yet. Do you want prices, timings, location or a booking? I can also pass your question to our team.",
    escalate: "Our team can answer this one properly. Shall I connect you to our staff?",
    overview: (b: Industry) =>
      `${b.business} offers ${b.services.map((x) => x.name).join(", ")}. We are open ${b.timings}, in ${b.location}. Shall I tell you the prices, or book a slot?`,
    askBook: "Would you like to book a slot?",
    notListed: (b: Industry) =>
      `Sorry, I don't have that information yet. Our services are ${b.services.map((x) => x.name).join(", ")}. Do you want prices, timings, location or a booking?`,
    unknown2: (b: Industry) =>
      `Let me put it simply. You can ask things like “${ex(b)} price”, “are you open on Sunday” or “book tomorrow”. What would you like to know?`,
    slotNA: "Sorry, that time isn't free. These slots are available:",
    slotsAgain: "Here are the free slots again — which one suits you?",
    slotsFit: "These free slots match — which one suits you?",
    later:
      "Sure, take your time. 🙂 You can message us on WhatsApp anytime or come back here. Anything else I can help with?",
    filler: "Take your time 🙂 You can ask about prices, timings, location or a booking.",
    identity: (b: Industry) =>
      `I'm the virtual assistant of ${b.business} (a demo AI, not a real person). I can share prices, timings and location, or book a slot. Shall I connect you to our staff instead?`,
    slow: "Sure, I'll speak slowly. What would you like to know — prices, timings, location or a booking?",
    again: "As I said,",
    which: "Sure! What would you like — prices, timings, location or a booking?",
    noProblem: "No problem. Anything else I can help you with?",
    bye: "Thank you for calling! Have a great day. 👋",
    pick: (s: string) => `Great choice — ${s}. May I have your name to confirm?`,
    booked: (n: string, s: string, biz: string) =>
      `✅ Booked! ${n}, your slot is ${s} at ${biz}.\nYou'll get a reminder 2 hours before. (Simulation — no real booking was made.)`,
    q: {
      prices: "Prices",
      all: "All prices",
      timings: "Timings",
      location: "Location",
      book: "Book a slot",
      staff: "Talk to staff",
      thanks: "Thanks",
    },
  },
  te: {
    hello: (b: Industry) =>
      `నమస్కారం! 👋 ${b.business} కి స్వాగతం. ధరలు, టైమింగ్స్, అడ్రస్ చెప్పగలను, లేదా మీకు slot బుక్ చేయగలను. ఎలా సహాయం చేయాలి?`,
    helloQuick: ["ధరలు", "టైమింగ్స్", "Slot బుక్ చేయండి", "స్టాఫ్‌తో మాట్లాడాలి"],
    empty: "దయచేసి మీ ప్రశ్న టైప్ చేయండి 🙂",
    prices: "మా ధరలు:",
    service: (n: string, p: string) => `${n}: ${p}. Slot బుక్ చేయమంటారా?`,
    timings: (t: string) => `మా టైమింగ్స్: ${t}.`,
    location: (l: string) =>
      `మేము ${l} లో ఉన్నాము. (ఇది sample అడ్రస్ — అసలు assistant మీ Google Maps link పంపుతుంది.)`,
    booking: "తప్పకుండా! మీకు సరిపోయే slot ఎంచుకోండి:",
    human:
      "సరే — మా టీమ్‌కి తెలియజేశాను, త్వరలో ఎవరో ఇక్కడ reply ఇస్తారు. (Live setup లో ఈ chat పూర్తి history తో మీ staff కి వెళ్తుంది.)",
    thanks: "మీకు స్వాగతం! 😊 ఇంకేమైనా సహాయం కావాలా?",
    unknown:
      "క్షమించండి, ఆ సమాచారం నా దగ్గర ఇంకా లేదు. మీకు ధరలు, టైమింగ్స్, అడ్రస్ లేదా బుకింగ్ గురించి కావాలా? లేదా మీ ప్రశ్నను మా టీమ్‌కి పంపగలను.",
    escalate: "ఈ ప్రశ్నకు మా టీమ్ సరిగ్గా సమాధానం ఇస్తుంది. స్టాఫ్‌తో కనెక్ట్ చేయమంటారా?",
    overview: (b: Industry) =>
      `${b.business} లో ${b.services.map((x) => x.name).join(", ")} ఉన్నాయి. టైమింగ్స్: ${b.timings}, ${b.location} లో. ధరలు చెప్పమంటారా, లేదా slot బుక్ చేయమంటారా?`,
    askBook: "Slot బుక్ చేయమంటారా?",
    notListed: (b: Industry) =>
      `క్షమించండి, ఆ సమాచారం నా దగ్గర లేదు. మా services: ${b.services.map((x) => x.name).join(", ")}. ధరలు, టైమింగ్స్, అడ్రస్ లేదా బుకింగ్ — ఏది కావాలి?`,
    unknown2: (b: Industry) =>
      `సులభంగా చెప్తాను. మీరు “${ex(b)} ధర ఎంత”, “ఆదివారం తెరిచి ఉంటారా”, “రేపు బుక్ చేయండి” లాంటివి అడగవచ్చు. ఏమి తెలుసుకోవాలి?`,
    slotNA: "క్షమించండి, ఆ టైమ్ ఖాళీ లేదు. ఈ slots ఖాళీగా ఉన్నాయి:",
    slotsAgain: "ఖాళీ slots మళ్ళీ ఇవే — ఏది సరిపోతుంది?",
    slotsFit: "ఆ సమయానికి సరిపోయే ఖాళీ slots ఇవే — ఏది కావాలి?",
    later:
      "సరే, నెమ్మదిగా ఆలోచించండి. 🙂 ఎప్పుడైనా WhatsApp లో message చేయండి లేదా ఇక్కడికి రండి. ఇంకేమైనా సహాయం కావాలా?",
    filler: "పర్వాలేదు 🙂 ధరలు, టైమింగ్స్, అడ్రస్ లేదా బుకింగ్ గురించి అడగండి.",
    identity: (b: Industry) =>
      `నేను ${b.business} virtual assistant ని (demo AI, మనిషిని కాదు). ధరలు, టైమింగ్స్, అడ్రస్ చెప్పగలను, slot బుక్ చేయగలను. స్టాఫ్‌తో కనెక్ట్ చేయమంటారా?`,
    slow: "సరే, నెమ్మదిగా మాట్లాడతాను. ధరలు, టైమింగ్స్, అడ్రస్, లేదా బుకింగ్ — ఏది కావాలి?",
    again: "ఇందాక చెప్పినట్టు,",
    which: "తప్పకుండా! ధరలు, టైమింగ్స్, అడ్రస్, లేదా బుకింగ్ — ఏది కావాలి?",
    noProblem: "సరే. ఇంకేమైనా సహాయం కావాలా?",
    bye: "Call చేసినందుకు ధన్యవాదాలు! మంచి రోజు గడపండి. 👋",
    pick: (s: string) => `మంచి ఎంపిక — ${s}. Confirm చేయడానికి మీ పేరు చెప్పగలరా?`,
    booked: (n: string, s: string, biz: string) =>
      `✅ బుక్ అయింది! ${n}, మీ slot ${s}, ${biz} లో.\n2 గంటల ముందు reminder వస్తుంది. (ఇది simulation — నిజమైన బుకింగ్ జరగలేదు.)`,
    q: {
      prices: "ధరలు",
      all: "అన్ని ధరలు",
      timings: "టైమింగ్స్",
      location: "అడ్రస్",
      book: "Slot బుక్ చేయండి",
      staff: "స్టాఫ్‌తో మాట్లాడాలి",
      thanks: "థాంక్స్",
    },
  },
  hi: {
    hello: (b: Industry) =>
      `नमस्ते! 👋 ${b.business} में आपका स्वागत है। मैं दाम, समय और पता बता सकता हूँ, या आपके लिए slot बुक कर सकता हूँ। बताइए, कैसे मदद करूँ?`,
    helloQuick: ["दाम", "समय", "Slot बुक करें", "स्टाफ से बात"],
    empty: "कृपया अपना सवाल लिखिए 🙂",
    prices: "हमारे दाम:",
    service: (n: string, p: string) => `${n}: ${p}। क्या slot बुक करें?`,
    timings: (t: string) => `हमारा समय: ${t}।`,
    location: (l: string) =>
      `हम ${l} में हैं। (यह sample पता है — असली assistant आपका Google Maps link भेजता है।)`,
    booking: "ज़रूर! अपनी सुविधा का slot चुनिए:",
    human:
      "ठीक है — मैंने हमारी टीम को बता दिया है, जल्द ही कोई यहाँ जवाब देगा। (Live setup में यह chat पूरी history के साथ आपके staff को मिलती है।)",
    thanks: "आपका स्वागत है! 😊 और कुछ मदद चाहिए?",
    unknown:
      "माफ़ कीजिए, यह जानकारी अभी मेरे पास नहीं है। क्या आपको दाम, समय, पता या बुकिंग के बारे में जानना है? या मैं आपका सवाल हमारी टीम को भेज सकता हूँ।",
    escalate: "इस सवाल का सही जवाब हमारी टीम देगी। क्या मैं आपको स्टाफ से जोड़ दूँ?",
    overview: (b: Industry) =>
      `${b.business} में ${b.services.map((x) => x.name).join(", ")} उपलब्ध हैं। समय: ${b.timings}, ${b.location} में। दाम बताऊँ या slot बुक करूँ?`,
    askBook: "क्या slot बुक करें?",
    notListed: (b: Industry) =>
      `माफ़ कीजिए, यह जानकारी मेरे पास नहीं है। हमारी services: ${b.services.map((x) => x.name).join(", ")}। दाम, समय, पता या बुकिंग — क्या चाहिए?`,
    unknown2: (b: Industry) =>
      `आसान तरीके से पूछिए — जैसे “${ex(b)} का दाम”, “रविवार को खुले हैं?” या “कल बुक करो”। क्या जानना है?`,
    slotNA: "माफ़ कीजिए, वह समय खाली नहीं है। ये slots उपलब्ध हैं:",
    slotsAgain: "खाली slots फिर से ये हैं — कौन सा ठीक रहेगा?",
    slotsFit: "उस समय के लिए ये खाली slots हैं — कौन सा चाहिए?",
    later:
      "ठीक है, आराम से सोचिए। 🙂 कभी भी WhatsApp पर message करें या यहाँ वापस आएँ। और कुछ मदद चाहिए?",
    filler: "कोई बात नहीं 🙂 दाम, समय, पता या बुकिंग के बारे में पूछिए।",
    identity: (b: Industry) =>
      `मैं ${b.business} का virtual assistant हूँ (demo AI, इंसान नहीं)। दाम, समय, पता बता सकता हूँ, slot बुक कर सकता हूँ। क्या मैं आपको स्टाफ से जोड़ दूँ?`,
    slow: "ठीक है, मैं धीरे बोलूँगा। दाम, समय, पता या बुकिंग — क्या चाहिए?",
    again: "जैसा मैंने बताया,",
    which: "ज़रूर! दाम, समय, पता या बुकिंग — क्या चाहिए?",
    noProblem: "ठीक है। और कुछ मदद चाहिए?",
    bye: "Call करने के लिए धन्यवाद! आपका दिन शुभ हो। 👋",
    pick: (s: string) => `बढ़िया — ${s}। Confirm करने के लिए अपना नाम बताइए?`,
    booked: (n: string, s: string, biz: string) =>
      `✅ बुक हो गया! ${n}, आपका slot ${s} है, ${biz} में।\n2 घंटे पहले reminder मिलेगा। (यह simulation है — असली बुकिंग नहीं हुई।)`,
    q: {
      prices: "दाम",
      all: "सारे दाम",
      timings: "समय",
      location: "पता",
      book: "Slot बुक करें",
      staff: "स्टाफ से बात",
      thanks: "धन्यवाद",
    },
  },
};
export const texts = (lang: Lang = "en") => T[lang] ?? T.en;

const list = (b: Industry) => b.services.map((s) => `• ${s.name} — ${s.price}`).join("\n");

export function greeting(b: Industry, lang: Lang = "en"): EngineReply {
  const t = texts(lang);
  return { intent: "greeting", text: t.hello(b), quick: t.helloQuick };
}

const serviceWords = (b: Industry) =>
  b.services.flatMap((s) =>
    normalise(s.name)
      .split(" ")
      .filter((w) => w.length > 3),
  );

/** Answers one message for the given sample business. Pure function — no network, no storage. */
export function answer(input: string, b: Industry, lang: Lang = "en"): EngineReply {
  const t = texts(lang);
  const text = canonical(input.slice(0, MAX_INPUT), serviceWords(b));
  if (!text) return { intent: "unknown", text: t.empty, quick: [t.q.prices, t.q.timings] };

  // 1. A specific service mentioned → its price.
  const svc = matchService(text, b);

  // 2. Business FAQ search (keyword overlap) — checked before generic intents so specific answers win.
  let best: { score: number; a: string } = { score: 0, a: "" };
  for (const f of b.faqs) {
    const score = f.keys.filter((k) => hasWord(text, k)).length;
    if (score > best.score) best = { score, a: (lang !== "en" && f[lang]) || f.a };
  }

  const intent = detectIntent(text);
  const strongBooking = intent === "booking" && STRONG_BOOKING.some((w) => hasWord(text, w));
  if (best.score > 0 && !strongBooking && intent !== "human")
    return { intent: "faq", text: best.a, quick: [t.q.book, t.q.prices] };
  if (svc && (intent === "price" || intent === "unknown" || intent === "overview"))
    return {
      intent: "service",
      text: t.service(svc.name, svc.price),
      quick: [t.q.book, t.q.all],
    };

  switch (intent) {
    case "greeting":
      return greeting(b, lang);
    case "price":
      return {
        intent,
        text: `${t.prices}\n${list(b)}\n${t.askBook}`,
        quick: [t.q.book, t.q.location],
      };
    case "timings":
      return {
        intent,
        text: `${t.timings(b.timings)} ${t.askBook}`,
        quick: [t.q.book, t.q.location],
      };
    case "overview":
      return { intent, text: t.overview(b), quick: [t.q.prices, t.q.book] };
    case "location":
      return { intent, text: t.location(b.location), quick: [t.q.timings, t.q.book] };
    case "booking":
      return { intent, text: t.booking, slots: b.slots };
    case "human":
      return { intent, text: t.human };
    case "thanks":
      return { intent, text: t.thanks, quick: [t.q.prices, t.q.book] };
    default:
      // 3. Clarification + safe fallback — never guess.
      return {
        intent: "unknown",
        text: t.notListed(b),
        quick: [t.q.staff, t.q.prices, t.q.book],
      };
  }
}

/**
 * Service the customer means: its main (last) word, or two of its words, must be present —
 * so "teeth whitening" does NOT match "Teeth cleaning", but "cleaning" or "3 bhk" do.
 */
export function matchService(text: string, b: Industry) {
  let best: { s: Industry["services"][number]; score: number } | null = null;
  for (const s of b.services) {
    const ws = normalise(s.name.replace(/\([^)]*\)/g, ""))
      .split(" ")
      .filter(Boolean);
    const head = [...ws].reverse().find((w) => w.length > 3);
    const hits = ws.filter((w) => hasWord(text, w)).length;
    const ok = (head && hasWord(text, head)) || hits >= 2;
    if (ok && (!best || hits > best.score)) best = { s, score: hits };
  }
  return best?.s;
}
