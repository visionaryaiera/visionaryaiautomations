// Visionary AI Automations — service registry + zero-cost sales assistant (browser only, no AI, no network).
// Prices come ONLY from the published service pages (SERVICE_EXTRAS). Services without a published price
// get "depends on your requirement" — never an invented number. To update text or aliases, edit this file;
// to update prices, edit src/lib/serviceExtras.ts (the same data the service pages show).
import { SERVICE_EXTRAS } from "../serviceExtras.ts";
import { canonical, hasWord, normalise, type Lang } from "./lang.ts";
import type { EngineReply } from "./faqEngine.ts";

export const SITE = "visionaryaiautomations.com";
export const WHATSAPP = "+91 94910 71248";
const WA_LINK = "https://wa.me/919491071248";

type L<T> = Record<Lang, T>;
export interface VaiService {
  id: string;
  name: L<string>;
  aliases: string[]; // English / romanised (whole words or phrases) + native-script prefixes
  pitch: L<string>; // what it does + business benefit, 1–2 sentences
  questions: L<string[]>; // requirement discovery, asked one at a time
  pricingKey?: keyof typeof SERVICE_EXTRAS; // published prices; absent = depends on requirement
  page?: string;
  demo: string;
}

export const VAI_SERVICES: VaiService[] = [
  {
    id: "whatsapp",
    name: { en: "WhatsApp AI", te: "WhatsApp AI", hi: "WhatsApp AI" },
    aliases: [
      "whatsapp",
      "whats app",
      "watsapp",
      "whatsup",
      "wa bot",
      "whatsapp bot",
      "whatsapp agent",
      "whatsapp chatbot",
      "whatsapp ai",
      "వాట్సాప్",
      "వాట్సప్",
      "व्हाट्सएप",
      "व्हाट्सऐप",
      "वॉट्सऐप",
    ],
    pitch: {
      en: "Our WhatsApp AI answers customer questions automatically, 24/7, records every enquiry and books appointments — and alerts your team when a person is needed.",
      te: "మా WhatsApp AI ద్వారా కస్టమర్ ప్రశ్నలకు ఆటోమేటిక్‌గా సమాధానాలు ఇవ్వడం, enquiries నమోదు చేయడం, appointments నిర్వహించడం సాధ్యమవుతుంది.",
      hi: "हमारा WhatsApp AI ग्राहकों के सवालों का अपने-आप जवाब देता है, हर enquiry दर्ज करता है और appointments बुक करता है।",
    },
    questions: {
      en: [
        "What type of business do you have?",
        "What do customers ask you most on WhatsApp?",
        "Do you also need appointment booking?",
      ],
      te: [
        "మీది ఏ రకమైన బిజినెస్?",
        "WhatsApp లో కస్టమర్లు మిమ్మల్ని ఎక్కువగా ఏమి అడుగుతారు?",
        "Appointment booking కూడా కావాలా?",
      ],
      hi: [
        "आपका बिज़नेस किस तरह का है?",
        "WhatsApp पर ग्राहक आपसे सबसे ज़्यादा क्या पूछते हैं?",
        "क्या appointment booking भी चाहिए?",
      ],
    },
    pricingKey: "whatsapp-chatbot",
    page: "/services/whatsapp-chatbot",
    demo: "/demo/whatsapp",
  },
  {
    id: "voice",
    name: { en: "AI voice agent", te: "AI voice agent", hi: "AI voice agent" },
    aliases: [
      "voice",
      "voice agent",
      "voice bot",
      "voice ai",
      "calling",
      "calling agent",
      "call agent",
      "calls",
      "receptionist",
      "ai receptionist",
      "telecaller",
      "phone calls",
      "inbound",
      "outbound",
      "వాయిస్",
      "కాలింగ్",
      "కాల్స్",
      "రిసెప్షనిస్ట్",
      "वॉइस",
      "कॉलिंग",
      "कॉल्स",
      "रिसेप्शनिस्ट",
    ],
    pitch: {
      en: "Our AI voice agent can handle customer enquiries and appointment requests over phone calls, and sends your team a summary of each call.",
      te: "మా AI voice agent ఫోన్ కాల్స్‌లో కస్టమర్ ప్రశ్నలకు సమాధానం ఇస్తుంది, appointments బుక్ చేస్తుంది, ప్రతి కాల్ summary మీ టీమ్‌కి పంపుతుంది.",
      hi: "हमारा AI voice agent फ़ोन कॉल पर ग्राहकों के सवालों के जवाब देता है, appointments बुक करता है और हर कॉल का summary आपकी टीम को भेजता है।",
    },
    questions: {
      en: [
        "Do you need inbound calls, outbound calls, or both?",
        "Which languages should the agent speak?",
        "Roughly how many calls do you get per day?",
      ],
      te: [
        "మీకు incoming calls, outgoing calls, లేదా రెండూ కావాలా?",
        "Agent ఏ భాషల్లో మాట్లాడాలి?",
        "రోజుకు సుమారు ఎన్ని కాల్స్ వస్తాయి?",
      ],
      hi: [
        "आपको incoming calls, outgoing calls, या दोनों चाहिए?",
        "Agent को किन भाषाओं में बात करनी चाहिए?",
        "रोज़ लगभग कितनी कॉल आती हैं?",
      ],
    },
    pricingKey: "voice-agent",
    page: "/services/voice-agent",
    demo: "/demo/voice",
  },
  {
    id: "website",
    name: { en: "Business website", te: "బిజినెస్ వెబ్‌సైట్", hi: "बिज़नेस वेबसाइट" },
    aliases: [
      "website",
      "web site",
      "webpage",
      "web page",
      "web development",
      "landing page",
      "ecommerce",
      "e commerce",
      "online store",
      "వెబ్",
      "वेबसाइट",
      "वेब",
    ],
    pitch: {
      en: "We build fast, mobile-friendly business websites with Google SEO and an AI chat, and every enquiry reaches your WhatsApp.",
      te: "మేము mobile-friendly బిజినెస్ వెబ్‌సైట్ తయారు చేస్తాము — Google SEO, AI chat తో; ప్రతి enquiry నేరుగా మీ WhatsApp కి వస్తుంది.",
      hi: "हम mobile-friendly बिज़नेस वेबसाइट बनाते हैं — Google SEO और AI chat के साथ; हर enquiry सीधे आपके WhatsApp पर आती है।",
    },
    questions: {
      en: [
        "What type of business is the website for?",
        "Do you need online orders or payments (e-commerce)?",
        "Do you already have a domain name?",
      ],
      te: [
        "వెబ్‌సైట్ ఏ బిజినెస్ కోసం?",
        "Online orders లేదా payments (e-commerce) కావాలా?",
        "మీకు ఇప్పటికే domain name ఉందా?",
      ],
      hi: [
        "वेबसाइट किस बिज़नेस के लिए है?",
        "क्या online orders या payments (e-commerce) चाहिए?",
        "क्या आपके पास पहले से domain name है?",
      ],
    },
    pricingKey: "ai-business-website",
    page: "/services/ai-business-website",
    demo: "/demo/website",
  },
  {
    id: "chatbot",
    name: { en: "Website chatbot", te: "Website chatbot", hi: "Website chatbot" },
    aliases: [
      "chatbot",
      "chat bot",
      "website chatbot",
      "web chatbot",
      "chat widget",
      "site chat",
      "live chat",
      "చాట్",
      "चैटबॉट",
      "चैट",
    ],
    pitch: {
      en: "Our website chatbot answers visitors instantly on your site, saves their details as leads and can book appointments.",
      te: "మా website chatbot మీ సైట్‌కి వచ్చినవారికి వెంటనే సమాధానం ఇస్తుంది, వారి వివరాలను leads గా సేవ్ చేస్తుంది, appointments కూడా బుక్ చేయగలదు.",
      hi: "हमारा website chatbot आपकी साइट पर आने वालों को तुरंत जवाब देता है, उनकी details leads के रूप में सेव करता है और appointments भी बुक कर सकता है।",
    },
    questions: {
      en: [
        "Do you already have a website?",
        "What should the chatbot mainly do — answer questions, collect leads or book appointments?",
      ],
      te: [
        "మీకు ఇప్పటికే వెబ్‌సైట్ ఉందా?",
        "Chatbot ముఖ్యంగా ఏం చేయాలి — ప్రశ్నలకు సమాధానాలు, leads సేకరణ, లేదా appointments?",
      ],
      hi: [
        "क्या आपकी वेबसाइट पहले से है?",
        "Chatbot मुख्य रूप से क्या करे — सवालों के जवाब, leads जमा करना या appointments?",
      ],
    },
    demo: "/demo/chatbot",
  },
  {
    id: "crm",
    name: {
      en: "CRM & lead management",
      te: "CRM & lead management",
      hi: "CRM और lead management",
    },
    aliases: [
      "crm",
      "lead management",
      "leads management",
      "manage leads",
      "leads",
      "lead",
      "sales pipeline",
      "pipeline",
      "follow up",
      "followup",
      "follow ups",
      "customer management",
      "lead tracking",
      "సీఆర్ఎం",
      "లీడ్",
      "लीड",
    ],
    pitch: {
      en: "Our CRM keeps your leads, follow-ups and sales pipeline in one place, with reminders so no enquiry is forgotten.",
      te: "మా CRM మీ leads, follow-ups, sales pipeline అన్నింటినీ ఒకే చోట ఉంచుతుంది; reminders వల్ల ఏ enquiry మిస్ అవ్వదు.",
      hi: "हमारा CRM लीड, फॉलो-अप और बिक्री प्रक्रिया को एक जगह संभालने में मदद करता है।",
    },
    questions: {
      en: [
        "Where do most of your leads come from?",
        "How many people in your team handle leads?",
        "Which reports do you need — daily leads, follow-ups due, or sales?",
      ],
      te: [
        "మీకు ఎక్కువ leads ఎక్కడి నుంచి వస్తాయి?",
        "మీ టీమ్‌లో ఎంతమంది leads చూసుకుంటారు?",
        "మీకు ఏ reports కావాలి — రోజువారీ leads, follow-ups, లేదా sales?",
      ],
      hi: [
        "आपकी ज़्यादातर लीड कहाँ से आती हैं?",
        "आपकी टीम में कितने लोग लीड संभालते हैं?",
        "आपको कौन-सी reports चाहिए — रोज़ की लीड, follow-ups या sales?",
      ],
    },
    demo: "/demo/crm",
  },
  {
    id: "automation",
    name: { en: "AI automation", te: "AI automation", hi: "AI automation" },
    aliases: [
      "automation",
      "automate",
      "automations",
      "business automation",
      "ai automation",
      "workflow",
      "workflows",
      "n8n",
      "manual work",
      "repetitive",
      "ai agent",
      "ai agents",
      "ఆటోమేషన్",
      "ऑटोमेशन",
    ],
    pitch: {
      en: "We automate repetitive work by connecting WhatsApp, forms, sheets, CRM and email, so leads and tasks move on their own and you get alerts when something needs attention.",
      te: "మేము WhatsApp, forms, sheets, CRM, email ని కలిపి మీ repetitive పనులను automate చేస్తాము; leads, tasks ఆటోమేటిక్‌గా ముందుకు వెళ్తాయి.",
      hi: "हम WhatsApp, forms, sheets, CRM और email को जोड़कर आपके बार-बार होने वाले काम automate करते हैं; leads और tasks अपने-आप आगे बढ़ते हैं।",
    },
    questions: {
      en: [
        "Which task does your team repeat most every day?",
        "Which apps do you use now — for example Excel, Google Sheets or a CRM?",
        "What result do you want — saved time, faster replies or fewer errors?",
      ],
      te: [
        "మీ టీమ్ రోజూ మళ్ళీ మళ్ళీ చేసే పని ఏది?",
        "ఇప్పుడు ఏ apps వాడుతున్నారు — ఉదాహరణకు Excel, Google Sheets, CRM?",
        "మీకు ఏ ఫలితం కావాలి — సమయం ఆదా, వేగంగా replies, లేదా తక్కువ తప్పులు?",
      ],
      hi: [
        "आपकी टीम रोज़ कौन-सा काम बार-बार करती है?",
        "अभी आप कौन-से apps इस्तेमाल करते हैं — जैसे Excel, Google Sheets या CRM?",
        "आपको क्या नतीजा चाहिए — समय की बचत, तेज़ जवाब या कम गलतियाँ?",
      ],
    },
    pricingKey: "ai-automation",
    page: "/services/ai-automation",
    demo: "/demo/automation",
  },
  {
    id: "video",
    name: { en: "AI video ads", te: "AI video ads", hi: "AI video ads" },
    aliases: [
      "video",
      "videos",
      "video ad",
      "video ads",
      "promo video",
      "promotional video",
      "promotional videos",
      "reel",
      "reels",
      "shorts",
      "వీడియో",
      "वीडियो",
    ],
    pitch: {
      en: "We make AI video ads: 15–30 second videos with script and voice-over, in Telugu and English, ready for Reels, Shorts and Feed.",
      te: "మేము AI video ads తయారు చేస్తాము: script, voice-over తో 15–30 సెకన్ల వీడియోలు, తెలుగు & English లో, Reels, Shorts, Feed కి రెడీ.",
      hi: "हम AI video ads बनाते हैं: script और voice-over के साथ 15–30 सेकंड के वीडियो, Telugu और English में, Reels, Shorts और Feed के लिए तैयार।",
    },
    questions: {
      en: [
        "What product or service should the video promote?",
        "Which platform — Instagram, Facebook or YouTube?",
        "Which language should the voice-over be in?",
      ],
      te: [
        "వీడియోలో ఏ product లేదా service చూపించాలి?",
        "ఏ platform కోసం — Instagram, Facebook, YouTube?",
        "Voice-over ఏ భాషలో కావాలి?",
      ],
      hi: [
        "वीडियो में कौन-सा product या service दिखाना है?",
        "किस platform के लिए — Instagram, Facebook या YouTube?",
        "Voice-over किस भाषा में चाहिए?",
      ],
    },
    pricingKey: "ai-video-ads",
    page: "/services/ai-video-ads",
    demo: "/demo/ads",
  },
  {
    id: "ads",
    name: {
      en: "AI ads (Facebook / Instagram)",
      te: "AI ads (Facebook / Instagram)",
      hi: "AI ads (Facebook / Instagram)",
    },
    aliases: [
      "ads",
      "ad",
      "advertising",
      "advertisement",
      "meta ads",
      "facebook ads",
      "instagram ads",
      "google ads",
      "campaign",
      "ad campaign",
      "marketing",
      "యాడ్",
      "విజ్ఞాపన",
      "विज्ञापन",
      "ऐड",
    ],
    pitch: {
      en: "We create AI ad creatives for Facebook and Instagram with local targeting, and send the leads straight to your chat.",
      te: "మేము Facebook, Instagram కోసం local targeting తో AI ad creatives తయారు చేస్తాము; leads నేరుగా మీ chat కి వస్తాయి.",
      hi: "हम Facebook और Instagram के लिए local targeting के साथ AI ad creatives बनाते हैं; leads सीधे आपकी chat में आती हैं।",
    },
    questions: {
      en: [
        "What product or service do you want to advertise?",
        "Who are your customers — which area and age group?",
        "What is the goal — calls, WhatsApp enquiries or store visits?",
      ],
      te: [
        "మీరు ఏ product లేదా service కి ads ఇవ్వాలనుకుంటున్నారు?",
        "మీ కస్టమర్లు ఎవరు — ఏ ఏరియా, ఏ వయసు వారు?",
        "Goal ఏమిటి — calls, WhatsApp enquiries, లేదా store visits?",
      ],
      hi: [
        "आप किस product या service का विज्ञापन करना चाहते हैं?",
        "आपके ग्राहक कौन हैं — कौन-सा इलाका और उम्र?",
        "Goal क्या है — calls, WhatsApp enquiries या store visits?",
      ],
    },
    demo: "/demo/ads",
  },
  {
    id: "social",
    name: {
      en: "Social media automation",
      te: "Social media automation",
      hi: "Social media automation",
    },
    aliases: [
      "social media",
      "social",
      "instagram",
      "facebook page",
      "comments",
      "dms",
      "dm",
      "సోషల్",
      "ఇన్‌స్టాగ్రామ్",
      "सोशल",
      "इंस्टाग्राम",
    ],
    pitch: {
      en: "Comments and DMs on Facebook and Instagram get answered automatically, and the enquiry moves to WhatsApp so it is never missed.",
      te: "Facebook, Instagram లో comments, DMs కి ఆటోమేటిక్‌గా సమాధానం వెళ్తుంది; enquiry WhatsApp కి వస్తుంది, కాబట్టి ఏదీ మిస్ అవ్వదు.",
      hi: "Facebook और Instagram पर comments और DMs का अपने-आप जवाब जाता है, और enquiry WhatsApp पर आ जाती है, ताकि कोई छूटे नहीं।",
    },
    questions: {
      en: [
        "Which platforms do you use — Instagram, Facebook or both?",
        "Roughly how many comments and DMs do you get per day?",
      ],
      te: [
        "మీరు ఏ platforms వాడుతున్నారు — Instagram, Facebook, లేదా రెండూ?",
        "రోజుకు సుమారు ఎన్ని comments, DMs వస్తాయి?",
      ],
      hi: [
        "आप कौन-से platforms इस्तेमाल करते हैं — Instagram, Facebook या दोनों?",
        "रोज़ लगभग कितने comments और DMs आते हैं?",
      ],
    },
    demo: "/demo/social-media",
  },
];

