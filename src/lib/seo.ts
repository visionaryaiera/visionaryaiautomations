// Multilingual SEO helpers: locale URLs, hreflang alternates and per-language meta for translated pages.
// English keeps its existing URLs; Telugu and Hindi live under /te and /hi.
import type { Lang } from "@/i18n";

export const SITE = "https://www.visionaryaiautomations.com";

/** English path of every page that has Telugu + Hindi versions. */
const EN_PATHS = {
  home: "/",
  trial: "/trial",
  "ai-automation": "/services/ai-automation",
  "whatsapp-chatbot": "/services/whatsapp-chatbot",
  "voice-agent": "/services/voice-agent",
  "ai-business-website": "/services/ai-business-website",
  "ai-video-ads": "/services/ai-video-ads",
  clinics: "/ai-chatbot-for-clinics-hyderabad",
  realestate: "/ai-chatbot-for-real-estate-hyderabad",
} as const;
export type LocalePage = keyof typeof EN_PATHS;

export const LOCALE_PATHS = Object.fromEntries(
  Object.entries(EN_PATHS).map(([page, en]) => [
    page,
    { en, te: en === "/" ? "/te" : `/te${en}`, hi: en === "/" ? "/hi" : `/hi${en}` },
  ]),
) as Record<LocalePage, Record<Lang, string>>;
const HREFLANG: Record<Lang, string> = { en: "en-IN", te: "te-IN", hi: "hi-IN" };

/** Which translated page + language a pathname is, or null for pages without locale URLs. */
export function pageOf(pathname: string): { page: LocalePage; lang: Lang } | null {
  const p = pathname.replace(/\/+$/, "") || "/";
  for (const [page, paths] of Object.entries(LOCALE_PATHS) as [LocalePage, Record<Lang, string>][])
    for (const [lang, path] of Object.entries(paths) as [Lang, string][])
      if (path === p) return { page, lang };
  return null;
}

/** The same page in another language, for in-site links (pages without locale URLs stay as they are). */
export function localePath(path: string, lang: Lang): string {
  const [base, hash] = path.split("#");
  const here = pageOf(base || "/");
  const to = here ? LOCALE_PATHS[here.page][lang] : base;
  return hash !== undefined ? `${to}#${hash}` : to;
}

/** Language of a URL (/te… → te, /hi… → hi, else en). */
export const langOfPath = (pathname: string): Lang =>
  /^\/te(\/|$)/.test(pathname) ? "te" : /^\/hi(\/|$)/.test(pathname) ? "hi" : "en";

/** canonical + hreflang alternates (+ x-default = English) for a translated page. */
export function localeLinks(page: LocalePage, lang: Lang) {
  const paths = LOCALE_PATHS[page];
  return [
    { rel: "canonical", href: SITE + paths[lang] },
    ...(Object.keys(paths) as Lang[]).map((l) => ({
      rel: "alternate",
      hrefLang: HREFLANG[l],
      href: SITE + paths[l],
    })),
    { rel: "alternate", hrefLang: "x-default", href: SITE + paths.en },
  ];
}

type Meta = { title: string; description: string };
const META: Partial<Record<LocalePage, Record<"te" | "hi", Meta>>> = {
  home: {
    te: {
      title: "Visionary AI Automations — హైదరాబాద్ AI చాట్‌బాట్ & WhatsApp ఆటోమేషన్ ఏజెన్సీ",
      description:
        "తెలంగాణ & ఆంధ్రప్రదేశ్ బిజినెస్‌ల కోసం WhatsApp & వెబ్‌సైట్ AI చాట్‌బాట్‌లు, AI వాయిస్ ఏజెంట్లు, బుకింగ్ ఆటోమేషన్, CRM, వెబ్‌సైట్‌లు. 3 రోజుల ఉచిత ట్రయల్.",
    },
    hi: {
      title: "Visionary AI Automations — हैदराबाद की AI चैटबॉट और WhatsApp ऑटोमेशन एजेंसी",
      description:
        "बिज़नेस के लिए WhatsApp और वेबसाइट AI चैटबॉट, AI वॉइस एजेंट, बुकिंग ऑटोमेशन, CRM और वेबसाइट। 3 दिन का फ्री ट्रायल।",
    },
  },
  trial: {
    te: {
      title: "3 రోజుల ఉచిత AI ట్రయల్ మొదలుపెట్టండి — Visionary AI Automations",
      description:
        "మీ బిజినెస్‌పై ట్రైన్ చేసిన WhatsApp AI అసిస్టెంట్‌ను 3 రోజులు ఉచితంగా ట్రై చేయండి. తెలుగు, ఇంగ్లీష్ & హిందీలో జవాబిస్తుంది, అపాయింట్‌మెంట్‌లు బుక్ చేస్తుంది, 24/7.",
    },
    hi: {
      title: "3 दिन का फ्री AI ट्रायल शुरू करें — Visionary AI Automations",
      description:
        "आपके बिज़नेस पर ट्रेन किया हुआ WhatsApp AI असिस्टेंट 3 दिन फ्री में आज़माएँ। तेलुगु, अंग्रेज़ी और हिंदी में जवाब, अपॉइंटमेंट बुकिंग, 24/7।",
    },
  },
};

/** head() for a Telugu/Hindi page: translated title/description/OG + canonical + hreflang.
 *  Service and industry pages pass their translated title/description as `meta`. */
export function localeHead(page: LocalePage, lang: "te" | "hi", meta?: Meta) {
  const { title, description } = meta ?? META[page]![lang];
  const url = SITE + LOCALE_PATHS[page][lang];
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: lang === "te" ? "te_IN" : "hi_IN" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: localeLinks(page, lang),
  };
}
