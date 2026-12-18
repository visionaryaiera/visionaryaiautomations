import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Minus, Sparkles, ShieldCheck, Gift, Calculator } from "lucide-react";
import { WhatsAppButton } from "./WhatsAppButton";
import { PayAdvance } from "./PayAdvance";
import { amount, amountUsd, inr, usd } from "@/lib/pricing";
import { m, useLang, useT } from "@/i18n";
import { LOCALE_PATHS } from "@/lib/seo";
import { PRICE_TERMS } from "@/lib/priceTerms";

type Plan = {
  name: string;
  tag: string;
  forWho: string;
  setup: number | null;
  /** international one-time setup price in US dollars (owner-approved) */
  usd: number | null;
  /** true = a monthly support plan applies (amount only in the private quotation) */
  monthly: boolean;
  /** delivery time, same wording as the FAQ ("7–14 days" / "2–4 weeks") */
  golive: string;
  perks: string[];
  featured?: boolean;
};

const PLANS: Plan[] = [
  {
    name: "Starter",
    tag: m("Launch"),
    forWho: m("Shops, salons, small clinics"),
    setup: amount("starter"),
    usd: amountUsd("starter"),
    monthly: true,
    golive: m("Live in 7–14 days"),
    perks: [
      m("WhatsApp AI agent, 24/7"),
      m("Telugu, English & Hindi replies"),
      m("FAQs, prices & menu buttons"),
      m("Appointment booking + calendar"),
      m("Monthly performance report"),
    ],
  },
  {
    name: "Growth",
    tag: m("Most popular"),
    forWho: m("Clinics, real estate, coaching"),
    setup: amount("growth"),
    usd: amountUsd("growth"),
    monthly: true,
    golive: m("Live in 7–14 days"),
    featured: true,
    perks: [
      m("Everything in Starter"),
      m("CRM dashboard + lead scoring"),
      m("Automatic follow-ups"),
      m("Instagram + Messenger inbox"),
      m("Broadcast templates & Google reviews"),
      m("Meta ad lead tracking"),
    ],
  },
  {
    name: "Pro",
    tag: m("Scale"),
    forWho: m("Hospitals, builders, multi-branch"),
    setup: amount("pro"),
    usd: amountUsd("pro"),
    monthly: true,
    golive: m("Live in 2–4 weeks (voice agent & integrations)"),
    perks: [
      m("Everything in Growth"),
      m("AI voice agent + 500 call minutes"),
      m("3-level sales routing to your team"),
      m("Custom integrations (CRM, ERP, sheets)"),
      m("Priority support"),
    ],
  },
  {
    name: "Enterprise",
    tag: m("Bespoke"),
    forWho: m("Large & multi-location teams"),
    setup: null,
    usd: null,
    monthly: false,
    golive: m("Timeline in your quotation"),
    perks: [
      m("Dedicated team & SLAs"),
      m("Security review"),
      m("Custom AI workflows"),
      m("24/7 monitoring"),
    ],
  },
];

const ROWS: [string, boolean | string, boolean | string, boolean | string][] = [
  [m("24/7 WhatsApp AI agent"), true, true, true],
  [m("Telugu · English · Hindi"), true, true, true],
  [m("Appointment booking + calendar"), true, true, true],
  [m("CRM dashboard & lead scoring"), false, true, true],
  [m("Automatic follow-ups"), false, true, true],
  [m("Instagram + Messenger"), false, true, true],
  [m("Broadcasts & review requests"), false, true, true],
  [m("AI voice agent"), false, false, m("500 min/mo")],
  [m("Sales routing to human team"), false, false, true],
  [m("Custom integrations"), false, false, true],
  [m("Support"), "WhatsApp", m("WhatsApp + call"), m("Priority")],
];

function Cell({ v }: { v: boolean | string }) {
  const t = useT();
  if (v === true) return <Check className="mx-auto size-4 text-accent-cyan" />;
  if (v === false) return <Minus className="mx-auto size-4 text-zinc-600" />;
  return <span className="text-xs text-zinc-300">{t(v)}</span>;
}

