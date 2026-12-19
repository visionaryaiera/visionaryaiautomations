import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, CalendarCheck, CheckCircle2, Clock, PhoneCall } from "lucide-react";
import { m, useLang, useT } from "@/i18n";
import { LanguageSwitcher } from "@/components/site/LanguageSwitcher";
import { LocaleRedirect } from "@/components/site/LocaleRedirect";
import { LOCALE_PATHS, localeLinks } from "@/lib/seo";
import { captureAttribution } from "@/lib/demo/attribution";
import { dayLabel, fullLabel, slotDays, timeLabel } from "@/lib/bookingSlots";

const API = `${import.meta.env.VITE_API_BASE || "https://api.visionaryaiautomations.com"}/api/booking`;
const WHATSAPP = "https://wa.me/919491071248";

const TITLE = "Book a free 10-minute call — Visionary AI Automations";
const DESCRIPTION =
  "Pick a time that suits you. Our expert calls you and shows which work AI can do in your business, with a clear price. Free, no card needed.";

export const Route = createFileRoute("/book")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://www.visionaryaiautomations.com/book" },
      { property: "og:type", content: "website" },
    ],
    links: localeLinks("book", "en"),
  }),
  component: () => (
    <>
      <LocaleRedirect page="book" />
      <BookPage />
    </>
  ),
});

/** Error codes of the booking API. */
const ERRORS: Record<string, string> = {
  name: m("Please type your name."),
  phone: m("Please check your phone number."),
  consent: m("Please tick the box so we can call you."),
  slot: m("Please pick a day and time."),
  taken: m("Sorry, that time was just taken. Please pick another one."),
  exists: m("This number already has a call booked. To change it, message us on WhatsApp."),
  limit: m("Too many bookings right now. Please message us on WhatsApp."),
  off: m("Online booking is paused. Please message us on WhatsApp."),
};
const FALLBACK = m("Something went wrong. Please try again.");

type Done = { slot: string; calendar: string };
type TrackingWindow = Window & {
  fbq?: (...args: unknown[]) => void;
  gtag?: (...args: unknown[]) => void;
};

const inputCls =
  "mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-neutral-100 placeholder:text-zinc-500 focus:border-accent-cyan focus:outline-none";
const chip = (on: boolean) =>
  `rounded-xl border px-3 py-2.5 text-sm transition ${on ? "border-accent-cyan bg-accent-cyan/15 text-neutral-100" : "border-white/10 text-zinc-300 hover:border-white/30"}`;