export const getVaiService = (id?: string | null) => VAI_SERVICES.find((s) => s.id === id);

const isNative = (a: string) => /[ऀ-ॿ]|[ఀ-౿]/.test(a);

/** Services mentioned in the text, best first. A service whose only matches sit inside a stronger
 * service's phrase ("ads" inside "video ads", "chatbot" inside "whatsapp chatbot") is dropped. */
export function detectServices(input: string): VaiService[] {
  const t = canonical(input);
  const tokens = t.split(" ");
  const hits = VAI_SERVICES.map((s) => {
    const m = s.aliases.filter((a) =>
      isNative(a) ? tokens.some((x) => x.startsWith(a)) : hasWord(t, a),
    );
    return { s, m, score: m.reduce((n, a) => n + a.split(" ").length, 0) };
  })
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score);
  const kept: typeof hits = [];
  for (const h of hits) {
    const covered = h.m.every((a) => kept.some((k) => k.m.some((x) => x !== a && hasWord(x, a))));
    if (!covered) kept.push(h);
  }
  return kept.map((h) => h.s);
}

const num = (p: string) => Number(p.replace(/[^\d]/g, "")) || Infinity;

/** Published price lines for a service, or null when its price depends on the requirement. */
export function priceLines(s: VaiService): string[] | null {
  const cards = s.pricingKey ? SERVICE_EXTRAS[s.pricingKey]?.pricing : undefined;
  if (!cards?.length) return null;
  return cards.map((c) => `• ${c.name} — ${c.price}${c.unit ?? ""}`);
}
const priceNote = (s: VaiService) =>
  s.pricingKey ? SERVICE_EXTRAS[s.pricingKey]?.pricing.find((c) => c.note)?.note : undefined;

