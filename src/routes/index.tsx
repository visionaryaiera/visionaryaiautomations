import { createFileRoute } from "@tanstack/react-router";
import Landing from "@/components/site/Landing";
import { LocaleRedirect } from "@/components/site/LocaleRedirect";
import { localeLinks } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [{ property: "og:url", content: "https://www.visionaryaiautomations.com/" }],
    links: localeLinks("home", "en"),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": "https://www.visionaryaiautomations.com/#website",
          name: "Visionary AI Automations",
          alternateName: "Visionary AI",
          url: "https://www.visionaryaiautomations.com/",
          publisher: { "@id": "https://www.visionaryaiautomations.com/#business" },
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          "@id": "https://www.visionaryaiautomations.com/#business",
          name: "Visionary AI Automations",
          description:
            "Hyderabad-based AI automation agency: WhatsApp & website AI chatbots, AI voice agents, appointment booking automation, CRM, n8n workflows, websites and video.",
          url: "https://www.visionaryaiautomations.com/",
          logo: "https://www.visionaryaiautomations.com/logo-mark.png",
          image: "https://www.visionaryaiautomations.com/social-card.png",
          telephone: "+91-9491071248",
          priceRange: "₹₹",
          address: {
            "@type": "PostalAddress",
            streetAddress: "MBD Complex, HMT Nagar, Nacharam",
            addressLocality: "Hyderabad",
            addressRegion: "Telangana",
            postalCode: "500076",
            addressCountry: "IN",
          },
          areaServed: [
            { "@type": "State", name: "Telangana" },
            { "@type": "State", name: "Andhra Pradesh" },
          ],
          openingHoursSpecification: [
            {
              "@type": "OpeningHoursSpecification",
              dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
              opens: "07:00",
              closes: "19:00",
            },
          ],
          availableLanguage: ["en", "te", "hi"],
          sameAs: ["https://www.linkedin.com/company/145492277/"],
        }),
      },
    ],
  }),
  component: () => (
    <>
      <LocaleRedirect page="home" />
      <Landing />
    </>
  ),
});