export function BookPage() {
  const t = useT();
  const lang = useLang();
  const [slots, setSlots] = useState<string[] | null>(null); // null = loading
  const [failed, setFailed] = useState(false);
  const [day, setDay] = useState("");
  const [slot, setSlot] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<Done | null>(null);
  const source = useRef("");
  const doneRef = useRef<HTMLHeadingElement>(null);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const r = await fetch(API);
      const j = await r.json();
      if (!r.ok || !Array.isArray(j.slots)) throw new Error();
      setSlots(j.slots);
      setDay((d) =>
        j.slots.some((s: string) => s.startsWith(d) && d) ? d : j.slots[0]?.slice(0, 10) || "",
      );
    } catch {
      setSlots([]);
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    const a = captureAttribution();
    source.current = a.source || a.utm_source || "";
    load();
  }, [load]);
  useEffect(() => {
    if (done) doneRef.current?.focus();
  }, [done]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) || "").trim();
    const first = !slot
      ? "slot"
      : !get("name")
        ? "name"
        : !get("phone")
          ? "phone"
          : !fd.get("consent")
            ? "consent"
            : "";
    if (first) return setError(first);
    setBusy(true);
    setError("");
    try {
      const r = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slot,
          name: get("name"),
          phone: get("phone"),
          business: get("business"),
          need: get("need"),
          consent: true,
          website: get("website"),
          lang,
          source: source.current,
          via: window.vaiSource?.() ?? undefined,
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.slot) {
        setError(ERRORS[j.error] ? j.error : "server");
        if (j.error === "taken") {
          setSlot("");
          load();
        }
        return;
      }
      setDone(j);
      (window as TrackingWindow).fbq?.(
        "track",
        "Schedule",
        { content_name: "Free strategy call" },
        { eventID: j.event_id },
      );
      (window as TrackingWindow).gtag?.("event", "generate_lead", {
        method: "call_booking",
        source: source.current || "direct",
      });
    } catch {
      setError("server");
    } finally {
      setBusy(false);
    }
  }

  const days = slotDays(slots || []);
  const times = days.find((d) => d.day === day)?.slots || [];
  const whatsapp = (
    <a
      href={WHATSAPP}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium text-[#25D366] underline underline-offset-2"
    >
      {t("Chat on WhatsApp")}
    </a>
  );

  return (
    <main className="min-h-screen bg-canvas px-4 py-16 text-neutral-100 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <Link
          to={LOCALE_PATHS.home[lang]}
          className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-neutral-100"
        >
          <ArrowLeft className="size-4" /> {t("Back to home")}
        </Link>
        <LanguageSwitcher className="float-right" />
        <p className="mt-8 text-[10px] font-medium uppercase tracking-[0.25em] text-accent-cyan">
          {t("Free · No card needed")}
        </p>
        <h1 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
          {t("Book a free 10-minute call")}
        </h1>
        <p className="mt-4 text-zinc-400">
          {t(
            "Pick a time that suits you. Our expert calls you, understands your business and tells you what AI can do for you, with a clear price.",
          )}
        </p>
        <div className="mt-6 grid gap-3 text-sm text-zinc-300 sm:grid-cols-3">
          <p className="flex items-center gap-2">
            <Clock className="size-4 shrink-0 text-accent-cyan" /> {t("10 minutes")}
          </p>
          <p className="flex items-center gap-2">
            <PhoneCall className="size-4 shrink-0 text-accent-cyan" /> {t("We call you")}
          </p>
          <p className="flex items-center gap-2">
            <CalendarCheck className="size-4 shrink-0 text-accent-cyan" />{" "}
            {t("Telugu, English or Hindi")}
          </p>
        </div>

        {done ? (
          <div
            className="mt-10 rounded-3xl border border-[#25D366]/30 bg-[#25D366]/10 p-6 sm:p-8"
            role="status"
          >
            <CheckCircle2 className="size-10 text-[#25D366]" />
            <h2
              ref={doneRef}
              tabIndex={-1}
              className="mt-4 text-2xl font-semibold focus:outline-none"
            >
              {t("Your call is booked")}
            </h2>
            <p className="mt-2 text-lg text-neutral-100">{fullLabel(done.slot, lang)} (IST)</p>
            <p className="mt-2 text-zinc-300">
              {t("Our expert will call you at this time. Please keep your phone with you.")}
            </p>
            <a
              href={done.calendar}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-semibold text-canvas hover:bg-[#20BF5B]"
            >
              <CalendarCheck className="size-4" /> {t("Add to my calendar")}
            </a>
            <p className="mt-4 text-sm text-zinc-300">
              {t("Need to change or cancel the call?")} {whatsapp}
            </p>
          </div>
        ) : (
          <form
            onSubmit={submit}
            noValidate
            className="mt-10 space-y-6 rounded-3xl border border-white/5 bg-surface p-6 sm:p-8"
          >
            {slots === null ? (
              <p className="text-sm text-zinc-400" role="status">
                {t("Loading free times…")}
              </p>
            ) : days.length === 0 ? (
              <div className="text-sm text-zinc-300" role="status">
                <p>
                  {failed ? t("We could not load the free times.") : t("No free times right now.")}{" "}
                  {whatsapp}
                </p>
                <button type="button" onClick={load} className={`mt-4 ${chip(false)}`}>
                  {t("Try again")}
                </button>
              </div>
            ) : (
              <>
                <fieldset>
                  <legend className="text-sm text-zinc-300">{t("1. Pick a day")}</legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {days.map((d) => (
                      <button
                        key={d.day}
                        type="button"
                        aria-pressed={d.day === day}
                        onClick={() => {
                          setDay(d.day);
                          setSlot("");
                        }}
                        className={chip(d.day === day)}
                      >
                        {dayLabel(d.day, lang)}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <fieldset>
                  <legend className="text-sm text-zinc-300">{t("2. Pick a time (IST)")}</legend>
                  <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {times.map((s) => (
                      <button
                        key={s}
                        type="button"
                        aria-pressed={s === slot}
                        onClick={() => {
                          setSlot(s);
                          setError("");
                        }}
                        className={chip(s === slot)}
                      >
                        {timeLabel(s, lang)}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <div className="space-y-4">
                  <p className="text-sm text-zinc-300">{t("3. Your details")}</p>
                  <label className="block text-sm text-zinc-300">
                    {t("Your name")} <span className="text-rose-400">*</span>
                    <input
                      name="name"
                      autoComplete="name"
                      maxLength={40}
                      required
                      className={inputCls}
                    />
                  </label>
                  <label className="block text-sm text-zinc-300">
                    {t("Your WhatsApp number")} <span className="text-rose-400">*</span>
                    <input
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      maxLength={20}
                      placeholder="98765 43210"
                      required
                      className={inputCls}
                    />
                  </label>
                  <label className="block text-sm text-zinc-300">
                    {t("Business name")}
                    <input
                      name="business"
                      autoComplete="organization"
                      maxLength={80}
                      className={inputCls}
                    />
                  </label>
                  <label className="block text-sm text-zinc-300">
                    {t("What would you like help with?")}
                    <textarea name="need" rows={3} maxLength={400} className={inputCls} />
                  </label>
                  <input
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="absolute -left-[9999px] h-0 w-0 opacity-0"
                  />
                  <label className="flex items-start gap-3 text-sm text-zinc-300">
                    <input
                      type="checkbox"
                      name="consent"
                      className="mt-0.5 size-4 shrink-0 accent-[#25D366]"
                    />
                    <span>
                      {t("You may call me and send me WhatsApp messages about this call.")}{" "}
                      <Link to="/privacy" className="underline">
                        {t("privacy policy")}
                      </Link>
                    </span>
                  </label>
                </div>
                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200"
                  >
                    {t(ERRORS[error] || FALLBACK)}{" "}
                    {["exists", "limit", "off", "server"].includes(error) && whatsapp}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-semibold text-canvas transition hover:bg-[#20BF5B] disabled:opacity-60"
                >
                  {busy ? t("Booking…") : t("Book my free call")}
                </button>
                {slot && (
                  <p className="text-center text-xs text-zinc-400" aria-live="polite">
                    {fullLabel(slot, lang)} (IST)
                  </p>
                )}
              </>
            )}
          </form>
        )}
      </div>
    </main>
  );
}