/** Lowest published price per priced service (for "how much?" without a service). */
export function startingPrices(): string[] {
  return VAI_SERVICES.filter((s) => s.pricingKey).map((s) => {
    const c = [...SERVICE_EXTRAS[s.pricingKey!].pricing].sort(
      (a, b) => num(a.price) - num(b.price),
    )[0];
    const p = c.price.startsWith("from") ? c.price : `from ${c.price}`;
    return `• ${s.name.en} — ${p}${c.unit ?? ""}`;
  });
}

// ---- Sales assistant ---------------------------------------------------------------------------

const GENERAL: { id: string; words: string[] }[] = [
  {
    id: "human",
    words: [
      "human",
      "real person",
      "staff",
      "call me",
      "talk to",
      "manager",
      "callback",
      "talk to team",
    ],
  },
  { id: "trial", words: ["trial", "free trial", "free", "try free", "test it"] },
  { id: "demo", words: ["demo", "sample", "example", "show me", "chupinchu", "dikhao", "see it"] },
  { id: "quote", words: ["quote", "quotation", "estimate", "proposal"] },
  {
    id: "policy",
    words: [
      "how long",
      "how many days",
      "timeline",
      "take time",
      "takes time",
      "guarantee",
      "guaranteed",
      "warranty",
      "refund",
    ],
  },
  {
    id: "price",
    words: [
      "price",
      "prices",
      "pricing",
      "cost",
      "fee",
      "fees",
      "charges",
      "rate",
      "how much",
      "budget",
      "package",
      "packages",
      "plans",
    ],
  },
  { id: "thanks", words: ["thanks", "thank you", "thx", "ok thanks"] },
  { id: "greeting", words: ["hi", "hello", "hey", "hii", "good morning", "good evening"] },
];

