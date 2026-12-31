import { createFileRoute, Link } from "@tanstack/react-router";
import { Pricing } from "@/components/site/Pricing";
import { QuoteBuilder } from "@/components/site/QuoteBuilder";
import { GuideLinks } from "@/components/site/GuideLinks";
import { LanguageSwitcher } from "@/components/site/LanguageSwitcher";
import { LocaleRedirect } from "@/components/site/LocaleRedirect";
import { useLang, useT } from "@/i18n";
import { LOCALE_PATHS, localeLinks, pricingSchema } from "@/lib/seo";

const PAGE_URL = "https://www.visionaryaiautomations.com/pricing";
const TITLE = "Pricing & Quote Builder — Visionary AI Automations";
const DESC = "Transparent prices for WhatsApp AI agents, voice AI, AI websites and AI video ads in Hyderabad. Build an instant estimate and get a formal quotation on WhatsApp.";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: PAGE_URL },
      { property: "og:type", content: "website" },
    ],
    links: localeLinks("pricing", "en"),
    scripts: pricingSchema("en"),
  }),
  component: () => (
    <>
      <LocaleRedirect page="pricing" />
      <PricingPage />
    </>
  ),
});

export function PricingPage() {
  const t = useT(), lang = useLang();
  return (
    <main className="min-h-screen bg-canvas text-neutral-100 font-sans">
      <div className="mx-auto max-w-6xl px-6 pt-20">
        <Link to={LOCALE_PATHS.home[lang]} className="text-xs uppercase tracking-widest text-accent-cyan">← {t("Back to home")}</Link>
        <LanguageSwitcher className="float-right" />
        <h1 className="mt-6 text-4xl font-semibold tracking-tight">{t("Pricing")}</h1>
        <p className="mt-3 max-w-2xl text-zinc-400">{t("Clear starting prices, no hidden fees. Pick a package below, or build your own estimate.")}</p>
      </div>
      <div className="mx-auto max-w-6xl px-6 py-12" data-track-section="pricing"><Pricing /></div>
      <QuoteBuilder />
      <GuideLinks
        show={[
          "whatsapp-chatbot-price-in-india",
          "questions-before-buying-a-whatsapp-chatbot",
          "whatsapp-business-app-vs-api",
        ]}
      />
    </main>
  );
}
