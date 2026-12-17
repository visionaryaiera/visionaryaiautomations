import { createFileRoute } from "@tanstack/react-router";
import { TermsPage } from "./terms";
import { LangContext } from "@/i18n";
import { localeHead } from "@/lib/seo";

export const Route = createFileRoute("/te/terms")({
  head: () => localeHead("terms", "te"),
  component: () => (
    <LangContext.Provider value="te">
      <TermsPage />
    </LangContext.Provider>
  ),
});
