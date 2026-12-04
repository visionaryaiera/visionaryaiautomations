import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { captureAttribution, type Attribution } from "@/lib/demo/attribution";
import { CheckCircle2, MessageCircle, Clock, Sparkles, ArrowLeft } from "lucide-react";
import { m, useT, useLang } from "@/i18n";
import { LanguageSwitcher } from "@/components/site/LanguageSwitcher";
import { LocaleRedirect } from "@/components/site/LocaleRedirect";
import { LOCALE_PATHS, localeLinks } from "@/lib/seo";

const API = "https://api.visionaryaiautomations.com/api/trial";

type TrackingWindow = Window & {
  fbq?: (...args: unknown[]) => void;
  gtag?: (...args: unknown[]) => void;
};

export const Route = createFileRoute("/trial")({
  head: () => ({
    meta: [
      { title: "Start your 3-day free AI trial — Visionary AI Automations" },
      {
        name: "description",
        content:
          "Try a WhatsApp AI assistant trained on your own business for 3 days, free. Replies in Telugu, English & Hindi, books appointments, 24/7.",
      },
      {
        property: "og:title",
        content: "Start your 3-day free AI trial — Visionary AI Automations",
      },
      {
        property: "og:description",
        content:
          "A WhatsApp AI assistant trained on your own business, free for 3 days. No card needed.",
      },
      { property: "og:url", content: "https://www.visionaryaiautomations.com/trial" },
      { property: "og:type", content: "website" },
    ],
    links: localeLinks("trial", "en"),
  }),
  component: () => (
    <>
      <LocaleRedirect page="trial" />
      <TrialPage />
    </>
  ),
});

type Result = { code: string; link: string; ends_at: string; existing?: boolean };

const FIELDS: {
  name: string;
  label: string;
  placeholder: string;
  required?: boolean;
  area?: boolean;
  type?: string;
  options?: [string, string][];
}[] = [
  {
    name: "business_name",
    label: m("Business name"),
    placeholder: "Sri Dental Clinic",
    required: true,
  },
  { name: "owner_name", label: m("Your name"), placeholder: "Ravi Kumar" },
  {
    name: "owner_phone",
    label: m("Your WhatsApp number"),
    placeholder: "98765 43210",
    required: true,
    type: "tel",
  },
  {
    name: "industry",
    label: m("Industry"),
    placeholder: "Dental clinic / Real estate / Coaching…",
  },
  {
    name: "description",
    label: m("About your business (optional)"),
    placeholder: "Family dental clinic since 2015, 3 doctors, known for painless treatment.",
    area: true,
  },
  {
    name: "preferred_lang",
    label: m("Preferred reply language"),
    placeholder: "",
    options: [
      ["", m("Same as the customer (auto)")],
      ["en", "English"],
      ["te", "తెలుగు (Telugu)"],
      ["hi", "हिन्दी (Hindi)"],
    ],
  },
  { name: "location", label: m("Location / address"), placeholder: "Dilsukhnagar, Hyderabad" },
  { name: "timings", label: m("Working hours"), placeholder: "Mon–Sat 10 AM – 8 PM" },
  {
    name: "services",
    label: m("Services & prices"),
    placeholder: "Teeth cleaning ₹800\nRoot canal ₹4,500\nBraces from ₹35,000",
    required: true,
    area: true,
  },
  {
    name: "faqs",
    label: m("Common customer questions & answers (optional)"),
    placeholder:
      "Do you accept insurance? Yes, most major insurers.\nIs parking available? Yes, free parking.",
    area: true,
  },
  {
    name: "enquiries_per_month",
    label: m("Enquiries you get per month (approx.)"),
    placeholder: "100",
    type: "number",
  },
];

