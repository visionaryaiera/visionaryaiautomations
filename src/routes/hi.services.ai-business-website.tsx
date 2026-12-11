import { createFileRoute } from "@tanstack/react-router";
import { ServicePage } from "@/components/site/ServicePage";
import { getServiceBySlug } from "@/lib/services";
import { LangContext, translate } from "@/i18n";
import { localeHead } from "@/lib/seo";

const service = getServiceBySlug("ai-business-website")!;

export const Route = createFileRoute("/hi/services/ai-business-website")({
  head: () =>
    localeHead("ai-business-website", "hi", {
      title: translate("hi", service.seoTitle),
      description: translate("hi", service.seoDescription),
    }, { name: service.name, description: service.seoDescription, faq: service.faq }),
  component: () => (
    <LangContext.Provider value="hi">
      <ServicePage service={service} />
    </LangContext.Provider>
  ),
});
