import { createFileRoute } from "@tanstack/react-router";
import Landing from "@/components/site/Landing";
import { LangContext } from "@/i18n";
import { localeHead } from "@/lib/seo";

export const Route = createFileRoute("/hi/")({
  head: () => localeHead("home", "hi"),
  component: () => (
    <LangContext.Provider value="hi">
      <Landing />
    </LangContext.Provider>
  ),
});
