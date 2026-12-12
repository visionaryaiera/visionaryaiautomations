import { Link } from "@tanstack/react-router";
import { CalendarCheck } from "lucide-react";
import { useLang, useT } from "@/i18n";
import { LOCALE_PATHS } from "@/lib/seo";

/** Small link to the call booking page, in the page's language. */
export function BookCallLink({ className = "" }: { className?: string }) {
  const t = useT();
  const lang = useLang();
  return (
    <Link
      to={LOCALE_PATHS.book[lang]}
      className={`inline-flex items-center gap-2 py-1 text-sm font-medium text-accent-cyan underline-offset-4 hover:underline ${className}`}
    >
      <CalendarCheck className="size-4" /> {t("Or pick a time for a free 10-minute call")}
    </Link>
  );
}
