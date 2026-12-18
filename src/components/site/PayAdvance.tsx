import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { m, useLang, useT } from "@/i18n";
import { inr } from "@/lib/pricing";

// P04: "Pay 50% advance online". Hidden unless the server says checkout is ON (owner switch in the CRM).
// The amount is always computed by the server from pricing.json; the page only shows it. Payment happens on
// Razorpay's own page; it counts only when Razorpay confirms it to our server.
const API = `${import.meta.env.VITE_API_BASE || "https://api.visionaryaiautomations.com"}/api/checkout`;

type Item = {
  key: string;
  label: string;
  price: number;
  advance: number;
  advance_pct: number;
  gst: number;
  gst_rate: number;
  total: number;
  discount?: number;
  discount_pct?: number;
  full?: Item;
};
let info: Promise<{ on: boolean; items: Item[] }> | null = null;
const load = () =>
  (info ??= fetch(API)
    .then((r) => (r.ok ? r.json() : { on: false, items: [] }))
    .catch(() => ({ on: false, items: [] })));

const ERRORS: Record<string, string> = {
  name: m("Please enter your name."),
  phone: m("Please enter a valid Indian mobile number."),
  consent: m("Please tick the box to continue."),
  limit: m("Too many tries. Please message us on WhatsApp."),
  off: m("Online payment is not available right now. Please message us on WhatsApp."),
};
const FALLBACK = m("Something went wrong. Please try again or message us on WhatsApp.");

export function PayAdvance({ plan }: { plan: string }) {
  const t = useT();
  const lang = useLang();
  const [item, setItem] = useState<Item | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [mode, setMode] = useState<"advance" | "full">("advance");

  useEffect(() => {
    let live = true;
    load().then(
      (d) => live && setItem(d.on ? d.items.find((i: Item) => i.key === plan) || null : null),
    );
    return () => {
      live = false;
    };
  }, [plan]);
  if (!item) return null;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setErr("");
    setBusy(true);
    try {
      const r = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan,
          mode,
          name: fd.get("name"),
          phone: fd.get("phone"),
          consent: !!fd.get("consent"),
          website: fd.get("website") || "",
          lang,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.url) {
        window.location.href = d.url;
        return;
      }
      setErr(t(ERRORS[d.error] || FALLBACK));
    } catch {
      setErr(t(FALLBACK));
    }
    setBusy(false);
  }

  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-accent-cyan/30 px-6 py-3 text-sm font-medium text-accent-cyan transition hover:bg-accent-cyan/10"
      >
        <Lock className="size-4" /> {t("Pay 50% advance online")} · {inr(item.total)}
        {item.full && (
          <span className="block w-full text-[11px] text-[#25D366]">
            {t("or pay in full and save")} {item.full.discount_pct}%
          </span>
        )}
      </button>
    );
  const q = mode === "full" && item.full ? item.full : item;

  return (
    <form
      onSubmit={submit}
      className="mt-3 space-y-2 rounded-2xl border border-white/10 bg-white/5 p-4 text-left text-sm"
    >
      {item.full && (
        <div className="grid grid-cols-2 gap-2">
          {(["advance", "full"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setMode(k)}
              className={`rounded-lg px-2 py-2 text-xs ${mode === k ? "bg-[#25D366]/20 text-white ring-1 ring-[#25D366]" : "bg-black/30 text-zinc-400"}`}
            >
              {k === "full"
                ? `${t("Pay in full – save")} ${item.full!.discount_pct}%`
                : t("Pay 50% advance")}
            </button>
          ))}
        </div>
      )}
      <p className="text-zinc-300">
        {q.discount ? (
          <>
            {inr(q.price)} − {t("Discount")} ({q.discount_pct}%): {inr(q.discount)} ={" "}
            {inr(q.advance)}
          </>
        ) : (
          <>
            {t("Advance")} ({q.advance_pct}%): {inr(q.advance)}
          </>
        )}
        {q.gst > 0 && (
          <>
            {" "}
            + GST {q.gst_rate}%: {inr(q.gst)}
          </>
        )}
        <span className="block font-semibold text-white">
          {t("You pay now:")} {inr(q.total)}
        </span>
      </p>
      <input
        name="name"
        required
        maxLength={60}
        placeholder={t("Your name")}
        className="w-full rounded-lg bg-black/30 px-3 py-2"
      />
      <input
        name="phone"
        required
        inputMode="tel"
        maxLength={16}
        placeholder={t("WhatsApp number")}
        className="w-full rounded-lg bg-black/30 px-3 py-2"
      />
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />
      <label className="flex items-start gap-2 text-xs text-zinc-400">
        <input type="checkbox" name="consent" className="mt-0.5 size-4 shrink-0 accent-[#25D366]" />
        <span>
          {t("You may contact me on WhatsApp about this order.")}{" "}
          <Link to="/terms" className="underline">
            {t("Terms")}
          </Link>
        </span>
      </label>
      {err && <p className="text-xs text-red-400">{err}</p>}
      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-full bg-[#25D366] px-6 py-2.5 font-semibold text-white disabled:opacity-60"
      >
        {busy ? t("Opening secure payment…") : t("Continue to secure payment")}
      </button>
      <p className="text-[11px] text-zinc-500">
        {q.discount
          ? t("Secure payment by Razorpay. Paid in full – no balance due.")
          : t("Secure payment by Razorpay. The balance is due at go-live.")}
      </p>
    </form>
  );
}
