// Campaign attribution: reads ?source= / utm_* once, keeps first-touch in sessionStorage (non-sensitive),
// and builds share links. No personal data, no server writes.
import { SITE_URL } from "./flags";

const KEY = "vaa_attr";
const PARAMS = ["source", "utm_source", "utm_medium", "utm_campaign", "utm_content"] as const;
export type Attribution = Partial<Record<(typeof PARAMS)[number], string>>;

const clean = (v: string | null) => (v ? v.replace(/[^\w.-]/g, "").slice(0, 40) : "");

export function captureAttribution(): Attribution {
  if (typeof window === "undefined") return {};
  let saved: Attribution = {};
  try {
    saved = JSON.parse(sessionStorage.getItem(KEY) || "{}");
  } catch {
    /* ignore */
  }
  const q = new URLSearchParams(window.location.search);
  const now: Attribution = {};
  for (const p of PARAMS) {
    const v = clean(q.get(p));
    if (v) now[p] = v;
  }
  if (now.utm_source && !now.source) now.source = now.utm_source;
  const merged = Object.keys(saved).length ? saved : now; // first touch wins
  if (Object.keys(merged).length) {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(merged));
    } catch {
      /* ignore */
    }
  }
  return merged;
}

export function trackDemo(event: string, params: Record<string, string> = {}) {
  if (typeof window === "undefined") return;
  const w = window as Window & {
    gtag?: (...a: unknown[]) => void;
    fbq?: (...a: unknown[]) => void;
  };
  const attr = captureAttribution();
  try {
    w.gtag?.("event", event, { ...params, source: attr.source || "direct" });
  } catch {
    /* no-op */
  }
}

/** Public, shareable URL for a path with campaign tags (never contains personal data). */
export function shareUrl(path: string, source: string, extra: Record<string, string> = {}) {
  const u = new URL(path, SITE_URL);
  u.searchParams.set("utm_source", source);
  u.searchParams.set("utm_medium", "share");
  for (const [k, v] of Object.entries(extra)) if (v) u.searchParams.set(k, v);
  return u.toString();
}