export function TrialPage() {
  const t = useT();
  const lang = useLang();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [attr, setAttr] = useState<Attribution>({});
  const [preIndustry, setPreIndustry] = useState("");
  useEffect(() => {
    setAttr(captureAttribution());
    // Coming from a live demo: keep the business type the visitor was exploring.
    const q = new URLSearchParams(window.location.search).get("industry");
    if (q) setPreIndustry(q.replace(/[^\p{L}\p{N} &/-]/gu, "").slice(0, 60));
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const body = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const r = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.code)
        throw new Error(j.error || t("Something went wrong. Please try again."));
      setResult(j);
      (window as TrackingWindow).fbq?.("track", "Lead", { content_name: "free_trial" });
      (window as TrackingWindow).gtag?.("event", "generate_lead", {
        method: "free_trial",
        source: attr.source || "direct",
      });
    } catch (err: unknown) {
      setError(
        (err instanceof Error && err.message) || t("Something went wrong. Please try again."),
      );
    } finally {
      setBusy(false);
    }
  }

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
          {t("3-day free trial · No card needed")}
        </p>
        <h1 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
          {t("Try an AI assistant trained on")}{" "}
          <span className="text-accent-cyan">{t("your business")}</span>
        </h1>
        <p className="mt-4 text-zinc-400">
          {t(
            "Tell us about your business. In minutes you get a WhatsApp demo that answers like your best front-desk staff — in Telugu, English & Hindi — and books appointments. You'll get a report on Day 1 and Day 2.",
          )}
        </p>

        <p className="mt-3 text-sm text-zinc-400">
          {t("Not ready yet?")}{" "}
          <Link to="/demo" className="text-accent-cyan underline-offset-2 hover:underline">
            {t("Try our free interactive demos first")}
          </Link>{" "}
          {t("— no sign-up needed.")}
        </p>

        <div className="mt-6 grid gap-3 text-sm text-zinc-300 sm:grid-cols-3">
          <p className="flex items-center gap-2">
            <Clock className="size-4 text-accent-cyan" /> {t("Ready in minutes")}
          </p>
          <p className="flex items-center gap-2">
            <MessageCircle className="size-4 text-accent-cyan" /> {t("Test on WhatsApp")}
          </p>
          <p className="flex items-center gap-2">
            <Sparkles className="size-4 text-accent-cyan" /> {t("Daily results report")}
          </p>
        </div>

        {result ? (
          <div className="mt-10 rounded-3xl border border-[#25D366]/30 bg-[#25D366]/10 p-6 sm:p-8">
            <CheckCircle2 className="size-10 text-[#25D366]" />
            <h2 className="mt-4 text-2xl font-semibold">
              {result.existing
                ? t("You already have an active trial 👍")
                : t("Your demo is ready! 🎉")}
            </h2>
            <p className="mt-2 text-zinc-300">
              {t("Your trial code is")}{" "}
              <span className="font-mono font-semibold text-neutral-100">{result.code}</span>.{" "}
              {t(
                "Tap the button, send the code on WhatsApp and start chatting like a customer. Share the same link with your staff and friends.",
              )}
            </p>
            <a
              href={result.link}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#20BF5B]"
            >
              <MessageCircle className="size-4" /> {t("Open my demo on WhatsApp")}
            </a>
            <p className="mt-4 text-xs text-zinc-400">
              {t("Active until")}{" "}
              {new Date(result.ends_at).toLocaleString(lang === "en" ? "en-IN" : `${lang}-IN`, {
                dateStyle: "medium",
                timeStyle: "short",
              })}
              . {t("Send EXIT in the chat to leave the demo.")}
            </p>
            <p className="mt-2 text-xs text-zinc-400">
              {t(
                "Your 72 hours start when you send the code from your registered WhatsApp number, not while you wait.",
              )}
            </p>
            <p className="mt-2 text-xs text-zinc-400">
              {t(
                "Send the code from the WhatsApp number you entered and we'll reply with a link to your private trial dashboard.",
              )}
            </p>
          </div>
        ) : (
          <form
            onSubmit={submit}
            className="mt-10 space-y-5 rounded-3xl border border-white/5 bg-surface p-6 sm:p-8"
          >
            {FIELDS.map((f) => (
              <label key={f.name} className="block">
                <span className="text-sm text-zinc-300">
                  {t(f.label)} {f.required && <span className="text-rose-400">*</span>}
                </span>
                {f.options ? (
                  <select
                    name={f.name}
                    defaultValue=""
                    className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-neutral-100 focus:border-accent-cyan focus:outline-none"
                  >
                    {f.options.map(([v, l]) => (
                      <option key={v} value={v} className="bg-surface">
                        {t(l)}
                      </option>
                    ))}
                  </select>
                ) : f.area ? (
                  <textarea
                    name={f.name}
                    required={f.required}
                    placeholder={f.placeholder}
                    rows={4}
                    className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-neutral-100 placeholder:text-zinc-600 focus:border-accent-cyan focus:outline-none"
                  />
                ) : (
                  <input
                    key={f.name === "industry" ? `industry-${preIndustry}` : f.name}
                    name={f.name}
                    type={f.type || "text"}
                    required={f.required}
                    placeholder={f.placeholder}
                    defaultValue={f.name === "industry" ? preIndustry : undefined}
                    className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-neutral-100 placeholder:text-zinc-600 focus:border-accent-cyan focus:outline-none"
                  />
                )}
              </label>
            ))}
            {Object.entries(attr).map(([k, v]) => (
              <input key={k} type="hidden" name={k} value={v} />
            ))}
            <input
              name="website"
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />
            <label className="flex items-start gap-3 text-sm text-zinc-300">
              <input
                type="checkbox"
                name="consent"
                required
                className="mt-0.5 size-4 shrink-0 accent-[#25D366]"
              />
              <span>
                {t(
                  "I agree that Visionary AI Automations may contact me on WhatsApp about this trial.",
                )}{" "}
                <span className="text-rose-400">*</span>
              </span>
            </label>
            <label className="flex items-start gap-3 text-sm text-zinc-400">
              <input
                type="checkbox"
                name="consent_marketing"
                className="mt-0.5 size-4 shrink-0 accent-[#25D366]"
              />
              <span>{t("Also send me occasional offers and tips (optional).")}</span>
            </label>
            {error && <p className="text-sm text-rose-400">{error}</p>}
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#20BF5B] disabled:opacity-60"
            >
              {busy ? t("Creating your demo…") : t("Start my free 3-day trial")}
            </button>
            <p className="text-xs text-zinc-500">
              {t(
                "We only use your details to run this trial. One free trial per business. See our",
              )}{" "}
              <Link to="/privacy" className="underline">
                {t("privacy policy")}
              </Link>
              .
            </p>
          </form>
        )}
      </div>
    </main>
  );
}
