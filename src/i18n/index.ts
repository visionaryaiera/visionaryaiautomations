// Site-wide i18n (static dictionaries, no AI calls, ₹0). English text is the key; a missing
// translation falls back to English. Language choice order: 1) explicit choice (saved),
// 2) supported browser language, 3) English. No IP / country lookup.
import { createContext, useCallback, useContext, useSyncExternalStore } from "react";
import { te } from "./te.ts";
import { hi } from "./hi.ts";

export type Lang = "en" | "te" | "hi";
export const LANGS: { code: Lang; label: string }[] = [
  { code: "en", label: "English" },
  { code: "te", label: "తెలుగు" },
  { code: "hi", label: "हिन्दी" },
];
export const DICTS: Record<Lang, Record<string, string>> = { en: {}, te, hi };
const KEY = "vai_lang";
const isLang = (x: unknown): x is Lang => LANGS.some((l) => l.code === x);

/** Pure: saved choice > first supported browser language > English. */
export function detectLang(
  saved: string | null | undefined,
  browser: readonly string[] = [],
): Lang {
  if (isLang(saved)) return saved;
  for (const b of browser) {
    const base = String(b).toLowerCase().split("-")[0];
    if (isLang(base)) return base;
  }
  return "en";
}

let current: Lang = "en";
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
/** Language fixed by the URL (/te, /hi). Undefined on pages without locale URLs. */
export const urlLang = (path: string): Lang | null =>
  /^\/te(\/|$)/.test(path) ? "te" : /^\/hi(\/|$)/.test(path) ? "hi" : null;
/** Keeps <html lang> right: the URL language wins on /te and /hi pages. */
export function syncHtmlLang(path?: string) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = urlLang(path ?? location.pathname) ?? current;
}
const apply = (l: Lang) => {
  current = l;
  syncHtmlLang();
  emit();
};

/** Explicit user choice: saved for next visits. */
export function setLang(l: Lang) {
  try {
    localStorage.setItem(KEY, l);
  } catch {
    /* private mode: still switch for this visit */
  }
  apply(l);
}

/** Call once on the client after hydration. */
export function initLang() {
  if (typeof window === "undefined") return;
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {
    /* ignore */
  }
  const l = detectLang(saved, navigator.languages || [navigator.language]);
  if (l !== current) apply(l);
}

export const translate = (lang: Lang, s: string) => (lang === "en" ? s : (DICTS[lang][s] ?? s));
/** Marks a string for translation where it is defined (data arrays); translate it with t() when rendering. */
export const m = (s: string) => s;

/** Set by /te and /hi routes so the page renders (also on the server) in that language. */
export const LangContext = createContext<Lang | null>(null);

/** Saved explicit choice only (never browser-guessed), for redirecting / to /te or /hi. */
export function savedLang(): Lang | null {
  try {
    const s = localStorage.getItem(KEY);
    return isLang(s) ? s : null;
  } catch {
    return null;
  }
}

export function useLang(): Lang {
  const fixed = useContext(LangContext);
  const store = useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => current,
    () => "en" as Lang,
  );
  return fixed ?? store;
}

export function useT() {
  const lang = useLang();
  return useCallback((s: string) => translate(lang, s), [lang]);
}
