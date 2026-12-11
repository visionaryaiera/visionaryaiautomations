import { createFileRoute } from "@tanstack/react-router";
import { ServicePage } from "@/components/site/ServicePage";
import { getServiceBySlug } from "@/lib/services";
import { localeLinks, pageSchema, SITE } from "@/lib/seo";

const service = getServiceBySlug("ai-business-website")!;

export const Route = createFileRoute("/services/ai-business-website")({
  head: () => ({
    meta: [
      { title: service.seoTitle },
      { name: "description", content: service.seoDescription },
      { property: "og:title", content: service.seoTitle },
      { property: "og:description", content: service.seoDescription },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: service.seoTitle },
      { name: "twitter:description", content: service.seoDescription },
      { property: "og:url", content: `${SITE}/services/ai-business-website` },
    ],
    links: localeLinks("ai-business-website", "en"),
    scripts: pageSchema("ai-business-website", "en", { name: service.name, description: service.seoDescription, faq: service.faq }),
  }),
  component: () => <ServicePage service={service} />,
});
