import { createFileRoute } from "@tanstack/react-router";
import { IndustryPage, INDUSTRIES } from "@/components/site/IndustryPage";
import { localeLinks, SITE } from "@/lib/seo";

const data = INDUSTRIES.clinics;
const url = `${SITE}/ai-chatbot-for-clinics-hyderabad`;

export const Route = createFileRoute("/ai-chatbot-for-clinics-hyderabad")({
  head: () => ({
    meta: [
      { title: data.seoTitle },
      { name: "description", content: data.seoDescription },
      { property: "og:title", content: data.seoTitle },
      { property: "og:description", content: data.seoDescription },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
    ],
    links: localeLinks("clinics", "en"),
  }),
  component: () => <IndustryPage data={data} />,
});
