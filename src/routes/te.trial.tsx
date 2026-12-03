import { createFileRoute } from "@tanstack/react-router";
import { TrialPage } from "./trial";
import { LangContext } from "@/i18n";
import { localeHead } from "@/lib/seo";

export const Route = createFileRoute("/te/trial")({
  head: () => localeHead("trial", "te"),
  component: () => (
    <LangContext.Provider value="te">
      <TrialPage />
    </LangContext.Provider>
  ),
});
