import { createFileRoute } from "@tanstack/react-router";
import { IndustryPage, INDUSTRIES } from "@/components/site/IndustryPage";
import { LangContext, translate } from "@/i18n";
import { localeHead } from "@/lib/seo";

const data = INDUSTRIES.clinics;

export const Route = createFileRoute("/te/ai-chatbot-for-clinics-hyderabad")({
  head: () =>
    localeHead("clinics", "te", {
      title: translate("te", data.seoTitle),
      description: translate("te", data.seoDescription),
    }, { name: data.seoTitle, description: data.seoDescription, faq: data.faq }),
  component: () => (
    <LangContext.Provider value="te">
      <IndustryPage data={data} />
    </LangContext.Provider>
  ),
});
