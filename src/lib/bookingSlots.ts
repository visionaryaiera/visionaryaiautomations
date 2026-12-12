// Free call times from the CRM ("2026-12-14 10:30", always IST) grouped and shown in the visitor's language.
import type { Lang } from "@/i18n";

const LOCALE: Record<Lang, string> = { en: "en-IN", te: "te-IN", hi: "hi-IN" };
const TZ = "Asia/Kolkata";
export const slotDate = (id: string) => new Date(`${id.replace(" ", "T")}:00+05:30`);
const fmt = (d: Date, lang: Lang, o: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(LOCALE[lang], { timeZone: TZ, ...o }).format(d);

export type SlotDay = { day: string; slots: string[] };
export function slotDays(ids: string[]): SlotDay[] {
  const by = new Map<string, string[]>();
  for (const id of ids) {
    if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(id)) continue;
    const day = id.slice(0, 10);
    by.set(day, [...(by.get(day) || []), id]);
  }
  return [...by].map(([day, slots]) => ({ day, slots }));
}
export const dayLabel = (day: string, lang: Lang) =>
  fmt(slotDate(`${day} 12:00`), lang, { weekday: "short", day: "numeric", month: "short" });
export const timeLabel = (id: string, lang: Lang) =>
  fmt(slotDate(id), lang, { hour: "numeric", minute: "2-digit", hour12: true });
export const fullLabel = (id: string, lang: Lang) =>
  `${fmt(slotDate(id), lang, { weekday: "long", day: "numeric", month: "long" })}, ${timeLabel(id, lang)}`;
