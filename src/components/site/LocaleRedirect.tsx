import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { savedLang } from "@/i18n";
import { LOCALE_PATHS, type LocalePage } from "@/lib/seo";

/** On an English page: a visitor who explicitly chose Telugu/Hindi before goes to that URL.
 *  Never based on browser language or location, so search engines and new visitors are not redirected. */
export function LocaleRedirect({ page }: { page: LocalePage }) {
  const navigate = useNavigate();
  useEffect(() => {
    const l = savedLang();
    if (l && l !== "en")
      navigate({
        to: LOCALE_PATHS[page][l],
        hash: location.hash.slice(1) || undefined,
        replace: true,
      });
  }, [navigate, page]);
  return null;
}
