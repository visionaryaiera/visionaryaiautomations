// Multilingual SEO helpers: locale URLs, hreflang alternates and per-language meta for translated pages.
// English keeps its existing URLs; Telugu and Hindi live under /te and /hi.
import type { Lang } from "@/i18n";
import { translate } from "../i18n/index.ts";
import { PRICES, price } from "./pricing.ts";

export const SITE = "https://www.visionaryaiautomations.com";

/** English path of every page that has Telugu + Hindi versions. */
const EN_PATHS = {
  home: "/",
  trial: "/trial",
  book: "/book",
  pricing: "/pricing",
  terms: "/terms",
  "ai-automation": "/services/ai-automation",
  "whatsapp-chatbot": "/services/whatsapp-chatbot",
  "voice-agent": "/services/voice-agent",
  "ai-business-website": "/services/ai-business-website",
  "ai-video-ads": "/services/ai-video-ads",
  clinics: "/ai-chatbot-for-clinics-hyderabad",
  realestate: "/ai-chatbot-for-real-estate-hyderabad",
  restaurants: "/ai-chatbot-for-restaurants-hyderabad",
  coaching: "/ai-chatbot-for-coaching-institutes-hyderabad",
  salons: "/ai-chatbot-for-salons-hyderabad",
  agency: "/ai-automation-agency-hyderabad",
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
  terms: {
    te: { title: "సేవా నిబంధనలు — Visionary AI Automations", description: "Visionary AI Automations వెబ్‌సైట్, సేవల నిబంధనలు: చెల్లింపులు, క్యాన్సిలేషన్, రీఫండ్ పాలసీ." },
    hi: { title: "सेवा की शर्तें — Visionary AI Automations", description: "Visionary AI Automations वेबसाइट और सेवाओं की शर्तें: भुगतान, कैंसलेशन और रिफंड नीति." },
  },
  pricing: {
    te: {
      title: "ధరలు & కోట్ బిల్డర్ — Visionary AI Automations",
      description: "WhatsApp AI ఏజెంట్లు, వాయిస్ AI, AI వెబ్‌సైట్లు, AI వీడియో యాడ్స్ ధరలు స్పష్టంగా. వెంటనే అంచనా చూసి, WhatsApp లో ఫార్మల్ కొటేషన్ పొందండి.",
    },
    hi: {
      title: "कीमतें और कोट बिल्डर — Visionary AI Automations",
      description: "WhatsApp AI एजेंट, वॉइस AI, AI वेबसाइट और AI वीडियो विज्ञापनों की साफ़ कीमतें। तुरंत अनुमान देखें और WhatsApp पर फॉर्मल कोटेशन पाएँ।",
    },
  },
  home: {
    te: {
      title: "హైదరాబాద్ AI చాట్‌బాట్ & WhatsApp ఏజెన్సీ | Visionary AI",
      description:
        "తెలంగాణ & ఆంధ్రప్రదేశ్ బిజినెస్‌ల కోసం WhatsApp & వెబ్‌సైట్ AI చాట్‌బాట్‌లు, AI వాయిస్ ఏజెంట్లు, బుకింగ్ ఆటోమేషన్, CRM, వెబ్‌సైట్‌లు. 3 రోజుల ఉచిత ట్రయల్.",
    },
    hi: {
      title: "हैदराबाद AI चैटबॉट और WhatsApp एजेंसी | Visionary AI",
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
  book: {
    te: {
      title: "ఉచిత 10 నిమిషాల కాల్ బుక్ చేయండి — Visionary AI Automations",
      description:
        "మీకు వీలైన సమయం ఎంచుకోండి. మా ఎక్స్‌పర్ట్ మీకు కాల్ చేసి, మీ బిజినెస్‌లో AI ఏ పనులు చేయగలదో, ధర ఎంతో స్పష్టంగా చెబుతారు. పూర్తిగా ఉచితం.",
    },
    hi: {
      title: "फ्री 10 मिनट की कॉल बुक करें — Visionary AI Automations",
      description:
        "अपनी सुविधा का समय चुनें। हमारे एक्सपर्ट आपको कॉल करके बताएँगे कि AI आपके बिज़नेस में कौन से काम कर सकता है और कीमत क्या होगी। बिल्कुल फ्री।",
    },
  },
};

/** head() for a Telugu/Hindi page: translated title/description/OG + canonical + hreflang.
 *  Service and industry pages pass their translated title/description as `meta`. */
type SchemaData = { name: string; description: string; faq: { q: string; a: string }[] };
/** JSON-LD for a service / industry page: Service + FAQPage + BreadcrumbList, in the page's language (same text as shown). */
export function pageSchema(page: LocalePage, lang: Lang, d: SchemaData) {
  // same as the page: {starter} etc. become the published price after translation
  const tr = (s: string) => (lang === "en" ? s : translate(lang, s)).replace(/\{(\w+)\}/g, (_, id: string) => price(id));
  const url = SITE + LOCALE_PATHS[page][lang];
  const name = tr(d.name).replace(/\s*[|—]\s*Visionary AI.*$/, "");
  return [
    {
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "Service", "@id": `${url}#service`, name, description: tr(d.description), url, inLanguage: HREFLANG[lang],
            serviceType: name, provider: { "@id": `${SITE}/#business` }, areaServed: { "@type": "Country", name: "India" } },
          { "@type": "FAQPage", "@id": `${url}#faq`, mainEntity: d.faq.map((f) => ({ "@type": "Question", name: tr(f.q), acceptedAnswer: { "@type": "Answer", text: tr(f.a) } })) },
          { "@type": "BreadcrumbList", itemListElement: [
            { "@type": "ListItem", position: 1, name: "Visionary AI Automations", item: SITE + LOCALE_PATHS.home[lang] },
            { "@type": "ListItem", position: 2, name, item: url } ] },
        ],
      }),
    },
  ];
}

/** JSON-LD for the pricing page: owner-approved list prices (GST extra), so search engines can show them. */
export function pricingSchema(lang: Lang) {
  const url = SITE + LOCALE_PATHS.pricing[lang];
  const offers = Object.values(PRICES)
    .filter((p) => p.amount !== null)
    .map((p) => {
      const amt = p.amount as number;
      const spec: Record<string, unknown> = { "@type": p.kind === "setup" ? "PriceSpecification" : "UnitPriceSpecification", priceCurrency: "INR", valueAddedTaxIncluded: false };
      if (p.type === "starting") spec.minPrice = amt; else spec.price = amt;
      if (p.kind === "monthly") spec.referenceQuantity = { "@type": "QuantitativeValue", value: 1, unitCode: "MON" };
      return { "@type": "Offer", name: p.label, priceCurrency: "INR", ...(p.type === "starting" ? {} : { price: amt }), priceSpecification: spec,
        url, seller: { "@id": `${SITE}/#business` } };
    });
  return [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@type": "OfferCatalog", "@id": `${url}#prices`, name: "Visionary AI Automations – pricing", url, inLanguage: HREFLANG[lang], itemListElement: offers }) }];
}

export function localeHead(page: LocalePage, lang: "te" | "hi", meta?: Meta, schema?: SchemaData) {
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
    ...(schema ? { scripts: pageSchema(page, lang, schema) } : {}),
  };
}
