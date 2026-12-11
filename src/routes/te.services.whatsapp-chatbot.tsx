import { createFileRoute } from "@tanstack/react-router";
import { ServicePage } from "@/components/site/ServicePage";
import { getServiceBySlug } from "@/lib/services";
import { LangContext, translate } from "@/i18n";
import { localeHead } from "@/lib/seo";

const service = getServiceBySlug("whatsapp-chatbot")!;

export const Route = createFileRoute("/te/services/whatsapp-chatbot")({
  head: () =>
    localeHead("whatsapp-chatbot", "te", {
      title: translate("te", service.seoTitle),
      description: translate("te", service.seoDescription),
    }, { name: service.name, description: service.seoDescription, faq: service.faq }),
  component: () => (
    <LangContext.Provider value="te">
      <ServicePage service={service} />
    </LangContext.Provider>
  ),
});
