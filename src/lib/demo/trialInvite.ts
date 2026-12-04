// Live demo → free trial: one contextual, dismissible invitation per session, plus a soft usage limit.
// Pure functions (no network, no paid calls) so the rules are easy to test.
import type { Lang } from "./lang";

export const DEMO_MSG_LIMIT = 40;
export const DEMO_WARN_AT = 35;
export const ENGAGED_AFTER = 4; // meaningful answers before a natural invitation

const CUSTOM =
  /\b(custom|customi[sz]e|customi[sz]ation|personali[sz]e|configure|my (own )?business|our business|my services|my data|train(ed)? on)\b|మా business|నా business|మా షాప్|మా క్లినిక్|హమారే|हमारे business|मेरे business|अपने business/i;
const BUY =
  /\b(buy|purchase|sign ?up|get started|start now|interested|want this|need this|how to start|go live)\b|కావాలి|తీసుకుంటాను|चाहिए|लेना है/i;
const QUIET = new Set(["unknown", "greeting", "thanks", "human"]);

export type InviteReason = "limit" | "price" | "custom" | "interest" | "engaged" | null;

/** Why (if at all) to show the trial invitation after this answer. Never more than once, never after dismissal. */
export function inviteReason(o: {
  sent: number;
  meaningful: number;
  intent: string;
  text: string;
  shown: boolean;
  dismissed: boolean;
}): InviteReason {
  if (o.shown || o.dismissed) return null;
  if (o.sent >= DEMO_WARN_AT) return "limit";
  if (o.intent === "price") return "price";
  if (CUSTOM.test(o.text)) return "custom";
  if (BUY.test(o.text)) return "interest";
  if (o.meaningful >= ENGAGED_AFTER) return "engaged";
  return null;
}

/** An answer that really demonstrated something (not a greeting, filler or fallback). */
export const isMeaningful = (intent: string) => !QUIET.has(intent);

export const INVITE_TEXT: Record<Lang, string> = {
  en: "You're currently experiencing our sample AI assistant. Our business-specific solutions can be configured around your company's services, customer requirements, brand communication style and workflows. You can explore this through our personalized 3-day free trial.",
  te: "మీరు ఇప్పుడు మా sample AI assistant ని చూస్తున్నారు. మీ company services, customers అవసరాలు, మీ brand మాట్లాడే శైలి, workflows కి తగ్గట్టు మా solution ని set చేయొచ్చు. మా personalised 3-day free trial లో ఇది మీ business తో చూడొచ్చు.",
  hi: "आप अभी हमारा sample AI assistant देख रहे हैं। हमारे solutions आपकी company की services, customers की ज़रूरतों, brand के बात करने के अंदाज़ और workflows के हिसाब से configure किए जा सकते हैं। हमारे personalised 3-day free trial में इसे अपने business के साथ आज़माइए।",
};
export const INVITE_CTA: Record<Lang, string> = {
  en: "Start my free 3-day trial",
  te: "నా free 3-day trial మొదలుపెట్టండి",
  hi: "मेरा free 3-day trial शुरू करें",
};
export const INVITE_DISMISS: Record<Lang, string> = {
  en: "Not now",
  te: "ఇప్పుడు వద్దు",
  hi: "अभी नहीं",
};

export function limitNote(lang: Lang, left: number): string {
  if (left <= 0)
    return {
      en: "Demo limit reached for this session. Start a free trial to keep going with your own business.",
      te: "ఈ session కి demo limit అయిపోయింది. మీ business తో కొనసాగించడానికి free trial మొదలుపెట్టండి.",
      hi: "इस session की demo limit पूरी हो गई। अपने business के साथ आगे बढ़ने के लिए free trial शुरू करें।",
    }[lang];
  return {
    en: `${left} demo messages left in this session.`,
    te: `ఈ session లో ఇంకా ${left} demo messages మిగిలి ఉన్నాయి.`,
    hi: `इस session में ${left} demo messages बाकी हैं।`,
  }[lang];
}

/** Trial link that keeps the business type the visitor explored (pre-fills the trial form). */
export const trialHref = (industry: string, siteLang: Lang = "en") =>
  `${siteLang === "en" ? "" : `/${siteLang}`}/trial?industry=${encodeURIComponent(industry)}&source=demo`;
