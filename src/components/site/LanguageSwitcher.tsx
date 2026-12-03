import { Globe } from "lucide-react";
import { LANGS, setLang, useLang, type Lang } from "@/i18n";

/** Compact language picker (English · తెలుగు · हिन्दी). The choice is saved for the next visit. */
export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const lang = useLang();
  return (
    <label
      className={`inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-1 text-xs text-zinc-300 ${className}`}
    >
      <Globe className="size-3.5 shrink-0" aria-hidden="true" />
      <span className="sr-only">Language</span>
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value as Lang)}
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
