import { createFileRoute } from "@tanstack/react-router";
import { IndustryPage, INDUSTRIES } from "@/components/site/IndustryPage";
import { localeLinks, SITE, pageSchema } from "@/lib/seo";

const data = INDUSTRIES.coaching;
const url = `${SITE}/ai-chatbot-for-coaching-institutes-hyderabad`;

export const Route = createFileRoute("/ai-chatbot-for-coaching-institutes-hyderabad")({
  head: () => ({
    meta: [
      { title: data.seoTitle },
      { name: "description", content: data.seoDescription },
      { property: "og:title", content: data.seoTitle },
      { property: "og:description", content: data.seoDescription },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
    ],
    links: localeLinks("coaching", "en"),
    scripts: pageSchema("coaching", "en", { name: data.seoTitle, description: data.seoDescription, faq: data.faq }),
  }),
  component: () => <IndustryPage data={data} />,
});
