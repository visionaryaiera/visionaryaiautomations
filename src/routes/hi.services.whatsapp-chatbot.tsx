import { createFileRoute } from "@tanstack/react-router";
import { ServicePage } from "@/components/site/ServicePage";
import { getServiceBySlug } from "@/lib/services";
import { LangContext, translate } from "@/i18n";
import { localeHead } from "@/lib/seo";

const service = getServiceBySlug("whatsapp-chatbot")!;

export const Route = createFileRoute("/hi/services/whatsapp-chatbot")({
  head: () =>
    localeHead("whatsapp-chatbot", "hi", {
      title: translate("hi", service.seoTitle),
      description: translate("hi", service.seoDescription),
    }, { name: service.name, description: service.seoDescription, faq: service.faq }),
  component: () => (
    <LangContext.Provider value="hi">
      <ServicePage service={service} />
    </LangContext.Provider>
  ),
});
