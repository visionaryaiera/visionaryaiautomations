import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { captureAttribution, type Attribution } from "@/lib/demo/attribution";
import { CheckCircle2, MessageCircle, Clock, Sparkles, ArrowLeft } from "lucide-react";
import { m, useT, useLang } from "@/i18n";
import { LanguageSwitcher } from "@/components/site/LanguageSwitcher";
import { LocaleRedirect } from "@/components/site/LocaleRedirect";
import { LOCALE_PATHS, localeLinks } from "@/lib/seo";

const API = `${import.meta.env.VITE_API_BASE || "https://api.visionaryaiautomations.com"}/api/trial`;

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

type Field = {
  name: string;
  label: string;
  placeholder: string;
  required?: boolean;
  area?: boolean;
  type?: string;
  hint?: string;
  options?: [string, string][];
};

/** Business types: each brings 3–4 short questions a good front desk must know + example services. */
const INDUSTRIES: {
  id: string;
  label: string;
  match: RegExp;
  example: string;
  services: string;
  questions: [string, string][];
}[] = [
  {
    id: "clinic",
    label: m("Clinic / Hospital"),
    match: /clinic|hospital|dental|doctor|health|derma|physio/i,
    example: "Sri Dental Clinic",
    services: "Consultation ₹500\nTeeth cleaning ₹800\nRoot canal ₹4,500",
    questions: [
      [m("Doctors & specialties"), "Dr. Priya (BDS, 10 yrs), Dr. Kiran (Orthodontist)"],
      [m("How do patients book?"), "WhatsApp or call; walk-ins till 7 PM"],
      [m("Emergency or after-hours help?"), "Emergency number +91…; no Sunday OPD"],
    ],
  },
  {
    id: "real-estate",
    label: m("Real estate"),
    match: /real ?estate|property|builder|realty|plots?|villa/i,
    example: "Green Meadows Homes",
    services:
      "2BHK at Kompally from ₹55 L\n3BHK at Kompally from ₹78 L\nOpen plots, Shadnagar from ₹18 L",
    questions: [
      [m("Projects & areas"), "Green Meadows (Kompally), Sunrise Plots (Shadnagar)"],
      [m("Property types"), "2/3 BHK flats, open plots, villas"],
      [m("Site visit timings"), "Daily 10 AM – 6 PM, free pickup on weekends"],
    ],
  },
  {
    id: "coaching",
    label: m("Coaching / Education"),
    match: /coach|tuition|school|academy|institute|education|training|class/i,
    example: "Bright Future Academy",
    services: "Spoken English (2 months) ₹6,000\nIELTS (6 weeks) ₹12,000",
    questions: [
      [m("Batch timings & duration"), "Morning 7–9 AM, evening 6–8 PM; 8 weeks"],
      [m("Online or offline?"), "Both; online on Zoom"],
      [m("Free demo class?"), "Yes, every Saturday 11 AM"],
    ],
  },
  {
    id: "restaurant",
    label: m("Restaurant / Café"),
    match: /restaurant|cafe|café|food|bakery|hotel|cloud kitchen|catering/i,
    example: "Spice Route Restaurant",
    services: "Chicken biryani ₹280\nVeg meals ₹150\nFamily pack (4) ₹999",
    questions: [
      [m("Dine-in, takeaway or delivery?"), "All three; delivery within 5 km"],
      [m("Table booking?"), "Yes, for 6+ people"],
      [m("Veg / non-veg / special diets"), "Both; Jain food on request"],
    ],
  },
  {
    id: "salon",
    label: m("Salon / Spa"),
    match: /salon|spa|beauty|parlou?r|makeup|grooming/i,
    example: "Glow Unisex Salon",
    services: "Haircut ₹300\nFacial ₹1,200\nBridal makeup from ₹15,000",
    questions: [
      [m("Walk-in or appointment?"), "Both; appointments get priority"],
      [m("Packages or memberships?"), "Monthly membership ₹2,999"],
      [m("For men, women or both?"), "Unisex"],
    ],
  },
  { id: "other", label: m("Other"), match: /$^/, example: "", services: "", questions: [] },
];

const DEFAULT_SERVICES = "Service A ₹1,000\nService B ₹2,500\nPackage from ₹5,000";

