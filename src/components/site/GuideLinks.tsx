import { getGuide } from "@/lib/guides";
import { useLang, useT } from "@/i18n";

/** A few matching guides (English articles) under a page. `show` = guide slugs, in order. */
export function GuideLinks({ show }: { show: string[] }) {
  const t = useT(),
    lang = useLang();
  const list = show.map(getGuide).filter((g) => !!g);
  if (!list.length) return null;
  return (
    <section className="mx-auto max-w-6xl px-6 py-12">
      <h2 className="text-3xl font-semibold tracking-tight text-white">
        {t("Guides for business owners")}
      </h2>
      <ul className="mt-8 grid gap-4 sm:grid-cols-3">
        {list.map((g) => (
          <li key={g.slug}>
            <a
              href={`/guides/${g.slug}`}
              className="group flex h-full flex-col justify-between rounded-2xl border border-white/5 bg-surface p-5 transition hover:border-accent-cyan/40"
            >
              <span lang="en" className="text-sm font-medium leading-snug text-neutral-100">
                {g.title}
              </span>
              <span className="mt-4 text-xs text-zinc-400">
                {lang === "en" ? "" : t("In English") + " · "}
                <span className="text-accent-cyan group-hover:underline">{t("Read guide")} →</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
