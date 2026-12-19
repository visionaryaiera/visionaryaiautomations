import { useEffect, useMemo, useState } from "react";
import { Check, Calculator, MessageCircle } from "lucide-react";
import { PRICES, inr } from "@/lib/pricing";
import { WHATSAPP_BASE } from "@/lib/whatsapp";
import { useLang, useT } from "@/i18n";

// Smart Quote Builder: an ESTIMATE from public prices only. Live packages come from pricing.ts (owner-approved);
// extra services come from the CRM catalog – only items the owner has PUBLISHED (no internal costs ever reach here).
const CATALOG_URL = "https://api.visionaryaiautomations.com/api/catalog";
const GST_PCT = 18; // same rule as PRICE_TERMS.gst ("18% added on the invoice")

type Billing = "one_time" | "monthly" | "other";
type Item = {
  id: string; name: string; group: string; price: number | null; billing: Billing;
  starting?: boolean; note?: string; bundle?: string[]; exclusive?: string;
  includes?: string[]; excludes?: string[]; revisions?: number; delivery?: string; recommended?: boolean;
};
type PubItem = {
  id: string; category: string; name: string; price?: number | null; type: string; billing: string;
  includes?: string[]; excludes?: string[]; revisions?: number; delivery?: string; recommended?: boolean; note?: string; bundle?: { id: string; name: string }[];
};

const LIVE_NAMES: Record<string, [string, string]> = {
  starter: ["WhatsApp AI – Starter", "AI agent packages"], growth: ["WhatsApp AI – Growth", "AI agent packages"],
  pro: ["WhatsApp AI – Pro", "AI agent packages"], enterprise: ["WhatsApp AI – Enterprise", "AI agent packages"],
  voice: ["Voice AI agent (add-on)", "AI agent packages"], automation: ["Custom business automation", "AI agent packages"],
  website: ["AI business website", "Website Development"], website_premium: ["Premium AI website", "Website Development"],
  video: ["AI video ad (per video)", "AI Media & Video"], video_pack: ["AI video ads – 4 per month", "AI Media & Video"],
};

function liveItems(): Item[] {
  return Object.entries(PRICES).map(([id, p]) => {
    const [name, group] = LIVE_NAMES[id] || [p.label, "Other"];
    const wa = ["starter", "growth", "pro", "enterprise"].includes(id);
    return {
      id: "p:" + id, name, group, price: p.type === "custom" ? null : p.amount,
      billing: p.kind === "monthly" ? "monthly" : "one_time", starting: p.type === "starting",
      exclusive: wa ? "wa" : undefined, recommended: !!p.popular,
      note: wa && p.type !== "custom" ? "One-time setup · monthly support plan is in your quotation"
        : id.startsWith("website") ? "With AI chat, local SEO & Google setup" : undefined,
    } satisfies Item;
  });
}

function catalogItems(pub: PubItem[], cats: Record<string, string>): Item[] {
  return pub.map((x) => ({
    id: "c:" + x.id, name: x.name, group: cats[x.category] || x.category,
    price: x.type === "custom" || !Number.isInteger(x.price) ? null : (x.price as number),
    billing: x.billing === "monthly" ? "monthly" : x.billing === "one_time" ? "one_time" : "other",
    starting: x.type === "starting", note: x.note, includes: x.includes, excludes: x.excludes, revisions: x.revisions, delivery: x.delivery, recommended: x.recommended,
    bundle: x.bundle?.map((b) => "c:" + b.id),
  }));
}

/** Deterministic totals in whole rupees. Items inside a selected kit are not charged twice. */
export function quoteTotals(sel: Item[]) {
  const inKit = new Set(sel.flatMap((x) => x.bundle || []));
  let oneTime = 0, monthly = 0;
  const lines = sel.map((x) => {
    const covered = inKit.has(x.id);
    const priced = x.price !== null && x.billing !== "other";
    if (!covered && priced) { if (x.billing === "monthly") monthly += x.price as number; else oneTime += x.price as number; }
    return { ...x, covered, priced };
  });
  const gst = (n: number) => Math.round((n * GST_PCT) / 100);
  return { lines, oneTime, monthly, oneTimeGst: gst(oneTime), monthlyGst: gst(monthly), needsQuote: lines.some((l) => !l.covered && !l.priced), starting: lines.some((l) => !l.covered && l.starting) };
}

