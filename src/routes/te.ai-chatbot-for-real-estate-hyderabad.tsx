import { createFileRoute } from "@tanstack/react-router";
import { IndustryPage, INDUSTRIES } from "@/components/site/IndustryPage";
import { LangContext, translate } from "@/i18n";
import { localeHead } from "@/lib/seo";

const data = INDUSTRIES.realestate;

export const Route = createFileRoute("/te/ai-chatbot-for-real-estate-hyderabad")({
  head: () =>
    localeHead("realestate", "te", {
      title: translate("te", data.seoTitle),
      description: translate("te", data.seoDescription),
    }, { name: data.seoTitle, description: data.seoDescription, faq: data.faq }),
  component: () => (
    <LangContext.Provider value="te">
      <IndustryPage data={data} />
    </LangContext.Provider>
  ),
});
