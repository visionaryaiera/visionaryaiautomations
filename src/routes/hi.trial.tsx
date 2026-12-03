import { createFileRoute } from "@tanstack/react-router";
import { TrialPage } from "./trial";
import { LangContext } from "@/i18n";
import { localeHead } from "@/lib/seo";

export const Route = createFileRoute("/hi/trial")({
  head: () => localeHead("trial", "hi"),
  component: () => (
    <LangContext.Provider value="hi">
      <TrialPage />
    </LangContext.Provider>
  ),
});
