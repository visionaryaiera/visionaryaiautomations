import { Globe } from "lucide-react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { LANGS, setLang, useLang, type Lang } from "@/i18n";
import { LOCALE_PATHS, pageOf } from "@/lib/seo";

/** Compact language picker (English · తెలుగు · हिन्दी). The choice is saved for the next visit.
 *  On pages with locale URLs it moves to /te or /hi (indexable); elsewhere it switches in place. */
export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const lang = useLang();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const change = (l: Lang) => {
    setLang(l);
    const here = pageOf(pathname);
    if (here && here.lang !== l) navigate({ to: LOCALE_PATHS[here.page][l] });
  };
  return (
    <label
      className={`inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-1 text-xs text-zinc-300 ${className}`}
    >
      <Globe className="size-3.5 shrink-0" aria-hidden="true" />
      <span className="sr-only">Language</span>
      <select
        value={lang}
        onChange={(e) => change(e.target.value as Lang)}
        className="cursor-pointer bg-transparent text-xs text-zinc-200 outline-none [&>option]:bg-canvas"
        aria-label="Language / భాష / भाषा"
      >
        {LANGS.map((l) => (
          <option key={l.code} value={l.code}>
            {l.label}
          </option>
        ))}
      </select>
    </label>
  );
}
