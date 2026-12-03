import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import { DEMO_SERVICES } from "@/lib/demo/registry";
import { SITE_URL } from "@/lib/demo/flags";
import { captureAttribution, trackDemo } from "@/lib/demo/attribution";
import { ShareBar } from "@/components/demo/ShareBar";
import { SimBadge } from "@/components/demo/DemoShell";

const TITLE = "Free Interactive AI Demos — WhatsApp, Voice, CRM & more | Visionary AI Automations";
const DESC =
  "Try our AI services in your browser, free and without sign-up: WhatsApp chatbot, voice agent, website chatbot, booking, CRM, automation, websites, social media and ads.";

export const Route = createFileRoute("/demo/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: `${SITE_URL}/demo` },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/demo` }],
  }),
  component: DemoHub,
});

function DemoHub() {
  useEffect(() => {
    captureAttribution();
    trackDemo("demo_view", { demo: "hub" });
  }, []);
  const live = DEMO_SERVICES.filter((s) => s.status === "available");
  return (
    <main className="min-h-screen bg-canvas px-4 pb-28 pt-10 text-neutral-100 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-neutral-100"
        >
          <ArrowLeft className="size-4" /> Back to home
        </Link>
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-accent-cyan">
              Free · No sign-up · Works on mobile
            </p>
            <h1 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-5xl">
              See our AI work for <span className="text-accent-cyan">your kind of business</span>
            </h1>
            <p className="mt-4 max-w-2xl text-zinc-400">
              Pick a service, choose a sample business (clinic, real estate, restaurant, salon,
              coaching or retail) and try it yourself. When you're ready, start a 3-day trial
              trained on your own business.
            </p>
            <div className="mt-4">
              <SimBadge />
            </div>
          </div>
          <ShareBar path="/demo" title="Free AI demos by Visionary AI Automations" />
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {live.map((s) => (
            <Link
              key={s.id}
              to="/demo/$module"
              params={{ module: s.id }}
              className="group flex flex-col rounded-3xl border border-white/5 bg-surface p-6 transition hover:border-accent-cyan/40"
            >
              <span className="text-3xl" aria-hidden>
                {s.emoji}
              </span>
              <h2 className="mt-3 text-lg font-semibold">{s.name}</h2>
              <p className="mt-1 flex-1 text-sm text-zinc-400">{s.description}</p>
              <ul className="mt-3 space-y-1 text-xs text-zinc-300">
                {s.benefits.map((x) => (
                  <li key={x}>✓ {x}</li>
                ))}
              </ul>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent-cyan">
                Try the demo{" "}
                <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-start gap-4 rounded-3xl border border-[#25D366]/30 bg-[#25D366]/10 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold">Test it with your own business</h2>
            <p className="mt-1 text-sm text-zinc-300">
              3-day free trial: a WhatsApp AI assistant that knows your services, prices and FAQs.
              No card needed.
            </p>
          </div>
          <Link
            to="/trial"
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white hover:bg-[#20BF5B]"
          >
            Start 3-day free trial
          </Link>
        </div>
        <p className="mt-6 flex items-start gap-2 text-xs text-zinc-500">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" />
          These demos run entirely in your browser with fictional sample businesses. No messages,
          calls, bookings or payments are made, and nothing you type is sent to our servers.
        </p>
      </div>
    </main>
  );
}
