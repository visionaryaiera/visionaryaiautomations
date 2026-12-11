import { createFileRoute, Link } from "@tanstack/react-router";
import { GUIDES } from "@/lib/guides";
import { GuideLayout, GuideIcon } from "@/components/guides/GuideLayout";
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
    <GuideLayout>
      <main className="mx-auto max-w-6xl px-6 pt-16 pb-20 sm:pt-24">
        <p className="text-xs font-medium uppercase tracking-widest text-accent-cyan">Guides</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          Practical answers for business owners
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
          WhatsApp AI, booking automation and how to choose the right setup – explained in plain words.
        </p>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {GUIDES.map((g) => (
            <Link
              key={g.slug}
              to="/guides/$slug"
              params={{ slug: g.slug }}
              className="group flex flex-col rounded-3xl border border-white/5 bg-surface p-6 transition hover:-translate-y-0.5 hover:border-accent-cyan/40"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-accent-cyan/10 text-accent-cyan ring-1 ring-accent-cyan/20">
                  <GuideIcon icon={g.icon} />
                </span>
                <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] uppercase tracking-widest text-zinc-400">
                  {g.tag}
                </span>
              </div>
              <h2 className="mt-5 text-lg font-semibold leading-snug text-white">{g.title}</h2>
              <p className="mt-3 flex-1 text-sm text-zinc-400">{g.description}</p>
              <p className="mt-5 text-xs text-zinc-500">
                {g.minutes} min read · <span className="text-accent-cyan group-hover:underline">Read guide →</span>
              </p>
            </Link>
          ))}
        </div>
      </main>
    </GuideLayout>
  );
}
