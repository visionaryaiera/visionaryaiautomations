import { createFileRoute } from "@tanstack/react-router";
import { PricingPage } from "./pricing";
import { LangContext } from "@/i18n";
import { localeHead, pricingSchema } from "@/lib/seo";

export const Route = createFileRoute("/hi/pricing")({
  head: () => ({ ...localeHead("pricing", "hi"), scripts: pricingSchema("hi") }),
  component: () => (
    <LangContext.Provider value="hi">
      <PricingPage />
    </LangContext.Provider>
  ),
});
