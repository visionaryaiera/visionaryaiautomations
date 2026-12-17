import { createFileRoute } from "@tanstack/react-router";
import { TermsPage } from "./terms";
import { LangContext } from "@/i18n";
import { localeHead } from "@/lib/seo";

export const Route = createFileRoute("/hi/terms")({
  head: () => localeHead("terms", "hi"),
  component: () => (
    <LangContext.Provider value="hi">
      <TermsPage />
    </LangContext.Provider>
  ),
});
