import { createFileRoute } from "@tanstack/react-router";
import { PricingPage } from "./pricing";
import { LangContext } from "@/i18n";
import { localeHead } from "@/lib/seo";

export const Route = createFileRoute("/te/pricing")({
  head: () => localeHead("pricing", "te"),
  component: () => (
    <LangContext.Provider value="te">
      <PricingPage />
    </LangContext.Provider>
  ),
});
