import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Clock,
  Copy,
  MessageCircle,
  Rocket,
  Users,
  CalendarCheck,
  Zap,
  Check,
} from "lucide-react";
import { DEMO_SERVICES } from "@/lib/demo/registry";
import { WHATSAPP_BASE } from "@/lib/whatsapp";

const API = "https://api.visionaryaiautomations.com/api/trial/me";

export const Route = createFileRoute("/my-trial")({
  head: () => ({
    meta: [
      { title: "My trial dashboard — Visionary AI Automations" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "referrer", content: "no-referrer" },
    ],
  }),
  component: MyTrial,
});

type Trial = {
  business_name: string;
  industry: string | null;
  status: "active" | "expired" | "converted" | "cancelled";
  starts_at: string;
  ends_at: string;
  verified: boolean;
  code: string;
  share_link: string;
  stats: { messages: number; testers: number; leads: number; avg_reply_sec: number | null };
  ai?: { used: number; limit: number };
  learning?: { learned: number; pending: { n: number; q: string }[] };
};

// Map the trial's free-text industry to the closest sample demo.
function demoIndustry(industry: string | null): string {
  const s = (industry || "").toLowerCase();
  if (/clinic|dental|doctor|hospital|health|physio|diagnos/.test(s)) return "clinic";
  if (/real|property|estate|builder|plot|flat/.test(s)) return "realestate";
  if (/restaurant|food|cafe|hotel|bakery|catering/.test(s)) return "restaurant";
  if (/salon|spa|beauty|parlour|parlor|makeup/.test(s)) return "salon";
  if (/coach|tuition|school|academy|institute|class|training/.test(s)) return "coaching";
  if (/shop|store|retail|fashion|boutique|mart|garment/.test(s)) return "retail";
  return "clinic";
}

function remaining(ends: string, now: number) {
  const ms = new Date(ends).getTime() - now;
  if (ms <= 0) return "Ended";
  const h = Math.floor(ms / 3600_000);
  const m = Math.floor((ms % 3600_000) / 60_000);
  return h >= 24 ? `${Math.floor(h / 24)}d ${h % 24}h left` : `${h}h ${m}m left`;
}

const fmt = (d: string) =>
  new Date(d).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });

