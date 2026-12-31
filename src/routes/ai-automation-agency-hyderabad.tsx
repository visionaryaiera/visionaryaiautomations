import { createFileRoute } from "@tanstack/react-router";
import { IndustryPage, INDUSTRIES } from "@/components/site/IndustryPage";
import { localeLinks, SITE, pageSchema } from "@/lib/seo";

const data = INDUSTRIES.agency;
const url = `${SITE}/ai-automation-agency-hyderabad`;

export const Route = createFileRoute("/ai-automation-agency-hyderabad")({
  head: () => ({
    meta: [
      { title: data.seoTitle },
      { name: "description", content: data.seoDescription },
      { property: "og:title", content: data.seoTitle },
      { property: "og:description", content: data.seoDescription },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
    ],
    links: localeLinks("agency", "en"),
    scripts: pageSchema("agency", "en", { name: data.seoTitle, description: data.seoDescription, faq: data.faq }),
  }),
  component: () => <IndustryPage data={data} />,
});
