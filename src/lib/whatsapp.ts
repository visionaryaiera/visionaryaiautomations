// Centralized WhatsApp helpers for Visionary AI Automations.
// Single source of truth for the primary number, per-service pre-filled
// messages, URL builder, and analytics tracking (GA4 + Meta Pixel).

export const WHATSAPP_NUMBER = "919491071248";
export const WHATSAPP_DISPLAY = "+91 94910 71248";
export const WHATSAPP_BASE = `https://wa.me/${WHATSAPP_NUMBER}`;

export type ServiceKey =
  | "ai-automation"
  | "whatsapp-chatbot"
  | "voice-agent"
  | "website"
  | "video-ads"
  | "general";

export const SERVICE_MESSAGES: Record<ServiceKey, string> = {
  "ai-automation": `Hello Visionary AI Automations,

I am interested in AI Automation for my business.

Business Name:
Industry:
Current Process:
Automation Goals:
Requirements:`,
  "whatsapp-chatbot": `Hello Visionary AI Automations,

I need a WhatsApp AI Chatbot.

Business Name:
Industry:
Business Type:
Expected Features:
Requirements:`,
  "voice-agent": `Hello Visionary AI Automations,

I need an AI Voice Agent.

Business Name:
Industry:
Inbound / Outbound:
Expected Features:
Requirements:`,
  website: `Hello Visionary AI Automations,

I need a Professional AI Business Website.

Business Name:
Industry:
Website Type:
Pages Required:
Special Features:
Requirements:`,
  "video-ads": `Hello Visionary AI Automations,

I need AI Video Ads for my business.

Business Name:
Industry:
Product / Service:
Target Audience:
Video Type:
Duration:
Requirements:`,
  general: `Hello Visionary AI Automations,

I would like to book a free consultation.

Business Name:
Industry:
What you need:
Requirements:`,
};

// Line-by-line Telugu / Hindi versions of the prefilled messages (product names stay in English).
export const PREFILL_LINES: Record<"te" | "hi", Record<string, string>> = {
  te: {
    "Hello Visionary AI Automations,": "నమస్తే Visionary AI Automations,",
    "I am interested in AI Automation for my business.": "నా business కి AI Automation పై ఆసక్తి ఉంది.",
    "I need a WhatsApp AI Chatbot.": "నాకు WhatsApp AI Chatbot కావాలి.",
    "I need an AI Voice Agent.": "నాకు AI Voice Agent కావాలి.",
    "I need a Professional AI Business Website.": "నాకు Professional AI Business Website కావాలి.",
    "I need AI Video Ads for my business.": "నా business కి AI Video Ads కావాలి.",
    "I would like to book a free consultation.": "Free consultation book చేయాలనుకుంటున్నాను.",
    "Business Name:": "Business పేరు:",
    "Current Process:": "ప్రస్తుత process:",
    "Automation Goals:": "Automation లక్ష్యాలు:",
    "Requirements:": "అవసరాలు:",
    "Business Type:": "Business రకం:",
    "Expected Features:": "కావాల్సిన features:",
    "Website Type:": "Website రకం:",
    "Pages Required:": "కావాల్సిన pages:",
    "Special Features:": "ప్రత్యేక features:",
    "Video Type:": "Video రకం:",
    "Duration:": "నిడివి:",
    "What you need:": "నాకు ఏం కావాలి:",
  },
  hi: {
    "Hello Visionary AI Automations,": "नमस्ते Visionary AI Automations,",
    "I am interested in AI Automation for my business.": "मुझे अपने business के लिए AI Automation में रुचि है।",
    "I need a WhatsApp AI Chatbot.": "मुझे WhatsApp AI Chatbot चाहिए।",
    "I need an AI Voice Agent.": "मुझे AI Voice Agent चाहिए।",
    "I need a Professional AI Business Website.": "मुझे Professional AI Business Website चाहिए।",
    "I need AI Video Ads for my business.": "मुझे अपने business के लिए AI Video Ads चाहिए।",
    "I would like to book a free consultation.": "मुझे free consultation book करनी है।",
    "Business Name:": "Business का नाम:",
    "Current Process:": "अभी का process:",
    "Automation Goals:": "Automation के लक्ष्य:",
    "Requirements:": "ज़रूरतें:",
    "Business Type:": "Business का प्रकार:",
    "Expected Features:": "ज़रूरी features:",
    "Website Type:": "Website का प्रकार:",
    "Pages Required:": "ज़रूरी pages:",
    "Special Features:": "खास features:",
    "Video Type:": "Video का प्रकार:",
    "Duration:": "अवधि:",
    "What you need:": "मुझे क्या चाहिए:",
  },
};

/** Prefilled WhatsApp text in the visitor's language (en / te / hi); unknown lines stay English. */
export function whatsAppMessage(key: ServiceKey = "general", lang: string = "en"): string {
  const text = SERVICE_MESSAGES[key] ?? SERVICE_MESSAGES.general;
  const map = lang === "te" || lang === "hi" ? PREFILL_LINES[lang] : null;
  return map ? text.split("\n").map((l) => map[l] ?? l).join("\n") : text;
}

export function buildWhatsAppUrl(key: ServiceKey = "general", lang: string = "en"): string {
  return `${WHATSAPP_BASE}?text=${encodeURIComponent(whatsAppMessage(key, lang))}`;
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    vaiTrack?: (name: string, props?: Record<string, unknown>) => void;
    /** track.js: where this visitor came from (null without cookie consent). */
    vaiSource?: () => string | null;
    /** track.js: adds that source to a WhatsApp link's message (link clicks get it by themselves). */
    vaiWaUrl?: (url: string) => string;
  }
}

export function trackWhatsAppClick(source: string, service: ServiceKey = "general") {
  if (typeof window === "undefined") return;
  try {
    window.gtag?.("event", "whatsapp_click", {
      event_category: "engagement",
      event_label: source,
      service,
      source,
    });
  } catch {
    /* no-op */
  }
  try {
    window.fbq?.("trackCustom", "WhatsAppClick", { source, service });
    // The standard "Contact" event for a tapped WhatsApp link is sent once by track.js (browser + server, same id).
    // The lead form opens WhatsApp without a link, so it is reported here.
    if (source === "lead-form") window.vaiTrack?.("WhatsAppClick", { label: source });
  } catch {
    /* no-op */
  }
}
