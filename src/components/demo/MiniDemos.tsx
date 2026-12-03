import { useEffect, useRef, useState } from "react";
import {
  CalendarCheck,
  Bell,
  Play,
  CheckCircle2,
  Heart,
  MessageCircle,
  Send,
  ThumbsUp,
} from "lucide-react";
import { answer } from "@/lib/demo/faqEngine";
import type { Industry } from "@/lib/demo/industries";

const card = "rounded-3xl border border-white/5 bg-surface p-6";

/* ---------------- Appointment booking ---------------- */
export function BookingDemo({ b }: { b: Industry }) {
  const [slot, setSlot] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    setSlot(null);
    setDone(false);
    setName("");
  }, [b]);
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className={card}>
        <h2 className="text-base font-semibold">1. Pick a service & slot</h2>
        <p className="mt-1 text-xs text-zinc-500">
          {b.business} · {b.timings}
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {b.slots.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setSlot(s);
                setDone(false);
              }}
              aria-pressed={slot === s}
              className={`rounded-xl px-3 py-3 text-sm ${slot === s ? "bg-accent-cyan text-canvas" : "bg-white/5 text-zinc-200 hover:bg-white/10"}`}
            >
              {s}
            </button>
          ))}
        </div>
        {slot && !done && (
          <form
            className="mt-4 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (name.trim()) setDone(true);
            }}
          >
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={30}
              placeholder="Your name (sample)"
              aria-label="Name"
              className="flex-1 rounded-xl bg-white/5 px-3 py-2 text-sm placeholder:text-zinc-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#25D366] px-4 py-2 text-sm font-semibold text-white"
            >
              Confirm
            </button>
          </form>
        )}
      </div>
      <div className={card}>
        <h2 className="text-base font-semibold">2. What the customer receives</h2>
        {done && slot ? (
          <div className="mt-4 space-y-3 text-sm">
            <div className="rounded-2xl bg-[#202c33] p-3 text-zinc-100">
              <p className="flex items-center gap-2 font-medium">
                <CalendarCheck className="size-4 text-[#25D366]" /> Booking confirmed
              </p>
              <p className="mt-1">
                Hi {name.slice(0, 30)}, your slot at {b.business} is {slot}. Location: {b.location}.
              </p>
            </div>
            <div className="rounded-2xl bg-[#202c33] p-3 text-zinc-100">
              <p className="flex items-center gap-2 font-medium">
                <Bell className="size-4 text-amber-300" /> Reminder (2 hours before)
              </p>
              <p className="mt-1">
                Reminder: your appointment is at {slot}. Reply 1 to confirm, 2 to reschedule.
              </p>
            </div>
            <p className="text-xs text-zinc-500">
              Preview only — no message was sent and no calendar entry was created.
            </p>
          </div>
        ) : (
          <p className="mt-4 text-sm text-zinc-500">
            Pick a slot and confirm to see the confirmation and reminder.
          </p>
        )}
      </div>
    </div>
  );
}

/* ---------------- Workflow automation (incl. API integration mock) ---------------- */
const FLOWS = [
  {
    id: "lead",
    label: "New lead from an ad",
    steps: [
      ["Trigger", "Lead form submitted on Facebook ad"],
      ["Data", "Name, phone, interest cleaned and checked for duplicates"],
      ["Decision", "Budget high? → mark as Hot lead"],
      ["Action", "Add to CRM + Google Sheet, alert sales on WhatsApp, send welcome message"],
      ["Result", "Lead contacted in under 1 minute"],
    ],
    api: {
      method: "POST",
      url: "/crm/leads (sample)",
      body: { name: "Ramesh (sample)", source: "facebook_ad", score: "hot" },
      res: { ok: true, id: "L-1042", assigned_to: "Sales team" },
    },
  },
  {
    id: "payment",
    label: "Payment received",
    steps: [
      ["Trigger", "Payment link paid"],
      ["Data", "Amount and invoice number matched"],
      ["Decision", "Full payment? → close the deal"],
      ["Action", "Send receipt, update CRM stage to Won, notify accounts"],
      ["Result", "Zero manual entry, instant receipt"],
    ],
    api: {
      method: "POST",
      url: "/invoices/INV-77/paid (sample)",
      body: { amount: 4500, method: "upi" },
      res: { ok: true, receipt: "RCPT-0077", stage: "Won" },
    },
  },
  {
    id: "review",
    label: "Service completed",
    steps: [
      ["Trigger", "Job marked done by staff"],
      ["Data", "Customer and service details pulled"],
      ["Decision", "First visit? → add to follow-up list"],
      ["Action", "Send thank-you + feedback request, schedule next-visit reminder"],
      ["Result", "More repeat customers"],
    ],
    api: {
      method: "GET",
      url: "/calendar/next-free-slot (sample)",
      body: null,
      res: { slot: "2026-12-20T11:00", staff: "Dr. Sample" },
    },
  },
] as const;

