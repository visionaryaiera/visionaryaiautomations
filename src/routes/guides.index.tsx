import { createFileRoute, Link } from "@tanstack/react-router";
import { GUIDES } from "@/lib/guides";
import { SITE } from "@/lib/seo";

const TITLE = "Guides: WhatsApp AI & automation for businesses | Visionary AI";
const DESC =
  "Plain-language guides for business owners: WhatsApp Business API, AI appointment booking and what to check before buying a chatbot.";

export const Route = createFileRoute("/guides/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: `${SITE}/guides` },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: `${SITE}/guides` }],
  }),
  component: GuidesIndex,
});

function GuidesIndex() {
  return (
    <main className="min-h-screen bg-canvas text-neutral-100 font-sans">
      <div className="mx-auto max-w-3xl px-6 py-24">
        <Link to="/" className="text-xs uppercase tracking-widest text-accent-cyan">
          ← Back home
        </Link>
        <h1 className="mt-6 text-4xl font-semibold tracking-tight">Guides</h1>
        <p className="mt-4 text-zinc-400">
          Practical answers about WhatsApp AI, booking automation and choosing the right setup for
          your business.
        </p>
        <div className="mt-10 space-y-4">
          {GUIDES.map((g) => (
            <Link
              key={g.slug}
              to="/guides/$slug"
              params={{ slug: g.slug }}
              className="block rounded-2xl border border-white/10 bg-surface p-6 transition hover:border-accent-cyan/50"
            >
              <h2 className="text-lg font-semibold text-white">{g.title}</h2>
              <p className="mt-2 text-sm text-zinc-400">{g.description}</p>
              <p className="mt-3 text-xs text-zinc-500">{g.minutes} min read</p>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