const STEP_TITLES = [m("Your business"), m("What customers ask"), m("Fine-tune (optional)")];

const STEP1: Field[] = [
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
];

const STEP2_AFTER: Field[] = [
  { name: "location", label: m("Location / address"), placeholder: "Dilsukhnagar, Hyderabad" },
  {
    name: "maps_link",
    label: m("Google Maps link (optional)"),
    placeholder: "https://maps.app.goo.gl/…",
    type: "url",
  },
  { name: "timings", label: m("Working hours"), placeholder: "Mon–Sat 10 AM – 8 PM" },
  { name: "holidays", label: m("Holidays / closed days"), placeholder: "Sunday closed" },
  {
    name: "web_link",
    label: m("Website or Instagram (optional)"),
    placeholder: "instagram.com/sridental",
  },
  {
    name: "faqs",
    label: m("Top 3 questions customers ask — with your answers"),
    placeholder:
      "Is parking available? Yes, free parking.\nDo you accept cards / UPI? Yes, all.\nDo you give a home service? No, only at our clinic.",
    area: true,
    hint: m("This is what makes your AI sound like your own staff."),
  },
];

const STEP3: Field[] = [
  {
    name: "team_size",
    label: m("How many people work in your business?"),
    placeholder: "",
    options: [
      ["", m("Prefer not to say")],
      ["solo", m("Just me")],
      ["t2_10", m("2–10 people")],
      ["t11_50", m("11–50 people")],
      ["t50", m("50+ people")],
    ],
  },
  {
    name: "budget",
    label: m("Budget for a one-time setup"),
    placeholder: "",
    options: [
      ["", m("Prefer not to say")],
      ["unsure", m("Not sure yet")],
      ["lt15", m("Under ₹15,000")],
      ["b15_35", m("₹15,000–35,000")],
      ["b35_75", m("₹35,000–75,000")],
      ["gt75", m("₹75,000+")],
    ],
  },
  {
    name: "booking_method",
    label: m("How should customers book or order?"),
    placeholder: "Book on WhatsApp — we confirm by call",
  },
  {
    name: "tone",
    label: m("Reply style"),
    placeholder: "",
    options: [
      ["friendly", m("Friendly & warm")],
      ["formal", m("Formal & polite")],
    ],
  },
  {
    name: "do_not_say",
    label: m("Things your AI must never say or promise"),
    placeholder: "No discounts. No medical advice. Don't promise same-day slots.",
    area: true,
  },
  {
    name: "extras",
    label: m("Payment, parking & other useful details"),
    placeholder: "UPI & cards accepted · Free parking · Wheelchair access",
  },
  {
    name: "description",
    label: m("About your business (optional)"),
    placeholder: "Family dental clinic since 2015, 3 doctors, known for painless treatment.",
    area: true,
  },
  {
    name: "enquiries_per_month",
    label: m("Enquiries you get per month (approx.)"),
    placeholder: "100",
    type: "number",
  },
];

/** Rough "how well will the AI know you" score, 0–100, from what is filled in. */
function knowledgeScore(fd: FormData, industryId: string): number {
  const has = (k: string, min = 2) => String(fd.get(k) || "").trim().length >= min;
  let s = 0;
  if (has("business_name")) s += 10;
  if (industryId && (industryId !== "other" || has("industry_other"))) s += 10;
  const services = String(fd.get("services") || "").trim();
  if (services.length >= 10) s += 15;
  if (services.split("\n").filter((l) => l.trim()).length >= 3) s += 5;
  if (has("location")) s += 8;
  if (has("timings")) s += 8;
  if (has("faqs", 20)) s += 14;
  const qs = [0, 1, 2].filter((i) => has(`iq_${i}`)).length;
  s += industryId === "other" ? (has("description", 20) ? 12 : 0) : qs * 4;
  if (has("maps_link") || has("web_link")) s += 5;
  if (has("booking_method")) s += 5;
  if (has("holidays")) s += 3;
  if (has("do_not_say") || has("extras")) s += 5;
  return Math.min(100, s);
}

const inputCls =
  "mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-neutral-100 placeholder:text-zinc-500 focus:border-accent-cyan focus:outline-none";