function MyTrial() {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");
  const [trial, setTrial] = useState<Trial | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Token arrives in the URL fragment; move it out of the address bar (keeps it out of analytics,
    // screenshots and shared URLs) and keep it only for this browser tab.
    let token = new URLSearchParams(window.location.hash.slice(1)).get("t");
    if (token) {
      try {
        sessionStorage.setItem("vaa_trial_t", token);
      } catch {
        /* storage blocked — still works for this load */
      }
      window.history.replaceState(window.history.state, "", window.location.pathname);
    } else {
      try {
        token = sessionStorage.getItem("vaa_trial_t");
      } catch {
        token = null;
      }
    }
    if (!token) {
      setError("Open this page from the dashboard link we sent you on WhatsApp.");
      setState("error");
      return;
    }
    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ t: token }),
    })
      .then(async (r) => {
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !j.trial)
          throw new Error(j.error || "Couldn't load your trial. Please try again.");
        setTrial(j.trial);
        setState("ready");
      })
      .catch((e: unknown) => {
        setError(
          (e instanceof Error && e.message) || "Couldn't load your trial. Please try again.",
        );
        setState("error");
      });
    const t = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(t);
  }, []);

  const card = "rounded-3xl border border-white/5 bg-surface p-6";
  const wa = (text: string) => `${WHATSAPP_BASE}?text=${encodeURIComponent(text)}`;

  return (
    <main className="min-h-screen bg-canvas px-4 pb-28 pt-10 text-neutral-100 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-neutral-100"
        >
          <ArrowLeft className="size-4" /> Home
        </Link>

        {state === "loading" && (
          <div className="mt-10 space-y-4" aria-label="Loading your trial">
            <div className="h-10 w-2/3 animate-pulse rounded-xl bg-surface" />
            <div className="h-32 animate-pulse rounded-3xl bg-surface" />
          </div>
        )}

        {state === "error" && (
          <div className={`${card} mt-10 max-w-xl`}>
            <h1 className="text-2xl font-semibold">We couldn't open your dashboard</h1>
            <p className="mt-2 text-sm text-zinc-400">{error}</p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <a
                href={wa("Hi, I need my trial dashboard link")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-white"
              >
                <MessageCircle className="size-4" /> Message us on WhatsApp
              </a>
              <Link
                to="/trial"
                className="inline-flex items-center justify-center rounded-full border border-white/10 px-5 py-3 text-sm"
              >
                Start a free trial
              </Link>
            </div>
          </div>
        )}

        {state === "ready" && trial && (
          <>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-accent-cyan">
                  Private trial dashboard
                </p>
                <h1 className="mt-2 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
                  {trial.business_name}
                </h1>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <span
                    className={`rounded-full px-2.5 py-1 font-medium ${
                      trial.status === "active"
                        ? "bg-[#25D366]/15 text-[#25D366]"
                        : "bg-rose-500/15 text-rose-300"
                    }`}
                  >
                    {trial.status === "active"
                      ? "Active"
                      : trial.status === "converted"
                        ? "Live customer"
                        : "Trial ended"}
                  </span>
                  {trial.verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-accent-cyan/10 px-2.5 py-1 text-accent-cyan">
                      <BadgeCheck className="size-3.5" /> Verified on WhatsApp
                    </span>
                  )}
                  <span className="rounded-full bg-white/5 px-2.5 py-1 font-mono text-zinc-300">
                    {trial.code}
                  </span>
                </div>
              </div>
              <div className="text-sm text-zinc-400">
                <p className="flex items-center gap-2 text-lg font-semibold text-white">
                  <Clock className="size-4 text-accent-cyan" /> {remaining(trial.ends_at, now)}
                </p>
                <p>Started {fmt(trial.starts_at)}</p>
                <p>Ends {fmt(trial.ends_at)}</p>
                {!trial.verified && trial.status === "active" && (
                  <p className="mt-1 text-xs text-zinc-500">
                    Your 72 hours restart when you send your code from your registered WhatsApp
                    number.
                  </p>
                )}
              </div>
            </div>

            {trial.status !== "active" && (
              <div className="mt-6 rounded-3xl border border-amber-400/30 bg-amber-400/10 p-6">
                <h2 className="text-lg font-semibold">Your 3-day trial has ended</h2>
                <p className="mt-1 text-sm text-zinc-300">
                  Like what you saw? We can make this assistant live on your own WhatsApp number.
                </p>
                <a
                  href={wa(`GO LIVE – ${trial.business_name} (${trial.code})`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-white"
                >
                  <Rocket className="size-4" /> Go live
                </a>
              </div>
            )}

            <div className="mt-6 grid gap-3 sm:grid-cols-4">
              {[
                { icon: MessageCircle, label: "Messages answered", value: trial.stats.messages },
                { icon: Users, label: "People who tested", value: trial.stats.testers },
                { icon: CalendarCheck, label: "Leads / bookings", value: trial.stats.leads },
                {
                  icon: Zap,
                  label: "Avg. reply time",
                  value: trial.stats.avg_reply_sec != null ? `${trial.stats.avg_reply_sec}s` : "–",
                },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-white/5 bg-surface p-4">
                  <s.icon className="size-4 text-accent-cyan" />
                  <p className="mt-2 text-2xl font-semibold">{s.value}</p>
                  <p className="text-xs text-zinc-500">{s.label}</p>
                </div>
              ))}
            </div>

            {trial.ai && trial.status === "active" && (
              <div className="mt-3 rounded-2xl border border-white/5 bg-surface p-4">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>
                    Smart AI replies used (simple questions are answered instantly and don't count)
                  </span>
                  <span className="font-medium text-zinc-200">
                    {trial.ai.used} / {trial.ai.limit}
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-accent-cyan"
                    style={{
                      width: `${Math.min(100, (trial.ai.used / Math.max(1, trial.ai.limit)) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {trial.learning && trial.status === "active" && (
              <div className="mt-3 rounded-2xl border border-white/5 bg-surface p-4 text-sm">
                <p className="font-medium text-zinc-200">
                  🧠 Your AI learned {trial.learning.learned} answer
                  {trial.learning.learned === 1 ? "" : "s"} from you
                </p>
                {trial.learning.pending.length > 0 ? (
                  <>
                    <p className="mt-2 text-zinc-400">Questions it couldn't answer yet:</p>
                    <ol className="mt-1 list-inside list-decimal text-zinc-300">
                      {trial.learning.pending.map((p) => (
                        <li key={p.n} value={p.n}>
                          {p.q}
                        </li>
                      ))}
                    </ol>
                    <p className="mt-2 text-xs text-zinc-400">
                      Teach it on WhatsApp: send{" "}
                      <b>TEACH {trial.learning.pending[0].n} your answer</b>. Send <b>TAUGHT</b> to
                      see what it learned, <b>UNTEACH 1</b> to remove one.
                    </p>
                  </>
                ) : (
                  <p className="mt-1 text-xs text-zinc-400">
                    When your AI doesn't know something, we'll ask you on WhatsApp. Reply{" "}
                    <b>TEACH</b> with the answer and it learns instantly.
                  </p>
                )}
              </div>
            )}

            {trial.status === "active" && (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className={card}>
                  <h2 className="text-lg font-semibold">Test your WhatsApp assistant</h2>
                  <p className="mt-1 text-sm text-zinc-400">
                    Open WhatsApp, send your code and chat like a customer. Share the same link with
                    your staff and friends — every tester counts in your stats.
                  </p>
                  <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <a
                      href={trial.share_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-white"
                    >
                      <MessageCircle className="size-4" /> Open on WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        navigator.clipboard?.writeText(trial.share_link).then(() => {
                          setCopied(true);
                          setTimeout(() => setCopied(false), 1800);
                        })
                      }
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 px-5 py-3 text-sm"
                    >
                      {copied ? (
                        <Check className="size-4 text-[#25D366]" />
                      ) : (
                        <Copy className="size-4" />
                      )}
                      {copied ? "Copied" : "Copy tester link"}
                    </button>
                  </div>
                </div>
                <div className={card}>
                  <h2 className="text-lg font-semibold">Ready for the real thing?</h2>
                  <p className="mt-1 text-sm text-zinc-400">
                    Go live on your own number, or ask for a live demo with your team on a call.
                  </p>
                  <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <a
                      href={wa(`GO LIVE – ${trial.business_name} (${trial.code})`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-accent-blue px-5 py-3 text-sm font-semibold"
                    >
                      <Rocket className="size-4" /> Go live
                    </a>
                    <a
                      href={wa(`I'd like a live demo for ${trial.business_name} (${trial.code})`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center rounded-full border border-white/10 px-5 py-3 text-sm"
                    >
                      Request live demo
                    </a>
                  </div>
                </div>
              </div>
            )}

            <section className="mt-8">
              <h2 className="text-lg font-semibold">Explore more services</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Interactive demos with a sample business like yours (simulations).
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {DEMO_SERVICES.filter((s) => s.status === "available").map((s) => (
                  <a
                    key={s.id}
                    href={`${s.route}?industry=${demoIndustry(trial.industry)}`}
                    className="rounded-2xl border border-white/5 bg-surface p-4 text-sm transition hover:border-accent-cyan/40"
                  >
                    <span aria-hidden>{s.emoji}</span> <span className="font-medium">{s.name}</span>
                  </a>
                ))}
              </div>
            </section>

            <p className="mt-8 text-xs text-zinc-500">
              This page is private to you — please don't share the link. Need help? Message us on
              WhatsApp.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