function Roi() {
  const t = useT();
  const [enquiries, setEnquiries] = useState(20);
  const [missed, setMissed] = useState(30);
  const [value, setValue] = useState(5000);
  const [close, setClose] = useState(20);
  const lostLeads = enquiries * 30 * (missed / 100);
  const lostRevenue = lostLeads * (close / 100) * value;
  const recovered = lostRevenue * 0.6;
  const fields: [string, number, (n: number) => void, number, number, number, string][] = [
    [m("Enquiries per day"), enquiries, setEnquiries, 1, 200, 1, ""],
    [m("Enquiries missed or replied late"), missed, setMissed, 5, 80, 5, "%"],
    [m("Average customer value"), value, setValue, 500, 100000, 500, "₹"],
    [m("Enquiries that become customers"), close, setClose, 5, 60, 5, "%"],
  ];
  return (
    <div className="mt-16 grid grid-cols-1 gap-6 rounded-3xl border border-white/5 bg-surface p-6 sm:p-8 lg:grid-cols-2">
      <div>
        <div className="flex items-center gap-2 text-accent-cyan">
          <Calculator className="size-5" />
          <span className="text-[10px] font-medium uppercase tracking-[0.25em]">
            {t("ROI calculator")}
          </span>
        </div>
        <h3 className="mt-3 text-2xl font-semibold">
          {t("How much are slow replies costing you?")}
        </h3>
        <div className="mt-6 space-y-5">
          {fields.map(([label, val, set, min, max, step, unit]) => (
            <label key={label} className="block">
              <div className="flex justify-between text-sm text-zinc-400">
                <span>{t(label)}</span>
                <span className="font-semibold text-neutral-100">
                  {unit === "₹" ? inr(val) : `${val}${unit}`}
                </span>
              </div>
              <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={val}
                onChange={(e) => set(Number(e.target.value))}
                className="mt-2 w-full accent-[#22d3ee]"
              />
            </label>
          ))}
        </div>
      </div>
      <div className="flex flex-col justify-center rounded-2xl bg-gradient-to-b from-accent-blue/10 to-transparent p-6">
        <p className="text-sm text-zinc-400">{t("Leads you lose every month")}</p>
        <p className="text-3xl font-semibold">{Math.round(lostLeads)}</p>
        <p className="mt-4 text-sm text-zinc-400">{t("Revenue lost every month")}</p>
        <p className="text-4xl font-semibold text-rose-400">{inr(lostRevenue)}</p>
        <p className="mt-4 text-sm text-zinc-400">
          {t("Revenue an AI agent could recover (est. 60%)")}
        </p>
        <p className="text-4xl font-semibold text-[#25D366]">{inr(recovered)}</p>
        <p className="mt-3 text-xs text-zinc-500">
          {t("Estimate only, based on the numbers you entered.")}
        </p>
        <div className="mt-6">
          <WhatsAppButton
            serviceKey="general"
            source="pricing-roi"
            label="Get my free AI demo"
            variant="primary"
            fullWidth
          />
        </div>
      </div>
    </div>
  );
}

