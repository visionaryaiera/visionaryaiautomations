import { createFileRoute } from "@tanstack/react-router";
import { IndustryPage, INDUSTRIES } from "@/components/site/IndustryPage";
import { LangContext, translate } from "@/i18n";
import { localeHead } from "@/lib/seo";

const data = INDUSTRIES.coaching;

export const Route = createFileRoute("/hi/ai-chatbot-for-coaching-institutes-hyderabad")({
  head: () =>
    localeHead("coaching", "hi", {
      title: translate("hi", data.seoTitle),
      description: translate("hi", data.seoDescription),
    }, { name: data.seoTitle, description: data.seoDescription, faq: data.faq }),
  component: () => (
    <LangContext.Provider value="hi">
      <IndustryPage data={data} />
    </LangContext.Provider>
  ),
});