export function QuoteBuilder() {
  const [pub, setPub] = useState<{ items: PubItem[]; categories: Record<string, string> }>({ items: [], categories: {} });
  const [picked, setPicked] = useState<string[]>([]);
  useEffect(() => {
    let off = false;
    fetch(CATALOG_URL).then((r) => (r.ok ? r.json() : null)).then((d) => { if (!off && d?.items) setPub({ items: d.items, categories: d.categories || {} }); }).catch(() => {});
    return () => { off = true; };
  }, []);
  const all = useMemo(() => [...liveItems(), ...catalogItems(pub.items, pub.categories)], [pub]);
  const groups = useMemo(() => [...new Set(all.map((x) => x.group))], [all]);
  const byId = useMemo(() => new Map(all.map((x) => [x.id, x])), [all]);
  const sel = picked.map((id) => byId.get(id)).filter(Boolean) as Item[];
  const t = quoteTotals(sel);
  const tr = useT(), lang = useLang(); // UI text in the page language; service names and the WhatsApp message stay English (the bot reads it)

  const toggle = (x: Item) => {
    if (!picked.includes(x.id)) window.vaiTrack?.("CTA_Click", { cta: "quote_add", label: x.id.slice(0, 60) }); // which services people try (no personal data)
    setPicked((cur) => {
      if (cur.includes(x.id)) return cur.filter((i) => i !== x.id);
      const rest = x.exclusive ? cur.filter((i) => byId.get(i)?.exclusive !== x.exclusive) : cur; // one WhatsApp AI package only
      return [...rest, x.id];
    });
  };
  const priceText = (x: Item) => (x.price === null ? "Custom quote" : `${x.starting ? "from " : ""}${inr(x.price)}${x.billing === "monthly" ? "/month" : ""}`);
  // Telugu/Hindi put "from" after the amount ("₹2,999 నుండి" / "₹2,999 से")
  const shownPrice = (x: Item) => {
    if (x.price === null) return tr("Custom quote");
    const amt = `${inr(x.price)}${x.billing === "monthly" ? tr("/month") : ""}`;
    return !x.starting ? amt : lang === "en" ? `from ${amt}` : `${amt} ${tr("from")}`;
  };
  const waText = [
    "Hi! I'd like a formal quotation for:",
    ...t.lines.map((l) => `• ${l.name}${l.covered ? " (in kit)" : l.priced ? ` – ${priceText(l)}` : " – custom quote"}`),
    t.oneTime ? `Estimate one-time: ${inr(t.oneTime)} + GST` : "",
    t.monthly ? `Estimate monthly: ${inr(t.monthly)} + GST` : "",
  ].filter(Boolean).join("\n");

  return (
    <section id="quote" className="mx-auto max-w-6xl px-6 py-16">
      <div className="flex items-center gap-3">
        <Calculator className="h-6 w-6 text-accent-cyan" />
        <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">{tr("Build your quote")}</h2>
      </div>
      <p className="mt-2 max-w-2xl text-sm text-zinc-400">{tr("Pick what you need and see an estimate instantly – no phone number needed. Final prices are confirmed in your formal quotation after we understand your scope.")}</p>

      {pub.items.length > 0 && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {catalogItems(pub.items, pub.categories).map((x) => (
            <div key={x.id} className={`rounded-2xl border p-5 ${x.recommended ? "border-accent-cyan/60" : "border-white/10"} bg-white/[0.03]`}>
              <div className="flex items-start justify-between gap-2"><h3 className="font-semibold text-white">{x.name}</h3>{x.recommended && <span className="rounded-full bg-accent-cyan/15 px-2 py-0.5 text-[11px] text-accent-cyan">{tr("Recommended")}</span>}</div>
              <p className="mt-1 text-xs text-zinc-500">{tr(x.group)}</p>
              <p className="mt-3 text-2xl font-semibold text-white">{shownPrice(x)}</p>
              {x.includes && x.includes.length > 0 && <ul className="mt-3 space-y-1 text-sm text-zinc-300">{x.includes.slice(0, 3).map((i) => <li key={i} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan" />{i}</li>)}</ul>}
              {x.includes && x.includes.length > 3 && <details className="mt-1 text-sm text-zinc-300"><summary className="cursor-pointer list-none text-xs text-accent-cyan [&::-webkit-details-marker]:hidden">+{x.includes.length - 3} {tr("more")}</summary><ul className="mt-1 space-y-1">{x.includes.slice(3).map((i) => <li key={i} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan" />{i}</li>)}</ul></details>}
              {x.excludes && x.excludes.length > 0 && <p className="mt-3 text-xs text-amber-200/80">{tr("Not included:")} {x.excludes.join(" · ")}</p>}
              {(x.delivery || Number.isInteger(x.revisions)) && <p className="mt-2 text-xs text-zinc-500">{[x.delivery && `${tr("Delivery:")} ${x.delivery}`, Number.isInteger(x.revisions) && `${x.revisions} ${tr(x.revisions === 1 ? "revision round" : "revision rounds")}`].filter(Boolean).join(" · ")}</p>}
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          {groups.map((g) => (
            <div key={g}>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-500">{tr(g)}</h3>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {all.filter((x) => x.group === g).map((x) => {
                  const on = picked.includes(x.id), covered = t.lines.find((l) => l.id === x.id)?.covered;
                  return (
                    <button key={x.id} type="button" onClick={() => toggle(x)} aria-pressed={on}
                      className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-left transition ${on ? "border-accent-cyan bg-accent-cyan/10" : "border-white/10 bg-white/[0.02] hover:border-white/25"}`}>
                      <span><span className="block text-sm font-medium text-white">{x.name}</span>{x.note && <span className="mt-0.5 block text-[11px] text-zinc-500">{tr(x.note)}</span>}{x.excludes?.some((e) => /monthly/i.test(e)) && <span className="mt-0.5 block text-[11px] text-amber-200/80">{x.excludes.find((e) => /monthly/i.test(e))}</span>}{covered && <span className="mt-0.5 block text-[11px] text-accent-cyan">{tr("Included in your kit")}</span>}</span>
                      <span className="shrink-0 text-sm text-zinc-300">{shownPrice(x)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <aside className="h-fit rounded-2xl border border-white/10 bg-white/[0.04] p-5 lg:sticky lg:top-24">
          <h3 className="font-semibold text-white">{tr("Your estimate")}</h3>
          {sel.length === 0 ? <p className="mt-3 text-sm text-zinc-500">{tr("Select services to see an estimate.")}</p> : (
            <>
              <ul className="mt-3 space-y-1.5 text-sm">
                {t.lines.map((l) => <li key={l.id} className="flex justify-between gap-2 text-zinc-300"><span>{l.name}</span><span className="shrink-0 text-zinc-400">{l.covered ? tr("in kit") : l.priced ? shownPrice(l) : tr("quote")}</span></li>)}
              </ul>
              <div className="mt-4 space-y-1 border-t border-white/10 pt-3 text-sm">
                {t.oneTime > 0 && <><Row k={tr("One-time")} v={inr(t.oneTime)} /><Row k={`GST ${GST_PCT}%`} v={inr(t.oneTimeGst)} /><Row k={tr("One-time total")} v={inr(t.oneTime + t.oneTimeGst)} bold /></>}
                {t.monthly > 0 && <><Row k={tr("Monthly")} v={inr(t.monthly)} /><Row k={`GST ${GST_PCT}%`} v={inr(t.monthlyGst)} /><Row k={tr("Monthly total")} v={inr(t.monthly + t.monthlyGst)} bold /></>}
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-zinc-500">
                {[tr("Estimate only – not a binding quotation."), t.starting ? tr("\"from\" prices depend on scope.") : "", t.needsQuote ? tr("Custom items are priced in your quotation.") : "", tr("Ad budgets, domain, hosting, third-party subscriptions and usage charges (calls, messages, AI) are separate unless stated.")].filter(Boolean).join(" ")}
              </p>
              <a href={`${WHATSAPP_BASE}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener noreferrer" data-track={`Quote Builder: ${sel.length} item(s)`}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-accent-cyan px-4 py-3 text-sm font-semibold text-black hover:opacity-90">
                <MessageCircle className="h-4 w-4" /> {tr("Get formal quotation on WhatsApp")}
              </a>
            </>
          )}
        </aside>
      </div>
    </section>
  );
}

const Row = ({ k, v, bold }: { k: string; v: string; bold?: boolean }) => (
  <div className={`flex justify-between ${bold ? "font-semibold text-white" : "text-zinc-400"}`}><span>{k}</span><span>{v}</span></div>
);
