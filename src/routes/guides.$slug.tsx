import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { getGuide, GUIDES } from "@/lib/guides";
import { GuideLayout, GuideIcon } from "@/components/guides/GuideLayout";
import { SITE } from "@/lib/seo";

export const Route = createFileRoute("/guides/$slug")({
  beforeLoad: ({ params }) => {
    if (!getGuide(params.slug)) throw notFound();
  },
  head: ({ params }) => {
    const g = getGuide(params.slug);
    if (!g) return {};
    const url = `${SITE}/guides/${g.slug}`;
    const title = g.seoTitle;
    return {
      meta: [
        { title },
        { name: "description", content: g.description },
        { property: "og:title", content: g.title },
        { property: "og:description", content: g.description },
        { property: "og:url", content: url },
        { property: "og:type", content: "article" },
        { property: "article:published_time", content: g.published },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Article",
                headline: g.title,
                description: g.description,
                datePublished: g.published,
                dateModified: g.published,
                mainEntityOfPage: url,
                inLanguage: "en-IN",
                author: { "@type": "Organization", name: "Visionary AI Automations", url: SITE },
                publisher: { "@id": `${SITE}/#business` },
              },
              {
                "@type": "FAQPage",
                mainEntity: g.faq.map((f) => ({
                  "@type": "Question",
                  name: f.q,
                  acceptedAnswer: { "@type": "Answer", text: f.a },
                })),
              },
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "Visionary AI Automations", item: `${SITE}/` },
                  { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE}/guides` },
                  { "@type": "ListItem", position: 3, name: g.title, item: url },
                ],
              },
            ],
          }),
        },
      ],
    };
  },
  component: GuidePage,
});

const anchor = (h: string) => h.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function GuidePage() {
  const { slug } = Route.useParams();
  const g = getGuide(slug)!;
  const more = GUIDES.filter((x) => x.slug !== g.slug);
  // Fixed format (no Intl): server and browser must render the exact same text, or React throws a hydration error.
  const [yy, mm, dd] = g.published.split("-").map(Number);
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const date = `${dd} ${MONTHS[mm - 1]} ${yy}`;
  const midway = Math.min(2, g.sections.length - 1);
  return (
    <GuideLayout>
      <article className="mx-auto max-w-3xl px-6 pt-12 pb-20 sm:pt-16">
        <Link to="/guides" className="text-xs uppercase tracking-widest text-accent-cyan">
          ← All guides
        </Link>
        <div className="mt-6 flex items-center gap-3">
          <span className="inline-flex size-10 items-center justify-center rounded-xl bg-accent-cyan/10 text-accent-cyan ring-1 ring-accent-cyan/20">
            <GuideIcon icon={g.icon} />
          </span>
          <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] uppercase tracking-widest text-zinc-400">
            {g.tag}
          </span>
        </div>
        <h1 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">{g.title}</h1>
        <p className="mt-4 text-sm text-zinc-500">
          {date} · {g.minutes} min read · Visionary AI Automations, Hyderabad
        </p>
        <p className="mt-8 text-lg leading-relaxed text-zinc-300">{g.intro}</p>

        {g.sections.length > 2 && (
          <nav aria-label="In this guide" className="mt-8 rounded-2xl border border-white/5 bg-surface p-5">
            <p className="text-xs uppercase tracking-widest text-zinc-500">In this guide</p>
            <ol className="mt-3 space-y-1.5 text-sm">
              {g.sections.map((s) => (
                <li key={s.h}>
                  <a href={`#${anchor(s.h)}`} className="text-zinc-300 hover:text-accent-cyan">
                    {s.h}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="mt-8 rounded-2xl border-l-4 border-[#25D366] bg-[#25D366]/5 p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#25D366]">Key takeaway</p>
          <p className="mt-2 text-zinc-200">{g.note}</p>
        </div>

        <div className="mt-10 space-y-10 text-zinc-300">
          {g.sections.map((s, i) => (
            <div key={s.h}>
              <section id={anchor(s.h)} className="scroll-mt-24">
                <h2 className="text-xl font-semibold text-white">{s.h}</h2>
                {s.p.map((p) => (
                  <p key={p} className="mt-3 leading-relaxed">
                    {p}
                  </p>
                ))}
                {s.list && (
                  <ul className="mt-4 space-y-2">
                    {s.list.map((l) => (
                      <li key={l} className="flex gap-2.5">
                        <span className="mt-0.5 text-accent-cyan">✓</span>
                        <span>{l}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
              {i === midway && (
                <aside className="mt-10 flex flex-col items-start gap-4 rounded-2xl border border-accent-cyan/20 bg-accent-cyan/5 p-6 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-zinc-300">
                    See it with your own business details – free for 3 days, no card needed.
                  </p>
                  <Link
                    to="/trial"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#20BF5B]"
                  >
                    <Sparkles className="size-4" /> Start free trial
                  </Link>
                </aside>
              )}
            </div>
          ))}
          <section>
            <h2 className="text-xl font-semibold text-white">Questions</h2>
            <div className="mt-4 space-y-3">
              {g.faq.map((f) => (
                <details key={f.q} className="rounded-2xl border border-white/5 bg-surface p-5">
                  <summary className="cursor-pointer text-sm font-medium text-neutral-100">{f.q}</summary>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-400">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          <a href={g.cta.to} className="rounded-2xl bg-[#25D366] p-6 text-white transition hover:bg-[#20BF5B]">
            <p className="text-xs uppercase tracking-widest text-white/80">Next step</p>
            <p className="mt-2 font-semibold">{g.cta.text} →</p>
          </a>
          <a href={g.related.to} className="rounded-2xl border border-white/10 bg-surface p-6 transition hover:border-accent-cyan/40">
            <p className="text-xs uppercase tracking-widest text-zinc-500">Related</p>
            <p className="mt-2 font-semibold text-white">{g.related.text} →</p>
          </a>
        </div>

        {more.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xs uppercase tracking-widest text-zinc-500">More guides</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {more.map((x) => (
                <Link
                  key={x.slug}
                  to="/guides/$slug"
                  params={{ slug: x.slug }}
                  className="flex gap-3 rounded-2xl border border-white/5 bg-surface p-5 transition hover:border-accent-cyan/40"
                >
                  <span className="text-accent-cyan"><GuideIcon icon={x.icon} className="size-4" /></span>
                  <span className="text-sm text-zinc-200">{x.title}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>
    </GuideLayout>
  );
}
