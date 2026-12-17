import { createFileRoute } from "@tanstack/react-router";
import { PricingPage } from "./pricing";
import { LangContext } from "@/i18n";
import { localeHead } from "@/lib/seo";

export const Route = createFileRoute("/hi/pricing")({
  head: () => localeHead("pricing", "hi"),
  component: () => (
    <LangContext.Provider value="hi">
      <PricingPage />
    </LangContext.Provider>
  ),
});