export function Pricing() {
  const t = useT();
  const lang = useLang();
  return (
    <div>
      <div className="mb-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 rounded-2xl border border-[#25D366]/30 bg-[#25D366]/10 px-4 py-2 text-sm text-[#25D366]">
          <Gift className="size-4 shrink-0" />
          {t("Tailored AI Solutions. Exclusive Business Benefits.")}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PLANS.map((p) => {
          const monthly = p.monthly;
          return (
            <div
              key={p.name}
              className={`relative flex flex-col rounded-3xl border p-6 ${p.featured ? "border-accent-blue/40 bg-gradient-to-b from-accent-blue/10 to-surface" : "border-white/5 bg-surface"}`}
            >
              {p.featured && (
                <span className="absolute -top-3 right-6 inline-flex items-center gap-1 rounded-full bg-accent-blue px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
                  <Sparkles className="size-3" /> {t("Popular")}
                </span>
              )}
              <span className="text-[10px] font-medium uppercase tracking-[0.25em] text-accent-cyan">
                {t(p.tag)}
              </span>
              <h3 className="mt-3 text-xl font-semibold">{p.name}</h3>
              <p className="text-xs text-zinc-500">{t(p.forWho)}</p>
              {monthly ? (
                <>
                  <div className="mt-4 text-3xl font-semibold tracking-tight">
                    {inr(p.setup!)}
                    <span className="text-sm font-normal text-zinc-400">
                      {" "}
                      {t("one-time setup")}
                    </span>
                  </div>
                  {p.usd !== null && (
                    <p className="mt-1 text-xs text-zinc-500">
                      {t("Outside India:")} {usd(p.usd)}
                    </p>
                  )}
                  <p className="mt-1 text-sm text-zinc-300">
                    {t("+ small monthly support & AI usage plan")}
                    <span className="block text-xs text-zinc-500">
                      {t("Exact amount in your personalised quotation")}
                    </span>
                  </p>
                </>
              ) : (
                <div className="mt-4 text-3xl font-semibold tracking-tight">{t("Custom")}</div>
              )}
              <p className="mt-2 text-xs font-medium text-accent-cyan">⏱ {t(p.golive)}</p>
              <ul className="mt-6 flex-1 space-y-2 text-sm text-zinc-400">
                {p.perks.map((it) => (
                  <li key={it} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-accent-cyan" />
                    <span>{t(it)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                {p.monthly ? (
                  <Link
                    to={LOCALE_PATHS.trial[lang]}
                    className={`inline-flex w-full items-center justify-center rounded-full px-6 py-3.5 text-sm font-semibold transition ${p.featured ? "bg-[#25D366] text-white hover:bg-[#20BF5B]" : "border border-white/10 bg-white/5 text-neutral-100 hover:border-[#25D366]/40 hover:bg-white/10"}`}
                  >
                    {t("Start 3-day free trial")}
                  </Link>
                ) : (
                  <WhatsAppButton
                    serviceKey="general"
                    source="pricing-enterprise"
                    label="Talk to us"
                    variant="ghost"
                    fullWidth
                  />
                )}
                {p.monthly && <PayAdvance plan={p.name.toLowerCase()} />}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-3 text-sm text-zinc-400 sm:grid-cols-2 lg:grid-cols-4">
        <p className="flex items-start gap-2">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#25D366]" />
          {t("Try free for 3 days before you pay anything.")}
        </p>
        <p className="flex items-start gap-2">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#25D366]" />
          {t("Meta WhatsApp & call charges billed at cost, no markup.")}
        </p>
        <p className="flex items-start gap-2">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#25D366]" />
          {t("3-day free trial on our demo number with your business details. No card needed.")}
        </p>
        <p className="flex items-start gap-2">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#25D366]" />
          {t("No lock-in. Cancel monthly plans anytime.")}
        </p>
      </div>
      {(PRICE_TERMS.gst || PRICE_TERMS.payment) && (
        <p className="mt-3 text-center text-xs text-zinc-500">
          {[PRICE_TERMS.gst, PRICE_TERMS.payment]
            .filter(Boolean)
            .map((x) => t(x!))
            .join(" · ")}
        </p>
      )}
      <p className="mt-3 text-center text-sm">
        <a
          href={`${lang === "en" ? "" : "/" + lang}/pricing#quote`}
          className="text-accent-cyan underline-offset-4 hover:underline"
        >
          {t("Need more than one service? Build your quote →")}
        </a>
      </p>

      <details className="group mt-12" data-track="Compare all features">
        <summary className="mx-auto flex w-fit cursor-pointer list-none items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-sm text-zinc-300 hover:border-white/25 [&::-webkit-details-marker]:hidden">
          {t("Compare all features")} <span className="transition group-open:rotate-180">▾</span>
        </summary>
        <div className="mt-6 overflow-x-auto rounded-3xl border border-white/5 bg-surface">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-white/5 text-left">
                <th className="p-4 font-medium text-zinc-400">{t("Compare plans")}</th>
                {["Starter", "Growth", "Pro"].map((n) => (
                  <th key={n} className="p-4 text-center font-semibold">
                    {n}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([label, a, b, c]) => (
                <tr key={label} className="border-b border-white/5 last:border-0">
                  <td className="p-4 text-zinc-300">{t(label)}</td>
                  <td className="p-4 text-center">
                    <Cell v={a} />
                  </td>
                  <td className="p-4 text-center">
                    <Cell v={b} />
                  </td>
                  <td className="p-4 text-center">
                    <Cell v={c} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <Roi />
    </div>
  );
}
