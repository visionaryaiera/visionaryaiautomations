import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getGuide, GUIDES } from "@/lib/guides";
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

function GuidePage() {
  const { slug } = Route.useParams();
  const g = getGuide(slug)!;
  const more = GUIDES.filter((x) => x.slug !== g.slug);
  const date = new Date(g.published + "T00:00:00+05:30").toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return (
    <main className="min-h-screen bg-canvas text-neutral-100 font-sans">
      <article className="mx-auto max-w-3xl px-6 py-24">
        <Link to="/guides" className="text-xs uppercase tracking-widest text-accent-cyan">
          ← All guides
        </Link>
        <h1 className="mt-6 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{g.title}</h1>
        <p className="mt-4 text-sm text-zinc-500">
          {date} · {g.minutes} min read · Visionary AI Automations, Hyderabad
        </p>
        <p className="mt-8 text-lg text-zinc-300">{g.intro}</p>
        <div className="mt-10 space-y-10 text-zinc-300">
          {g.sections.map((s) => (
            <section key={s.h}>
              <h2 className="text-xl font-semibold text-white">{s.h}</h2>
              {s.p.map((p) => (
                <p key={p} className="mt-3 leading-relaxed">
                  {p}
                </p>
              ))}
              {s.list && (
                <ul className="mt-3 list-disc space-y-2 pl-5">
                  {s.list.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
          <section>
            <h2 className="text-xl font-semibold text-white">Questions</h2>
            {g.faq.map((f) => (
              <div key={f.q} className="mt-4">
                <h3 className="font-medium text-white">{f.q}</h3>
                <p className="mt-1 leading-relaxed">{f.a}</p>
              </div>
            ))}
          </section>
        </div>
        <div className="mt-12 rounded-2xl border border-accent-cyan/30 bg-accent-cyan/5 p-6">
          <p className="text-zinc-300">Want to see it working with your own business details?</p>
          <a
            href={g.cta.to}
            className="mt-4 inline-flex rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#20BF5B]"
          >
            {g.cta.text} →
          </a>
        </div>
        {more.length > 0 && (
          <div className="mt-12">
            <h2 className="text-sm uppercase tracking-widest text-zinc-500">More guides</h2>
            <ul className="mt-3 space-y-2">
              {more.map((x) => (
                <li key={x.slug}>
                  <Link to="/guides/$slug" params={{ slug: x.slug }} className="text-accent-cyan hover:underline">
                    {x.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </article>
    </main>
  );
}
