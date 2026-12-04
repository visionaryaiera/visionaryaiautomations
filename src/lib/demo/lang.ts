// Lightweight multilingual input layer for the zero-cost demo engines (browser only, no AI, no network).
// Telugu / Hindi script words, romanised Telugu / Hindi and common typos are mapped to canonical English
// keywords, so the existing keyword matching understands them. Nothing here invents an answer.

export type Lang = "en" | "te" | "hi";
export const LANGS: { id: Lang; label: string; locale: string }[] = [
  { id: "en", label: "English", locale: "en-IN" },
  { id: "te", label: "తెలుగు", locale: "te-IN" },
  { id: "hi", label: "हिन्दी", locale: "hi-IN" },
];
export const localeOf = (l: Lang) => LANGS.find((x) => x.id === l)!.locale;

/** Script of the text: Telugu → te, Devanagari → hi, otherwise null (English or romanised). */
export function detectScript(text: string): Lang | null {
  const te = (text.match(/[ఀ-౿]/g) || []).length;
  const hi = (text.match(/[ऀ-ॿ]/g) || []).length;
  if (!te && !hi) return null;
  return te >= hi ? "te" : "hi";
}

/** Lower-case, keep letters + combining marks (Telugu / Hindi vowel signs) + digits. */
export function normalise(s: string, max = 300): string {
  return String(s || "")
    .toLowerCase()
    .slice(0, max)
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Native-script words are matched as prefixes (Telugu / Hindi add suffixes: ధరలు, బుకింగ్‌కి …).
const NATIVE: [string, string][] = [
  // Telugu
  ["ధర", "price"],
  ["రేటు", "price"],
  ["రేట్", "price"],
  ["ఖర్చు", "cost"],
  ["ఫీజు", "fees"],
  ["ఎంత", "how much"],
  ["ప్రైస్", "price"],
  ["టైమింగ్", "timings"],
  ["సమయ", "timings"],
  ["ఎప్పుడు", "when"],
  ["ఎన్ని గంటల", "timings"],
  ["ఎక్కడ", "where"],
  ["అడ్రస్", "address"],
  ["చిరునామా", "address"],
  ["లొకేషన్", "location"],
  ["బుక్", "book"],
  ["బుకింగ్", "booking"],
  ["అపాయింట్", "appointment"],
  ["స్లాట్", "slot"],
  ["ధన్యవాద", "thanks"],
  ["థాంక్", "thanks"],
  ["నమస్కార", "hello"],
  ["నమస్తే", "hello"],
  ["హలో", "hello"],
  ["హాయ్", "hello"],
  ["మనిషి", "human"],
  ["స్టాఫ్", "staff"],
  ["మేనేజర్", "manager"],
  ["మాట్లాడ", "talk to"],
  ["ఈరోజు", "today"],
  ["ఈ రోజు", "today"],
  ["రేపు", "tomorrow"],
  ["డెమో", "demo"],
  ["ట్రయల్", "trial"],
  ["ఫ్రీ", "free"],
  ["ఉచిత", "free"],
  // Hindi
  ["कीमत", "price"],
  ["क़ीमत", "price"],
  ["दाम", "price"],
  ["रेट", "price"],
  ["प्राइस", "price"],
  ["फीस", "fees"],
  ["खर्च", "cost"],
  ["कितन", "how much"],
  ["समय", "timings"],
  ["टाइमिंग", "timings"],
  ["कब", "when"],
  ["कहाँ", "where"],
  ["कहां", "where"],
  ["पता", "address"],
  ["एड्रेस", "address"],
  ["लोकेशन", "location"],
  ["बुक", "book"],
  ["बुकिंग", "booking"],
  ["अपॉइंट", "appointment"],
  ["स्लॉट", "slot"],
  ["धन्यवाद", "thanks"],
  ["शुक्रिया", "thanks"],
  ["थैंक", "thanks"],
  ["नमस्ते", "hello"],
  ["नमस्कार", "hello"],
  ["हेलो", "hello"],
  ["हैलो", "hello"],
  ["इंसान", "human"],
  ["स्टाफ", "staff"],
  ["मैनेजर", "manager"],
  ["बात", "talk to"],
  ["आज", "today"],
  ["कल", "tomorrow"],
  ["डेमो", "demo"],
  ["ट्रायल", "trial"],
  ["फ्री", "free"],
  // Yes / no / closing
  ["అవును", "yes"],
  ["సరే", "yes"],
  ["ఓకే", "yes"],
  ["తప్పకుండా", "yes"],
  ["हाँ", "yes"],
  ["हां", "yes"],
  ["ठीक", "yes"],
  ["ओके", "yes"],
  ["ज़रूर", "yes"],
  ["जरूर", "yes"],
  ["లేదు", "no"],
  ["వద్దు", "no"],
  ["नहीं", "no"],
  ["नही", "no"],
  ["చాలు", "bye"],
  ["బై బై", "bye"],
  ["बाय", "bye"],
  ["ఏమేమి", "services"],
  ["क्या क्या", "services"],
  ["ఖాళీ", "available"],
  ["खाली", "available"],
  ["उपलब्ध", "available"],
  // Common business FAQ topics (map to the English FAQ keys of the sample businesses)
  ["ఇన్సూరెన్స్", "insurance"],
  ["इंश्योरेंस", "insurance"],
  ["बीमा", "insurance"],
  ["పార్కింగ్", "parking"],
  ["पार्किंग", "parking"],
  ["నొప్పి", "pain"],
  ["दर्द", "pain"],
  ["లోన్", "loan"],
  ["लोन", "loan"],
  ["ఈఎంఐ", "emi"],
  ["ईएमआई", "emi"],
  ["రెరా", "rera"],
  ["रेरा", "rera"],
  ["పొసెషన్", "possession"],
  ["పజెషన్", "possession"],
  ["पज़ेशन", "possession"],
  ["पजेशन", "possession"],
  ["డెలివరీ", "delivery"],
  ["डिलीवरी", "delivery"],
  ["డెలివరి", "delivery"],
  ["టేబుల్", "table"],
  ["टेबल", "table"],
  ["వెజ్", "veg"],
  ["శాకాహార", "veg"],
  ["शाकाहारी", "veg"],
  ["वेज", "veg"],
  ["లేడీ", "lady"],
  ["మహిళ", "women"],
  ["महिला", "women"],
  ["लेडी", "lady"],
  ["ప్రొడక్ట్", "product"],
  ["प्रोडक्ट", "product"],
  ["ఇంటికి", "home"],
  ["ఇంటి దగ్గర", "home"],
  ["घर", "home"],
  ["ఆన్లైన్", "online"],
  ["ఆన్ లైన్", "online"],
  ["ऑनलाइन", "online"],
  ["బ్యాచ్", "batch"],
  ["बैच", "batch"],
  ["మెటీరియల్", "material"],
  ["నోట్స్", "notes"],
  ["नोट्स", "notes"],
  ["रिटर्न", "return"],
  ["రిటర్న్", "return"],
  ["ఎక్స్చేంజ్", "exchange"],
  ["ఎక్స్ చేంజ్", "exchange"],
  ["एक्सचेंज", "exchange"],
  ["రీఫండ్", "refund"],
  ["रिफंड", "refund"],
  ["वापस", "return"],
  ["క్యాష్", "cash"],
  ["कैश", "cash"],
  ["పేమెంట్", "payment"],
  ["पेमेंट", "payment"],
  ["యూపీఐ", "upi"],
  ["यूपीआई", "upi"],
  ["కొత్త", "new"],
  ["नया", "new"],
  ["नई", "new"],
  ["नए", "new"],
  ["मुफ्त", "free"],
  // "Tell me about …"
  ["గురించి", "about"],
  ["చెప్పండి", "tell me"],
  ["చెప్పు", "tell me"],
  ["వివరాలు", "details"],
  ["बताइए", "tell me"],
  ["बताइये", "tell me"],
  ["बताओ", "tell me"],
  ["बताएं", "tell me"],
  ["बारे में", "about"],
  ["जानकारी", "information"],
  ["మెనూ", "menu"],
  ["मेनू", "menu"],
  ["मेन्यू", "menu"],
  // Sample-business service words written in Telugu / Hindi script (so "రూట్ కెనాల్ ఎంత" finds Root canal)
  ["కన్సల్ట", "consultation"],
  ["कंसल्ट", "consultation"],
  ["క్లీనింగ్", "cleaning"],
  ["क्लीनिंग", "cleaning"],
  ["రూట్", "root"],
  ["रूट", "root"],
  ["కెనాల్", "canal"],
  ["कैनाल", "canal"],
  ["केनाल", "canal"],
  ["బ్రేసెస్", "braces"],
  ["ब्रेसेस", "braces"],
  ["ఫ్లాట్", "flat"],
  ["फ्लैट", "flat"],
  ["ప్లాట్", "plot"],
  ["प्लॉट", "plot"],
  ["प्लाट", "plot"],
  ["బిర్యానీ", "biryani"],
  ["బిర్యాని", "biryani"],
  ["बिरयानी", "biryani"],
  ["बिरियानी", "biryani"],
  ["థాలీ", "thali"],
  ["थाली", "thali"],
  ["ఫ్యామిలీ", "family"],
  ["फैमिली", "family"],
  ["పార్టీ", "party"],
  ["पार्टी", "party"],
  ["హెయిర్ కట్", "haircut"],
  ["హెయిర్కట్", "haircut"],
  ["హెయిర్‌కట్", "haircut"],
  ["हेयर कट", "haircut"],
  ["हेयरकट", "haircut"],
  ["ఫేషియల్", "facial"],
  ["फेशियल", "facial"],
  ["బ్రైడల్", "bridal"],
  ["ब्राइडल", "bridal"],
  ["స్పా", "spa"],
  ["स्पा", "spa"],
  ["చీర", "sarees"],
  ["శారీ", "sarees"],
  ["साड़ी", "sarees"],
  ["साडी", "sarees"],
  ["కుర్తీ", "kurtis"],
  ["कुर्ती", "kurtis"],
  ["షర్ట్", "shirts"],
  ["शर्ट", "shirts"],
  ["స్పోకెన్", "spoken"],
  ["स्पोकन", "spoken"],
  ["ట్యూషన్", "tuition"],
  ["ट्यूशन", "tuition"],
  ["బ్యాంక్", "bank"],
  ["बैंक", "bank"],
  // Open / closed ("रविवार को खुले हैं?", "ఆదివారం తెరిచి ఉంటుందా")
  ["खुला", "open"],
  ["खुले", "open"],
  ["खुली", "open"],
  ["बंद", "closed"],
  ["తెరిచి", "open"],
  ["ఓపెన్", "open"],
  ["మూసి", "closed"],
  // Parts of the day (slot choice without an exact time: "రేపు ఉదయం", "कल शाम")
  ["ఉదయం", "morning"],
  ["పొద్దున", "morning"],
  ["మధ్యాహ్నం", "afternoon"],
  ["సాయంత్రం", "evening"],
  ["రాత్రి", "night"],
  ["सुबह", "morning"],
  ["दोपहर", "afternoon"],
  ["शाम", "evening"],
  ["रात", "night"],
  // Days (slot choice: "శనివారం 10", "रविवार 11")
  ["శనివారం", "saturday"],
  ["ఆదివారం", "sunday"],
  ["शनिवार", "saturday"],
  ["रविवार", "sunday"],
  // Conversation control
  ["మళ్ళీ చెప్ప", "repeat"],
  ["మళ్లీ చెప్ప", "repeat"],
  ["ఇంకోసారి", "repeat"],
  ["फिर से", "repeat"],
  ["दोबारा", "repeat"],
  ["నెమ్మదిగా", "slowly"],
  ["మెల్లగా", "slowly"],
  ["धीरे", "slowly"],
  ["ఆలోచి", "think"],
  ["सोच", "think"],
  ["మీ పేరు", "your name"],
  ["आपका नाम", "your name"],
  ["తెలుగు", "telugu"],
  ["तेलुगु", "telugu"],
  ["హిందీ", "hindi"],
  ["हिंदी", "hindi"],
  ["हिन्दी", "hindi"],
  ["ఇంగ్లీష్", "english"],
  ["ఇంగ్లిష్", "english"],
  ["इंग्लिश", "english"],
  ["ఎన్ని రోజులు", "how many days"],
  ["कितने दिन", "how many days"],
  ["గ్యారంటీ", "guarantee"],
  ["గ్యారెంటీ", "guarantee"],
  ["गारंटी", "guarantee"],
];

// Romanised Telugu / Hindi (whole words).
const ROMAN: Record<string, string> = {
  entha: "how much",
  enta: "how much",
  enthaa: "how much",
  dhara: "price",
  dharalu: "price",
  kharchu: "cost",
  kitna: "how much",
  kitne: "how much",
  kitni: "how much",
  keemat: "price",
  kimat: "price",
  daam: "price",
  samayam: "timings",
  samay: "timings",
  eppudu: "when",
  kab: "when",
  ekkada: "where",
  kahan: "where",
  kidhar: "where",
  dhanyavad: "thanks",
  dhanyavadalu: "thanks",
  shukriya: "thanks",
  namaste: "hello",
  namaskaram: "hello",
  repu: "tomorrow",
  eroju: "today",
  aaj: "today",
  subah: "morning",
  sham: "evening",
  shaam: "evening",
  raat: "night",
  dopahar: "afternoon",
  udayam: "morning",
  podduna: "morning",
  sayantram: "evening",
  ratri: "night",
  khula: "open",
  khule: "open",
  avunu: "yes",
  sare: "yes",
  haan: "yes",
  han: "yes",
  theek: "yes",
  thik: "yes",
  ledu: "no",
  vaddu: "no",
  nahi: "no",
  nahin: "no",
  chalu: "bye",
  chaalu: "bye",
  gurinchi: "about",
  cheppandi: "tell me",
  cheppu: "tell me",
  batao: "tell me",
  bataiye: "tell me",
  bataye: "tell me",
  baare: "about",
  nemmadiga: "slowly",
  dheere: "slowly",
  dhire: "slowly",
};

// English keyword vocabulary for typo tolerance (only words of 5+ letters, never short ambiguous ones).
const VOCAB = [
  "price",
  "prices",
  "pricing",
  "charges",
  "timing",
  "timings",
  "location",
  "address",
  "directions",
  "appointment",
  "booking",
  "schedule",
  "thanks",
  "hello",
  "manager",
  "callback",
  "whatsapp",
  "website",
  "automation",
  "chatbot",
  "receptionist",
  "insurance",
  "parking",
];

/** Optimal-string-alignment distance (Levenshtein + adjacent transposition), early exit above `max`. */
export function editDistance(a: string, b: string, max = 2): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

/** Closest vocabulary word for a typo, or null. `extra` adds business words (service names…). */
export function fuzzyWord(w: string, extra: string[] = []): string | null {
  if (w.length < 5 || !/^[a-z]+$/.test(w) || VOCAB.includes(w) || extra.includes(w)) return null;
  const max = w.length >= 8 ? 2 : 1;
  let best: { v: string; d: number } | null = null;
  for (const v of [...VOCAB, ...extra]) {
    if (v.length < 5 || v === w) continue;
    const d = editDistance(w, v, max);
    if (d <= max && (!best || d < best.d)) best = { v, d };
  }
  return best?.v ?? null;
}

/**
 * Normalised text plus canonical English keywords for every Telugu / Hindi / romanised / misspelt word found.
 * Example: "ధరలు ఎంత?" → "ధరలు ఎంత price how much".
 */
export function canonical(input: string, extraVocab: string[] = []): string {
  const text = normalise(input);
  if (!text) return "";
  const add = new Set<string>();
  for (const [k, v] of NATIVE) {
    if (k.includes(" ") ? text.includes(k) : text.split(" ").some((t) => t.startsWith(k)))
      add.add(v);
  }
  for (const t of text.split(" ")) {
    if (ROMAN[t]) add.add(ROMAN[t]);
    else {
      const f = fuzzyWord(t, extraVocab);
      if (f) add.add(f);
    }
  }
  return add.size ? `${text} ${[...add].join(" ")}` : text;
}

/** Whole-word / phrase match on canonical text (works for Unicode words too). */
export const hasWord = (text: string, w: string) => ` ${text} `.includes(` ${w} `);