export function AutomationDemo() {
  const [flowId, setFlowId] = useState<string>(FLOWS[0].id);
  const [step, setStep] = useState(-1);
  const t = useRef<number | undefined>(undefined);
  const flow = FLOWS.find((f) => f.id === flowId)!;
  useEffect(() => () => window.clearInterval(t.current), []);
  const run = () => {
    window.clearInterval(t.current);
    setStep(0);
    let i = 0;
    t.current = window.setInterval(() => {
      i += 1;
      setStep(i);
      if (i >= flow.steps.length) window.clearInterval(t.current);
    }, 900);
  };
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_minmax(0,360px)]">
      <div className={card}>
        <div className="flex flex-wrap gap-2">
          {FLOWS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setFlowId(f.id);
                setStep(-1);
                window.clearInterval(t.current);
              }}
              aria-pressed={f.id === flowId}
              className={`rounded-full px-3 py-1.5 text-xs ${f.id === flowId ? "bg-accent-cyan text-canvas" : "border border-white/10 text-zinc-300"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <ol className="mt-5 space-y-2">
          {flow.steps.map(([k, v], i) => (
            <li
              key={k}
              className={`flex items-start gap-3 rounded-2xl p-3 transition ${i < step ? "bg-[#25D366]/10" : i === step ? "bg-accent-cyan/15 ring-1 ring-accent-cyan/40" : "bg-white/5 opacity-60"}`}
            >
              <CheckCircle2
                className={`mt-0.5 size-4 shrink-0 ${i < step ? "text-[#25D366]" : "text-zinc-500"}`}
              />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">{k}</p>
                <p className="text-sm">{v}</p>
              </div>
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={run}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-accent-blue px-5 py-2.5 text-sm font-semibold"
        >
          <Play className="size-4" /> {step >= 0 ? "Run again" : "Run workflow"}
        </button>
      </div>
      <div className={card}>
        <h2 className="text-base font-semibold">API integration (mock)</h2>
        <p className="mt-1 text-xs text-zinc-500">
          Sample request and response — no real system is called.
        </p>
        <pre className="mt-3 overflow-x-auto rounded-xl bg-black/40 p-3 text-[11px] leading-relaxed text-emerald-200">
          {`${flow.api.method} ${flow.api.url}
${flow.api.body ? JSON.stringify(flow.api.body, null, 2) : ""}

→ ${step >= flow.steps.length ? JSON.stringify(flow.api.res, null, 2) : "(run the workflow)"}`}
        </pre>
      </div>
    </div>
  );
}

/* ---------------- Website preview ---------------- */
export function WebsiteDemo({ b }: { b: Industry }) {
  const [name, setName] = useState(b.business.replace(" (sample)", ""));
  const [color, setColor] = useState(b.color);
  const [layout, setLayout] = useState<"classic" | "bold">("classic");
  useEffect(() => {
    setName(b.business.replace(" (sample)", ""));
    setColor(b.color);
  }, [b]);
  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      <div className={card}>
        <label className="block text-sm text-zinc-300">
          Business name
          <input
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 40))}
            className="mt-2 w-full rounded-xl bg-white/5 px-3 py-2 text-sm focus:outline-none"
          />
        </label>
        <label className="mt-4 block text-sm text-zinc-300">
          Brand colour
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="mt-2 block h-10 w-full cursor-pointer rounded-xl bg-transparent"
          />
        </label>
        <p className="mt-4 text-sm text-zinc-300">Layout</p>
        <div className="mt-2 flex gap-2">
          {(["classic", "bold"] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLayout(l)}
              aria-pressed={layout === l}
              className={`flex-1 rounded-xl px-3 py-2 text-xs capitalize ${layout === l ? "bg-accent-cyan text-canvas" : "bg-white/5 text-zinc-300"}`}
            >
              {l}
            </button>
          ))}
        </div>
        <p className="mt-4 text-xs text-zinc-500">
          Nothing is saved or published. A real site gets your own design, domain and content.
        </p>
      </div>
      <div className="overflow-hidden rounded-3xl border border-white/10 bg-white text-zinc-800">
        <div
          className="flex items-center justify-between px-6 py-4"
          style={
            layout === "bold"
              ? { background: color, color: "#fff" }
              : { borderBottom: "1px solid #eee" }
          }
        >
          <p className="font-bold" style={layout === "classic" ? { color } : undefined}>
            {b.emoji} {name || "Your Business"}
          </p>
          <div className="hidden gap-4 text-xs sm:flex">
            <span>Home</span>
            <span>Services</span>
            <span>Contact</span>
          </div>
        </div>
        <div
          className="px-6 py-10"
          style={layout === "bold" ? { background: `${color}14` } : undefined}
        >
          <h3 className="max-w-lg text-3xl font-bold leading-tight">
            {name || "Your Business"} — trusted {b.label.toLowerCase()} in{" "}
            {b.location.split(",")[0]}
          </h3>
          <p className="mt-3 text-sm text-zinc-500">{b.timings}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span
              className="rounded-full px-5 py-2.5 text-sm font-semibold text-white"
              style={{ background: color }}
            >
              Book now
            </span>
            <span className="rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white">
              WhatsApp us
            </span>
          </div>
        </div>
        <div className="grid gap-3 px-6 pb-8 sm:grid-cols-2">
          {b.services.map((s) => (
            <div key={s.name} className="rounded-2xl border p-4">
              <p className="font-semibold">{s.name}</p>
              <p className="text-sm" style={{ color }}>
                {s.price}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Facebook & Instagram automation ---------------- */
const COMMENTS = ["Price?", "Where is this?", "Timings please", "How to book?", "Interested 🙌"];

export function SocialDemo({ b }: { b: Industry }) {
  const [items, setItems] = useState<{ c: string; r: string }[]>([]);
  const [n, setN] = useState(0);
  useEffect(() => {
    setItems([]);
    setN(0);
  }, [b]);
  const simulate = () => {
    const c = COMMENTS[n % COMMENTS.length];
    const a = answer(c, b);
    setItems((x) => [
      ...x,
      { c, r: a.slots ? `${a.text} ${a.slots.slice(0, 2).join(", ")}` : a.text },
    ]);
    setN((v) => v + 1);
  };
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="overflow-hidden rounded-3xl border border-white/10 bg-white text-zinc-800">
        <div className="flex items-center gap-2 p-3">
          <span
            className="flex size-8 items-center justify-center rounded-full text-base"
            style={{ background: b.color }}
          >
            {b.emoji}
          </span>
          <p className="text-sm font-semibold">{b.business}</p>
        </div>
        <div
          className="flex aspect-[4/3] items-center justify-center p-6 text-center text-xl font-bold text-white"
          style={{ background: `linear-gradient(135deg, ${b.color}, #0f172a)` }}
        >
          {b.adHeadline}
        </div>
        <div className="flex gap-4 p-3 text-zinc-500">
          <Heart className="size-5" />
          <MessageCircle className="size-5" />
          <Send className="size-5" />
        </div>
        <div className="max-h-64 space-y-2 overflow-y-auto px-3 pb-3 text-sm" aria-live="polite">
          {items.map((it, i) => (
            <div key={i}>
              <p>
                <span className="font-semibold">customer_{i + 1}</span> {it.c}
              </p>
              <p className="ml-4 text-zinc-600">
                <span className="font-semibold">{b.business.split(" (")[0]}</span> Thanks! We've
                sent you a DM with details 📩
              </p>
            </div>
          ))}
        </div>
      </div>
      <div className={card}>
        <button
          type="button"
          onClick={simulate}
          className="inline-flex items-center gap-2 rounded-full bg-accent-blue px-5 py-2.5 text-sm font-semibold"
        >
          <ThumbsUp className="size-4" /> Simulate a new comment
        </button>
        <h2 className="mt-5 text-base font-semibold">Automatic DM sent</h2>
        <div className="mt-3 space-y-2 text-sm">
          {items.length === 0 && (
            <p className="text-zinc-500">
              Click the button to see a comment get a public reply and a private DM.
            </p>
          )}
          {items.slice(-3).map((it, i) => (
            <div key={i} className="rounded-2xl bg-white/5 p-3">
              <p className="text-xs text-zinc-500">DM reply to "{it.c}"</p>
              <p className="mt-1 whitespace-pre-line">{it.r}</p>
              <p className="mt-1 text-xs text-accent-cyan">
                → Continue on WhatsApp to book (button)
              </p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-zinc-500">
          Simulation — no Facebook or Instagram account is connected.
        </p>
      </div>
    </div>
  );
}

/* ---------------- AI advertising ---------------- */
export function AdsDemo({ b }: { b: Industry }) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="overflow-hidden rounded-3xl border border-white/10 bg-white text-zinc-800">
        <p className="p-3 text-xs text-zinc-500">
          <span className="font-semibold text-zinc-800">{b.business}</span> · Sponsored
        </p>
        <p className="px-3 pb-2 text-sm">{b.adText}</p>
        <div
          className="flex aspect-square items-center justify-center p-6 text-center text-2xl font-bold text-white"
          style={{ background: `linear-gradient(135deg, ${b.color}, #0f172a)` }}
        >
          {b.emoji}
          <br />
          {b.adHeadline}
        </div>
        <div className="flex items-center justify-between p-3">
          <p className="text-xs text-zinc-500">Feed ad preview</p>
          <span className="rounded-md bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-white">
            Send WhatsApp message
          </span>
        </div>
      </div>
      <div
        className="mx-auto flex aspect-[9/16] w-full max-w-[260px] flex-col justify-between rounded-3xl p-5 text-white shadow-xl"
        style={{ background: `linear-gradient(180deg, #0f172a, ${b.color})` }}
      >
        <p className="text-xs opacity-80">{b.business} · Sponsored</p>
        <p className="text-center text-2xl font-bold">{b.adHeadline}</p>
        <span className="mx-auto rounded-full bg-white px-4 py-2 text-xs font-semibold text-zinc-900">
          Chat now ↑
        </span>
      </div>
      <div className={card}>
        <h2 className="text-base font-semibold">Sample campaign plan</h2>
        <ul className="mt-3 space-y-1.5 text-sm text-zinc-300">
          <li>• Location: 5–8 km around {b.location.split(",")[0]}</li>
          <li>• Audience: adults 22–55 interested in {b.label.toLowerCase()} services</li>
          <li>• Goal: WhatsApp conversations</li>
          <li>• Flow: ad → WhatsApp → AI reply → booking → CRM</li>
          <li>• Report: weekly leads and cost per lead</li>
        </ul>
        <p className="mt-4 text-xs text-zinc-500">
          Preview only — no ad is created and no money is spent. Real campaigns use your own ad
          budget.
        </p>
      </div>
    </div>
  );
}
