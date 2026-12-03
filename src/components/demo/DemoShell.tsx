import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, FlaskConical, Lock } from "lucide-react";
import { INDUSTRIES, getIndustry, type Industry } from "@/lib/demo/industries";
import { MODE_LABEL, type DemoService } from "@/lib/demo/registry";
import { captureAttribution, trackDemo } from "@/lib/demo/attribution";
import { buildWhatsAppUrl, trackWhatsAppClick } from "@/lib/whatsapp";
import { ShareBar } from "./ShareBar";

/** Industry chosen via ?industry= (shareable, no personal data). */
export function useIndustry(): [Industry, (id: string) => void] {
  const [id, setId] = useState<string>("clinic");
  useEffect(() => {
    setId(getIndustry(new URLSearchParams(window.location.search).get("industry")).id);
  }, []);
  const set = (next: string) => {
    setId(next);
    const u = new URL(window.location.href);
    u.searchParams.set("industry", next);
    window.history.replaceState(window.history.state, "", u);
  };
  return [getIndustry(id), set];
}

export function SimBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-[11px] font-medium text-amber-300">
      <FlaskConical className="size-3" /> Simulation · sample data · nothing is sent
    </span>
  );
}

export function DemoShell({
  service,
  industry,
  onIndustry,
  children,
}: {
  service: DemoService;
  industry: Industry;
  onIndustry: (id: string) => void;
  children: ReactNode;
}) {
  useEffect(() => {
    captureAttribution();
    trackDemo("demo_view", { demo: service.id });
  }, [service.id]);

  return (
    <main className="min-h-screen bg-canvas px-4 pb-28 pt-10 text-neutral-100 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/demo"
          className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-neutral-100"
        >
          <ArrowLeft className="size-4" /> All demos
        </Link>

        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <SimBadge />
            <h1 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              {service.emoji} {service.name}
            </h1>
            <p className="mt-2 max-w-2xl text-zinc-400">{service.description}</p>
          </div>
          <ShareBar path={service.route} title={`${service.name} demo`} />
        </div>

        <div
          className="mt-6 flex flex-wrap items-center gap-2"
          role="radiogroup"
          aria-label="Sample business type"
        >
          <span className="mr-1 text-xs text-zinc-500">Sample business:</span>
          {INDUSTRIES.map((i) => (
            <button
              key={i.id}
              type="button"
              role="radio"
              aria-checked={i.id === industry.id}
              onClick={() => onIndustry(i.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                i.id === industry.id
                  ? "bg-accent-cyan text-canvas"
                  : "border border-white/10 bg-white/5 text-zinc-300 hover:text-white"
              }`}
            >
              {i.emoji} {i.label}
            </button>
          ))}
        </div>

        <section className="mt-6">{children}</section>

        <section className="mt-10 grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-white/5 bg-surface p-6">
            <h2 className="text-lg font-semibold">Want this for your business?</h2>
            <p className="mt-1 text-sm text-zinc-400">
              Start a free 3-day trial trained on your own business details, or talk to us.
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <Link
                to="/trial"
                className="inline-flex items-center justify-center rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-white hover:bg-[#20BF5B]"
              >
                Start 3-day free trial
              </Link>
              <a
                href={buildWhatsAppUrl(service.upgrade.serviceKey)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppClick(`demo-${service.id}`, service.upgrade.serviceKey)}
                className="inline-flex items-center justify-center rounded-full border border-white/10 px-5 py-3 text-sm font-semibold text-zinc-200 hover:border-white/30"
              >
                {service.upgrade.label}
              </a>
            </div>
            {service.upgrade.servicePage && (
              <a
                href={service.upgrade.servicePage}
                className="mt-3 inline-block text-xs text-accent-cyan hover:underline"
              >
                Learn more about {service.name} →
              </a>
            )}
          </div>
          <div className="rounded-3xl border border-white/5 bg-surface p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Lock className="size-4 text-accent-cyan" /> In the paid live version
            </h2>
            <ul className="mt-3 space-y-1.5 text-sm text-zinc-300">
              {service.livePaidOnly.map((f) => (
                <li key={f}>• {f}</li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-zinc-500">
              Available as: {service.modes.map((m) => MODE_LABEL[m]).join(" · ")}. This page is a
              browser simulation with fictional sample businesses; no real messages, calls or
              payments happen.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