export function TrialPage() {
  const t = useT();
  const lang = useLang();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [attr, setAttr] = useState<Attribution>({});
  const [industryId, setIndustryId] = useState("");
  const [otherIndustry, setOtherIndustry] = useState("");
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const industry = INDUSTRIES.find((i) => i.id === industryId);

  useEffect(() => {
    setAttr(captureAttribution());
    // Coming from a live demo: keep the business type the visitor was exploring.
    const q = new URLSearchParams(window.location.search).get("industry");
    if (q) {
      const clean = q.replace(/[^\p{L}\p{N} &/-]/gu, "").slice(0, 60);
      const hit = INDUSTRIES.find((i) => i.match.test(clean));
      setIndustryId(hit ? hit.id : "other");
      if (!hit) setOtherIndustry(clean);
    }
  }, []);

  const rescore = () => {
    if (formRef.current) setScore(knowledgeScore(new FormData(formRef.current), industryId));
  };
  useEffect(rescore, [industryId, otherIndustry]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Checks the required fields of one step; shows the browser's message on the first problem. */
  function stepValid(n: number): boolean {
    const box = stepRefs.current[n];
    if (!box) return true;
    if (n === 0 && !industryId) {
      setError(t("Please choose your business type."));
      return false;
    }
    if (n === 0 && industryId === "other" && otherIndustry.trim().length < 2) {
      setError(t("Please type your business type."));
      return false;
    }
    for (const el of box.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
      "input, textarea",
    )) {
      if (!el.checkValidity()) {
        setError(t("Please fill in the highlighted field."));
        el.reportValidity();
        return false;
      }
    }
    setError("");
    return true;
  }

  function next() {
    if (!stepValid(step)) return;
    setStep(step + 1);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    for (let n = 0; n < STEP_TITLES.length; n++) {
      if (!stepValid(n)) {
        setStep(n);
        return;
      }
    }
    setBusy(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    // Industry answers travel as one readable block ("Question: answer").
    const details = (industry?.questions || [])
      .map(([q], i) => [q, String(fd.get(`iq_${i}`) || "").trim()])
      .filter(([, a]) => a)
      .map(([q, a]) => `${q}: ${a}`)
      .join("\n");
    const body: Record<string, string> = {};
    for (const [k, v] of fd.entries()) if (!/^iq_\d$|^industry_other$/.test(k)) body[k] = String(v);
    body.industry = industryId === "other" ? otherIndustry.trim() : industry?.label || "";
    if (details) body.industry_details = details;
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

  const renderField = (f: Field, placeholder = f.placeholder) => (
    <label key={f.name} className="block">
      <span className="text-sm text-zinc-300">
        {t(f.label)} {f.required && <span className="text-rose-400">*</span>}
      </span>
      {f.options ? (
        <select name={f.name} defaultValue={f.options[0][0]} className={inputCls}>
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
          placeholder={placeholder}
          rows={4}
          className={inputCls}
        />
      ) : (
        <input
          name={f.name}
          type={f.type || "text"}
          required={f.required}
          placeholder={placeholder}
          className={inputCls}
        />
      )}
      {f.hint && <span className="mt-1 block text-xs text-zinc-400">{t(f.hint)}</span>}
    </label>
  );

  const scoreTip =
    score >= 85
      ? t("Excellent — your AI will answer like your own staff.")
      : score >= 60
        ? t("Good. Add your top customer questions to make it even sharper.")
        : t("Add services, timings and common questions so your AI gives exact answers.");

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
            ref={formRef}
            onSubmit={submit}
            onInput={rescore}
            noValidate
            className="mt-10 space-y-5 rounded-3xl border border-white/5 bg-surface p-6 sm:p-8"
          >
            <ol className="flex gap-2 text-xs" aria-label={t("Steps")}>
              {STEP_TITLES.map((s, n) => (
                <li
                  key={s}
                  aria-current={n === step ? "step" : undefined}
                  className={`flex-1 rounded-full border px-3 py-1.5 text-center ${n === step ? "border-accent-cyan text-accent-cyan" : n < step ? "border-[#25D366]/40 text-[#25D366]" : "border-white/10 text-zinc-400"}`}
                >
                  {n + 1}. {t(s)}
                </li>
              ))}
            </ol>

            <div>
              <div className="flex justify-between text-xs text-zinc-300">
                <span>{t("How well your AI will know your business")}</span>
                <span className="font-semibold text-neutral-100">{score}%</span>
              </div>
              <div
                className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10"
                role="progressbar"
                aria-valuenow={score}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={t("How well your AI will know your business")}
              >
                <div
                  className={`h-full rounded-full transition-all ${score >= 85 ? "bg-[#25D366]" : "bg-accent-cyan"}`}
                  style={{ width: `${score}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-zinc-400">{scoreTip}</p>
            </div>

            <div
              ref={(el) => {
                stepRefs.current[0] = el;
              }}
              className={step === 0 ? "space-y-5" : "hidden"}
            >
              {STEP1.slice(0, 3).map((f) =>
                renderField(
                  f,
                  f.name === "business_name"
                    ? industry?.example || "Your business name"
                    : f.placeholder,
                ),
              )}
              <fieldset>
                <legend className="text-sm text-zinc-300">
                  {t("Business type")} <span className="text-rose-400">*</span>
                </legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {INDUSTRIES.map((i) => (
                    <button
                      key={i.id}
                      type="button"
                      aria-pressed={industryId === i.id}
                      onClick={() => {
                        setIndustryId(i.id);
                        setError("");
                      }}
                      className={`rounded-full border px-4 py-2 text-sm transition ${industryId === i.id ? "border-accent-cyan bg-accent-cyan/15 text-neutral-100" : "border-white/10 text-zinc-300 hover:border-white/30"}`}
                    >
                      {t(i.label)}
                    </button>
                  ))}
                </div>
                {industryId === "other" && (
                  <input
                    name="industry_other"
                    value={otherIndustry}
                    onChange={(e) => setOtherIndustry(e.target.value.slice(0, 60))}
                    placeholder={t("e.g. Gym, Interior design, Car showroom")}
                    aria-label={t("Your business type")}
                    className={inputCls}
                  />
                )}
              </fieldset>
              {renderField(STEP1[3])}
            </div>

            <div
              ref={(el) => {
                stepRefs.current[1] = el;
              }}
              className={step === 1 ? "space-y-5" : "hidden"}
            >
              <div>
                {renderField(
                  {
                    name: "services",
                    label: m("Services & prices"),
                    placeholder: "",
                    required: true,
                    area: true,
                  },
                  industry?.services || DEFAULT_SERVICES,
                )}
                <label className="mt-2 flex items-start gap-3 text-sm text-zinc-300">
                  <input
                    type="checkbox"
                    name="price_on_request"
                    className="mt-0.5 size-4 shrink-0 accent-[#25D366]"
                  />
                  <span>
                    {t(
                      "My prices change case by case — the AI should never quote a price, only offer a callback.",
                    )}
                  </span>
                </label>
              </div>
              {industry?.questions.map(([q, ph], i) => (
                <label key={`${industry.id}-${i}`} className="block">
                  <span className="text-sm text-zinc-300">{t(q)}</span>
                  <input name={`iq_${i}`} placeholder={ph} className={inputCls} />
                </label>
              ))}
              {STEP2_AFTER.map((f) => renderField(f))}
            </div>

            <div
              ref={(el) => {
                stepRefs.current[2] = el;
              }}
              className={step === 2 ? "space-y-5" : "hidden"}
            >
              <p className="text-sm text-zinc-400">
                {t("All optional — skip anything you like. More detail means sharper replies.")}
              </p>
              {STEP3.map((f) => renderField(f))}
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
            </div>

            {error && (
              <p role="alert" className="text-sm text-rose-400">
                {error}
              </p>
            )}
            <div className="flex gap-3">
              {step > 0 && (
                <button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  className="rounded-full border border-white/15 px-6 py-3.5 text-sm font-semibold text-zinc-200 hover:border-white/30"
                >
                  {t("Back")}
                </button>
              )}
              {step < STEP_TITLES.length - 1 ? (
                <button
                  type="button"
                  onClick={next}
                  className="flex-1 rounded-full bg-accent-cyan px-6 py-3.5 text-sm font-semibold text-canvas transition hover:opacity-90"
                >
                  {t("Next")}
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={busy}
                  className="flex-1 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#20BF5B] disabled:opacity-60"
                >
                  {busy ? t("Creating your demo…") : t("Start my free 3-day trial")}
                </button>
              )}
            </div>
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
