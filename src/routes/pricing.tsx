import { createFileRoute, Link } from "@tanstack/react-router";
import { Pricing } from "@/components/site/Pricing";
import { QuoteBuilder } from "@/components/site/QuoteBuilder";

const PAGE_URL = "https://www.visionaryaiautomations.com/pricing";
const TITLE = "Pricing & Quote Builder — Visionary AI Automations";
const DESC = "Transparent prices for WhatsApp AI agents, voice AI, AI websites and AI video ads in Hyderabad. Build an instant estimate and get a formal quotation on WhatsApp.";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: PAGE_URL },
    ],
    links: [{ rel: "canonical", href: PAGE_URL }],
  }),
  component: PricingPage,
});

function PricingPage() {
  return (
    <main className="min-h-screen bg-canvas text-neutral-100 font-sans">
      <div className="mx-auto max-w-6xl px-6 pt-20">
        <Link to="/" className="text-xs uppercase tracking-widest text-accent-cyan">← Back home</Link>
        <h1 className="mt-6 text-4xl font-semibold tracking-tight">Pricing</h1>
        <p className="mt-3 max-w-2xl text-zinc-400">Clear starting prices, no hidden fees. Pick a package below, or build your own estimate.</p>
      </div>
      <div className="mx-auto max-w-6xl px-6 py-12"><Pricing /></div>
      <QuoteBuilder />
    </main>
  );
}