const SWITCH = [
  "need",
  "want",
  "interested",
  "tell me",
  "what is",
  "also",
  "kavali",
  "kaavali",
  "chahiye",
  "explain",
];
const NATIVE_SWITCH = ["కావాలి", "చెప్పండి", "గురించి", "चाहिए", "बताइए", "बताओ", "बारे में"];

export interface VaiCtx {
  service: string | null; // active service
  pitched: string[]; // services already explained (no repeated introductions)
  next: Record<string, number>; // next discovery question index per service
  awaitQ: { svc: string; i: number } | null; // question waiting for an answer
  answers: Record<string, string[]>; // requirement notes collected this session (never sent anywhere)
  greeted: boolean;
  unknowns: number;
  offer: "link" | "demo" | "trial" | "more" | null; // what our last message offered (for "yes" / "no")
}
export const newVaiCtx = (): VaiCtx => ({
  service: null,
  pitched: [],
  next: {},
  awaitQ: null,
  answers: {},
  greeted: false,
  unknowns: 0,
  offer: null,
});

const V = {
  en: {
    hello:
      "Hello! 👋 I'm the Visionary AI Automations assistant. I can explain our WhatsApp AI, voice agents, websites, CRM, automation and video ads, share prices, or show a demo. What would you like help with?",
    helloAgain: "Hello again! Which service can I help you with?",
    again: "As I said,",
    noProblem: "No problem. Anything else I can help you with?",
    bye: "Thank you for talking to Visionary AI Automations! Have a great day. 👋",
    unknown2:
      "Let me make it simple. You can ask things like “WhatsApp AI price”, “show me the voice demo” or “free trial”. What would you like?",
    quick: ["WhatsApp AI", "Voice agent", "Website", "Prices", "Free trial"],
    which: "Which one should we start with?",
    pricesOf: (n: string) => `${n} prices:`,
    depends: (n: string) =>
      `${n} pricing depends on your requirement, so our team shares an exact quotation.`,
    startPrices: "Prices depend on the service. Starting prices:",
    askService: "Which service do you need?",
    demo: (n: string) => `Here is the ${n} demo — you can try it right now in your browser:`,
    demoAll: "You can try all our demos here, free and in your browser:",
    trial:
      "You can start a free 3-day trial: we set up a sample assistant with your business details, no payment needed.",
    quote: `Our team will prepare a quotation for you. Share your requirement here, or message us on WhatsApp at ${WHATSAPP}.`,
    human: `Sure — our team will help you directly. Message us on WhatsApp at ${WHATSAPP}. (This demo doesn't send anything.)`,
    thanks: "You're welcome! 😊 Anything else I can help with?",
    gotIt: "Got it, thank you.",
    monthly: "+ monthly plan, exact amount in your quotation",
    askDemo: "Would you like to see the live demo?",
    policy:
      "That depends on your requirement — timelines, guarantees and support terms are confirmed by our team in your quotation, so I won't guess. Shall I share our WhatsApp link?",
    later:
      "Sure, take your time. 🙂 You can try the demos or message us on WhatsApp whenever you're ready. Anything else I can help with?",
    done: (n: string) =>
      `Thanks — that's enough to suggest the right ${n} setup. The best next step is the live demo, or a free 3-day trial.`,
    unknown:
      "Sorry, I didn't fully understand. Are you asking about WhatsApp AI, a voice agent, a website, CRM, automation or video ads?",
    escalate: `I may not be the best one to answer that. Our team can help directly on WhatsApp at ${WHATSAPP}. Shall I share the link?`,
    q: { demo: "Show demo", trial: "Free trial", price: "Prices", human: "Talk to our team" },
  },
  te: {
    hello:
      "నమస్కారం! 👋 నేను Visionary AI Automations assistant ని. WhatsApp AI, voice agents, websites, CRM, automation, video ads గురించి చెప్పగలను, ధరలు చెప్పగలను, demo చూపించగలను. మీకు ఏ విషయంలో సహాయం కావాలి?",
    helloAgain: "మళ్ళీ నమస్కారం! ఏ service గురించి సహాయం కావాలి?",
    again: "ఇందాక చెప్పినట్టు,",
    noProblem: "సరే. ఇంకేమైనా సహాయం కావాలా?",
    bye: "Visionary AI Automations తో మాట్లాడినందుకు ధన్యవాదాలు! మంచి రోజు గడపండి. 👋",
    unknown2:
      "సులభంగా చెప్తాను. మీరు “WhatsApp AI ధర”, “voice demo చూపించు”, “ఫ్రీ ట్రయల్” లాంటివి అడగవచ్చు. ఏమి కావాలి?",
    quick: ["WhatsApp AI", "Voice agent", "వెబ్‌సైట్", "ధరలు", "ఫ్రీ ట్రయల్"],
    which: "ముందు దేనితో మొదలుపెడదాం?",
    pricesOf: (n: string) => `${n} ధరలు:`,
    depends: (n: string) =>
      `${n} ధర మీ requirement మీద ఆధారపడి ఉంటుంది, అందుకే మా టీమ్ ఖచ్చితమైన quotation ఇస్తుంది.`,
    startPrices: "ధర service ని బట్టి ఉంటుంది. మొదలయ్యే ధరలు:",
    askService: "మీకు ఏ service కావాలి?",
    demo: (n: string) => `ఇదిగో ${n} demo — మీ browser లోనే ఇప్పుడే try చేయవచ్చు:`,
    demoAll: "మా అన్ని demos ఇక్కడ ఉచితంగా try చేయవచ్చు:",
    trial:
      "మీరు 3 రోజుల ఫ్రీ ట్రయల్ మొదలుపెట్టవచ్చు: మీ బిజినెస్ వివరాలతో ఒక sample assistant సెట్ చేస్తాము, payment అవసరం లేదు.",
    quote: `మా టీమ్ మీకు quotation తయారు చేస్తుంది. మీ requirement ఇక్కడ చెప్పండి, లేదా WhatsApp లో ${WHATSAPP} కి మెసేజ్ చేయండి.`,
    human: `తప్పకుండా — మా టీమ్ నేరుగా సహాయం చేస్తుంది. WhatsApp లో ${WHATSAPP} కి మెసేజ్ చేయండి. (ఈ demo ఏదీ పంపదు.)`,
    thanks: "మీకు స్వాగతం! 😊 ఇంకేమైనా సహాయం కావాలా?",
    gotIt: "సరే, ధన్యవాదాలు.",
    monthly: "+ నెలవారీ plan — ఖచ్చితమైన మొత్తం మీ quotation లో",
    askDemo: "Live demo చూస్తారా?",
    policy:
      "అది మీ requirement మీద ఆధారపడి ఉంటుంది — timeline, guarantee, support వివరాలు మా టీమ్ మీ quotation లో confirm చేస్తుంది, నేను ఊహించి చెప్పను. WhatsApp link ఇవ్వమంటారా?",
    later:
      "సరే, నెమ్మదిగా ఆలోచించండి. 🙂 Demos try చేయండి, లేదా రెడీ అయినప్పుడు WhatsApp లో message చేయండి. ఇంకేమైనా సహాయం కావాలా?",
    done: (n: string) =>
      `ధన్యవాదాలు — మీకు సరైన ${n} setup చెప్పడానికి ఇది సరిపోతుంది. తర్వాతి step: live demo చూడండి, లేదా 3 రోజుల ఫ్రీ ట్రయల్ మొదలుపెట్టండి.`,
    unknown:
      "క్షమించండి, పూర్తిగా అర్థం కాలేదు. మీరు WhatsApp AI, voice agent, వెబ్‌సైట్, CRM, automation, లేదా video ads గురించి అడుగుతున్నారా?",
    escalate: `దీనికి మా టీమ్ సరిగ్గా సమాధానం ఇస్తుంది. WhatsApp లో ${WHATSAPP} కి మెసేజ్ చేయవచ్చు. Link ఇవ్వమంటారా?`,
    q: { demo: "Demo చూపించు", trial: "ఫ్రీ ట్రయల్", price: "ధరలు", human: "టీమ్‌తో మాట్లాడాలి" },
  },
  hi: {
    hello:
      "नमस्ते! 👋 मैं Visionary AI Automations का assistant हूँ। मैं WhatsApp AI, voice agents, websites, CRM, automation और video ads के बारे में बता सकता हूँ, दाम बता सकता हूँ या demo दिखा सकता हूँ। आपको किसमें मदद चाहिए?",
    helloAgain: "फिर से नमस्ते! किस service में मदद चाहिए?",
    again: "जैसा मैंने बताया,",
    noProblem: "ठीक है। और कुछ मदद चाहिए?",
    bye: "Visionary AI Automations से बात करने के लिए धन्यवाद! आपका दिन शुभ हो। 👋",
    unknown2:
      "आसान तरीके से पूछिए — जैसे “WhatsApp AI का दाम”, “voice demo दिखाओ” या “फ्री ट्रायल”। क्या चाहिए?",
    quick: ["WhatsApp AI", "Voice agent", "वेबसाइट", "दाम", "फ्री ट्रायल"],
    which: "पहले किससे शुरू करें?",
    pricesOf: (n: string) => `${n} के दाम:`,
    depends: (n: string) =>
      `${n} का दाम आपकी requirement पर निर्भर है, इसलिए हमारी टीम सही quotation देती है।`,
    startPrices: "दाम service के हिसाब से है। शुरुआती दाम:",
    askService: "आपको कौन-सी service चाहिए?",
    demo: (n: string) => `यह रहा ${n} का demo — आप इसे अभी अपने browser में try कर सकते हैं:`,
    demoAll: "हमारे सारे demos यहाँ मुफ़्त में try कीजिए:",
    trial:
      "आप 3 दिन का फ्री ट्रायल शुरू कर सकते हैं: हम आपके बिज़नेस की details के साथ एक sample assistant सेट करते हैं, कोई payment नहीं।",
    quote: `हमारी टीम आपके लिए quotation तैयार करेगी। अपनी requirement यहाँ बताइए, या WhatsApp पर ${WHATSAPP} पर मैसेज कीजिए।`,
    human: `ज़रूर — हमारी टीम सीधे मदद करेगी। WhatsApp पर ${WHATSAPP} पर मैसेज कीजिए। (यह demo कुछ नहीं भेजता।)`,
    thanks: "आपका स्वागत है! 😊 और कुछ मदद चाहिए?",
    gotIt: "ठीक है, धन्यवाद।",
    monthly: "+ मासिक plan — सही राशि आपके quotation में",
    askDemo: "क्या आप live demo देखना चाहेंगे?",
    policy:
      "यह आपकी requirement पर निर्भर है — timeline, guarantee और support की बातें हमारी टीम आपके quotation में confirm करती है, मैं अंदाज़ा नहीं लगाऊँगा। क्या WhatsApp link भेज दूँ?",
    later:
      "ठीक है, आराम से सोचिए। 🙂 Demos try करें, या जब तैयार हों तब WhatsApp पर message करें। और कुछ मदद चाहिए?",
    done: (n: string) =>
      `धन्यवाद — सही ${n} setup सुझाने के लिए इतना काफ़ी है। अगला step: live demo देखिए, या 3 दिन का फ्री ट्रायल शुरू कीजिए।`,
    unknown:
      "माफ़ कीजिए, पूरी तरह समझ नहीं आया। क्या आप WhatsApp AI, voice agent, वेबसाइट, CRM, automation या video ads के बारे में पूछ रहे हैं?",
    escalate: `इसका सही जवाब हमारी टीम देगी। WhatsApp पर ${WHATSAPP} पर मैसेज कर सकते हैं। Link दूँ?`,
    q: { demo: "Demo दिखाओ", trial: "फ्री ट्रायल", price: "दाम", human: "टीम से बात" },
  },
};
const vt = (lang: Lang) => V[lang] ?? V.en;
export const vaiTexts = vt;

