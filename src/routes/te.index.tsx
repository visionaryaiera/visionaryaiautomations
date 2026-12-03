import { createFileRoute } from "@tanstack/react-router";
import Landing from "@/components/site/Landing";
import { LangContext } from "@/i18n";
import { localeHead } from "@/lib/seo";

export const Route = createFileRoute("/te/")({
  head: () => localeHead("home", "te"),
  component: () => (
    <LangContext.Provider value="te">
      <Landing />
    </LangContext.Provider>
  ),
});
