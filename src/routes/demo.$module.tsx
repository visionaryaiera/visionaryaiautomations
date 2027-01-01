import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { lazy, Suspense, type ComponentType } from "react";
import { getDemoService } from "@/lib/demo/registry";
import { SITE_URL } from "@/lib/demo/flags";
import type { Industry } from "@/lib/demo/industries";
import { DemoShell, useIndustry } from "@/components/demo/DemoShell";

// One route serves every demo module (/demo/whatsapp, /demo/voice, …); each simulator is code-split.
type Sim = ComponentType<{ b: Industry }>;
const pick = <K extends string>(p: Promise<Record<K, unknown>>, k: K) =>
  p.then((m) => ({ default: m[k] as Sim }));
const SIMS: Record<string, Sim> = {
  whatsapp: lazy(() => pick(import("@/components/demo/ChatSim"), "WhatsAppSim")),
  chatbot: lazy(() => pick(import("@/components/demo/ChatSim"), "WebChatSim")),
  voice: lazy(() => pick(import("@/components/demo/VoiceDemo"), "VoiceDemo")),
  crm: lazy(() => pick(import("@/components/demo/CrmDemo"), "CrmDemo")),
  booking: lazy(() => pick(import("@/components/demo/MiniDemos"), "BookingDemo")),
  automation: lazy(() => pick(import("@/components/demo/MiniDemos"), "AutomationDemo")),
  website: lazy(() => pick(import("@/components/demo/MiniDemos"), "WebsiteDemo")),
  "social-media": lazy(() => pick(import("@/components/demo/MiniDemos"), "SocialDemo")),
  ads: lazy(() => pick(import("@/components/demo/MiniDemos"), "AdsDemo")),
};

export const Route = createFileRoute("/demo/$module")({
  beforeLoad: ({ params }) => {
    if (params.module === "social-media") throw redirect({ href: "/demo", statusCode: 301 }); // not offered any more
    if (!getDemoService(params.module) || !SIMS[params.module]) throw notFound();
  },
  head: ({ params }) => {
    const s = getDemoService(params.module);
    if (!s) return {};
    const title = `${s.name} — Free Interactive Demo | Visionary AI Automations`;
    const url = `${SITE_URL}${s.route}`;
    return {
      meta: [
        { title },
        { name: "description", content: s.description },
        { property: "og:title", content: title },
        { property: "og:description", content: s.description },
        { property: "og:url", content: url },
        { property: "og:type", content: "website" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: s.description },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: DemoModulePage,
});

function DemoModulePage() {
  const { module } = Route.useParams();
  const service = getDemoService(module)!;
  const Sim = SIMS[module];
  const [industry, setIndustry] = useIndustry();
  return (
    <DemoShell service={service} industry={industry} onIndustry={setIndustry}>
      <Suspense
        fallback={
          <div
            className="h-[420px] animate-pulse rounded-3xl bg-surface"
            aria-label="Loading demo"
          />
        }
      >
        <Sim b={industry} />
      </Suspense>
    </DemoShell>
  );
}