export const vaiGreeting = (lang: Lang = "en"): EngineReply => ({
  intent: "greeting",
  text: vt(lang).hello,
  quick: vt(lang).quick,
});

const url = (path: string) => `https://${SITE}${path}`;

function nextQuestion(ctx: VaiCtx, s: VaiService, lang: Lang): string | null {
  const i = ctx.next[s.id] ?? 0;
  const q = s.questions[lang][i];
  if (!q) return null;
  ctx.next[s.id] = i + 1;
  ctx.awaitQ = { svc: s.id, i };
  return q;
}

/** One turn of the Visionary AI sales assistant. Returns a NEW context (input ctx is not mutated). */
export function vaiAnswer(
  input: string,
  prev: VaiCtx,
  lang: Lang = "en",
  yn: "yes" | "no" | null = null, // short yes / no (detected by the session)
): { reply: EngineReply; ctx: VaiCtx } {
  const ctx: VaiCtx = structuredClone(prev);
  const offered = ctx.offer;
  ctx.offer = null;
  const t = vt(lang);
  const c = canonical(input);
  const found = detectServices(input);
  const general = new Set(
    GENERAL.filter((g) => g.words.some((w) => hasWord(c, w))).map((g) => g.id),
  );
  // While a discovery question is open, a reply like "from Instagram" or "100 calls a day" is an ANSWER,
  // not a new service request — unless the customer clearly asks for something ("I also need a website").
  const pending = ctx.awaitQ;
  const asks = SWITCH.some((w) => hasWord(c, w)) || NATIVE_SWITCH.some((w) => c.includes(w));
  if (pending && !general.size && !asks) found.length = 0;
  if (found.length === 1) ctx.service = found[0].id;
  const svc = found[0] ?? getVaiService(ctx.service);
  const out = (
    text: string,
    extra: Partial<EngineReply> = {},
  ): { reply: EngineReply; ctx: VaiCtx } => ({
    reply: { intent: "service", text, ...extra },
    ctx,
  });
  if (found.length || general.size || yn) ctx.unknowns = 0;

  // 0. Short "yes" / "no" to what we just offered (a yes/no to an open discovery question is an answer).
  if (yn && !pending && !found.length) {
    if (yn === "no") {
      ctx.offer = "more";
      return out(t.noProblem, { intent: "thanks", quick: t.quick.slice(0, 3) });
    }
    if (offered === "link") return out(t.human, { intent: "human", link: WA_LINK });
    // After a demo was shown, the next "yes" moves forward to the free trial (no repeated demo).
    if (offered === "trial")
      return out(t.trial, { link: url("/trial"), quick: [t.q.demo, t.q.human] });
    ctx.offer = svc ? "trial" : null;
    if (offered === "demo")
      return svc
        ? out(t.demo(svc.name[lang]), { link: url(svc.demo), quick: [t.q.price, t.q.trial] })
        : out(t.demoAll, { link: url("/demo"), quick: t.quick.slice(0, 3) });
    if (svc && offered !== "more")
      return out(t.demo(svc.name[lang]), { link: url(svc.demo), quick: [t.q.price, t.q.trial] });
    return out(t.askService, { quick: t.quick });
  }

  // 0b. Timeline / guarantee / refund: never invent terms — the team confirms them in the quotation.
  if (general.has("policy")) {
    ctx.awaitQ = null;
    ctx.offer = "link";
    return out(t.policy, { quick: [t.q.human, t.q.demo] });
  }
  // 1. Human support: never force more questions.
  if (general.has("human")) {
    ctx.awaitQ = null;
    return out(t.human, { intent: "human", link: WA_LINK });
  }
  // 2. Several services at once → list them, ask which first.
  if (found.length > 1) {
    ctx.awaitQ = null;
    ctx.service = null;
    return out(`${found.map((s) => `• ${s.name[lang]}`).join("\n")}\n${t.which}`, {
      quick: found.map((s) => s.name[lang]),
    });
  }
  // 3. Pricing — direct answer from published prices only.
  if (general.has("price") || general.has("quote")) {
    if (general.has("quote") && !general.has("price")) {
      ctx.awaitQ = null;
      return out(t.quote, { intent: "human", link: WA_LINK });
    }
    if (!svc) {
      ctx.awaitQ = null;
      return out(`${t.startPrices}\n${startingPrices().join("\n")}\n${t.askService}`, {
        intent: "price",
        quick: t.quick.slice(0, 3),
      });
    }
    const lines = priceLines(svc);
    const raw = lines ? priceNote(svc) : undefined;
    const note = !raw ? undefined : lang === "en" ? raw : t.monthly;
    const q = nextQuestion(ctx, svc, lang);
    const body = lines
      ? `${t.pricesOf(svc.name[lang])}\n${lines.join("\n")}${note ? `\n(${note})` : ""}`
      : t.depends(svc.name[lang]);
    if (!q) {
      ctx.offer = "demo";
      ctx.awaitQ = null; // a "yes" now means the demo, not an answer to an older question
    }
    return out(q ? `${body}\n${q}` : `${body}\n${t.askDemo}`, {
      intent: "price",
      link: svc.page ? url(svc.page) : undefined,
      quick: [t.q.demo, t.q.trial],
    });
  }
  // 4. Demo / trial actions — immediate.
  if (general.has("demo")) {
    ctx.awaitQ = null;
    if (svc) ctx.offer = "trial";
    return svc
      ? out(t.demo(svc.name[lang]), { link: url(svc.demo), quick: [t.q.price, t.q.trial] })
      : out(t.demoAll, { link: url("/demo"), quick: t.quick.slice(0, 3) });
  }
  if (general.has("trial")) {
    ctx.awaitQ = null;
    return out(t.trial, { link: url("/trial"), quick: [t.q.demo, t.q.human] });
  }
  // 5. A service named → explain once, then one discovery question at a time.
  if (found.length === 1) {
    const s = found[0];
    const first = !ctx.pitched.includes(s.id);
    if (first) ctx.pitched.push(s.id);
    const q = nextQuestion(ctx, s, lang);
    const body = first ? s.pitch[lang] : "";
    const text = [body, q].filter(Boolean).join(" ");
    return out(text || t.done(s.name[lang]), {
      link: q ? undefined : url(s.demo),
      quick: [t.q.price, t.q.demo],
    });
  }
  // 6. Answer to our last discovery question → remember it, ask the next one.
  if (pending && !general.has("greeting") && !general.has("thanks")) {
    const s = getVaiService(pending.svc)!;
    (ctx.answers[s.id] ??= []).push(input.trim().slice(0, 120));
    ctx.awaitQ = null;
    const q = nextQuestion(ctx, s, lang);
    if (q) return out(`${t.gotIt} ${q}`);
    ctx.offer = "demo";
    return out(t.done(s.name[lang]), {
      link: url(s.demo),
      quick: [t.q.demo, t.q.trial, t.q.price],
    });
  }
  if (general.has("thanks")) {
    ctx.offer = "more";
    return out(t.thanks, { intent: "thanks", quick: t.quick.slice(0, 3) });
  }
  if (general.has("greeting")) {
    const again = ctx.greeted;
    ctx.greeted = true;
    return again
      ? out(t.helloAgain, { intent: "greeting", quick: t.quick })
      : { reply: vaiGreeting(lang), ctx };
  }
  // 7. Not understood → one clarification, then offer the team.
  // Varied: clarify with the service list → simple examples → offer the team → repeat.
  ctx.unknowns++;
  const step = (ctx.unknowns - 1) % 3;
  if (step === 1) return out(t.unknown2, { intent: "unknown", quick: t.quick.slice(0, 3) });
  if (step === 2) {
    ctx.offer = "link";
    return out(t.escalate, { intent: "unknown", quick: [t.q.human] });
  }
  return out(t.unknown, { intent: "unknown", quick: t.quick.slice(0, 3) });
}

/** Normalised text helper re-exported for tests. */
export const _norm = normalise;
