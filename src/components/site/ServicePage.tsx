import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowLeft, Check, X, AlertTriangle, Building2, Sparkles } from "lucide-react";
import { SERVICE_EXTRAS } from "@/lib/serviceExtras";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { WhatsAppButton } from "./WhatsAppButton";
import { BookCallLink } from "./BookCallLink";
import { GuideLinks } from "./GuideLinks";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { realFormUrl, trackFormClick } from "@/lib/forms";
import { buildWhatsAppUrl, trackWhatsAppClick } from "@/lib/whatsapp";
import type { ServiceMeta } from "@/lib/services";
import { m, useLang, useT } from "@/i18n";
import { LOCALE_PATHS } from "@/lib/seo";
import { PayAdvance } from "./PayAdvance";
import { CATALOG_URL } from "./QuoteBuilder";
import { inr } from "@/lib/pricing";

// Services that can be paid online (50% advance); the server decides the amount and whether checkout is on.
const CHECKOUT_KEY: Record<string, string> = {
  "voice-agent": "voice",
};

const accentClasses: Record<string, { text: string; bg: string; ring: string; grad: string }> = {
  blue: {
    text: "text-accent-blue",
    bg: "bg-accent-blue/10",
    ring: "ring-accent-blue/30",
    grad: "from-accent-blue/20 to-transparent",
  },
  cyan: {
    text: "text-accent-cyan",
    bg: "bg-accent-cyan/10",
    ring: "ring-accent-cyan/30",
    grad: "from-accent-cyan/20 to-transparent",
  },
  purple: {
    text: "text-accent-purple",
    bg: "bg-accent-purple/10",
    ring: "ring-accent-purple/30",
    grad: "from-accent-purple/20 to-transparent",
  },
};

function trackServiceView(slug: string) {
  if (typeof window === "undefined") return;
  try {
    window.gtag?.("event", "service_view", {
      event_category: "engagement",
      service: slug,
    });
  } catch {
    /* no-op */
  }
  try {
    window.fbq?.("trackCustom", "ServiceView", { service: slug });
  } catch {
    /* no-op */
  }
}

export function ServicePage({ service }: { service: ServiceMeta }) {
  const accent = accentClasses[service.accent] ?? accentClasses.blue;
  const Icon = service.icon;
  // Until a real Google Form is set up, "Send requirements" opens WhatsApp with this service's requirement template.
  const realForm = realFormUrl(service.key);
  const extra = SERVICE_EXTRAS[service.slug];
  const facts = extra?.facts ?? service.results;
  const t = useT();
  const lang = useLang();
  const formUrl = realForm ?? buildWhatsAppUrl(service.key, lang);
  // Prices stay as published; only the words around them are translated.
  const unitText = (u: string) => (u.startsWith(" ") ? " " : "") + t(u.trim());
  const priceText = (p: string) => {
    if (p === "Custom quote") return t(m("Custom quote"));
    if (!p.startsWith("from ")) return p;
    // Telugu / Hindi put "from" after the amount
    return lang === "en" ? p : `${p.slice(5)} ${t(m("from"))}`;
  };
  // Units used in serviceExtras: m("setup") m("one-time") m("/video") m("/month")

  useEffect(() => {
    trackServiceView(service.slug);
  }, [service.slug]);

  // Cards with a catalogId follow the price published in the CRM; the written price shows until it loads.
  const [live, setLive] = useState<Record<string, number>>({});
  const fromCatalog = !!extra?.pricing.some((p) => p.catalogId);
  useEffect(() => {
    if (!fromCatalog) return;
    let off = false;
    fetch(CATALOG_URL)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (off || !Array.isArray(d?.items)) return;
        const ok = d.items.filter((x: { price?: number }) => Number.isInteger(x.price));
        setLive(Object.fromEntries(ok.map((x: { id: string; price: number }) => [x.id, x.price])));
      })
      .catch(() => {});
    return () => {
      off = true;
    };
  }, [fromCatalog]);

  const ctaRow = (
    <div className="flex flex-col items-start gap-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <Link
          to={LOCALE_PATHS.trial[lang]}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-semibold text-white ring-1 ring-[#25D366]/60 transition hover:bg-[#20BF5B]"
        >
          <Sparkles className="size-3.5" /> {t("Start 3-day free trial")}
        </Link>
        <WhatsAppButton
          serviceKey={service.key}
          source={`service-page-${service.slug}`}
          label="Chat on WhatsApp"
          variant="ghost"
        />
        <a
          href={formUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            realForm
              ? trackFormClick(`service-page-${service.slug}`, service.key)
              : trackWhatsAppClick(`service-page-${service.slug}-requirements`, service.key)
          }
          className="group inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-semibold text-neutral-100 backdrop-blur-md transition-colors hover:bg-white/10"
        >
          {t("Send requirements")}
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </a>
      </div>
      <BookCallLink />
      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-500">
        <span className="relative inline-flex size-1.5">
          <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-75" />
          <span className="relative inline-block size-1.5 rounded-full bg-[#25D366]" />
        </span>
        {t("Typically replies within minutes")}
      </span>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas text-neutral-100 antialiased">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-white/5 bg-canvas/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link
            to={LOCALE_PATHS.home[lang]}
            className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-200 hover:text-white"
          >
            <img
              src="/logo-mark.png"
              alt="Visionary AI Automations"
              className="size-8 rounded-md object-cover ring-1 ring-white/10"
            />
            Visionary AI
          </Link>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <Link
              to={LOCALE_PATHS.home[lang]}
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white"
            >
              <ArrowLeft className="size-3.5" />
              {t("Back to home")}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className={`pointer-events-none absolute -top-40 left-1/2 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-radial ${accent.grad} blur-3xl opacity-70`}
        />
        <div className="relative mx-auto max-w-6xl px-6 pt-16 pb-20 sm:pt-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <div
              className={`inline-flex items-center gap-2 rounded-full ${accent.bg} ${accent.text} px-3 py-1.5 text-xs font-medium ring-1 ${accent.ring}`}
            >
              <Icon className="size-3.5" />
              {t(service.hero.kicker)}
            </div>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
              {t(service.hero.title)}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
              {t(service.hero.subtitle)}
            </p>
            <div className="mt-8">{ctaRow}</div>
            {CHECKOUT_KEY[service.slug] && (
              <div className="mt-4 max-w-sm">
                <PayAdvance plan={CHECKOUT_KEY[service.slug]} />
              </div>
            )}
          </motion.div>

          {/* Interactive mock */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-14 rounded-3xl border border-white/10 bg-surface/80 p-2 shadow-[0_40px_120px_-20px_rgba(0,0,0,0.6)] backdrop-blur"
          >
            <ServiceMock service={service} />
          </motion.div>
        </div>
      </section>

      {/* Results strip */}
      <section className="border-y border-white/5 bg-surface/40">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-6 py-10 sm:grid-cols-3">
          {facts.map((r) => (
            <div key={r.label} className="text-center sm:text-left">
              <div className={`text-3xl font-semibold ${accent.text} sm:text-4xl`}>
                {t(r.value)}
              </div>
              <div className="mt-1 text-xs uppercase tracking-widest text-zinc-500">
                {t(r.label)}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* The problem */}
      {extra && (
        <section className="mx-auto max-w-6xl px-6 pt-20">
          <div className="max-w-2xl">
            <div className="text-xs uppercase tracking-widest text-zinc-500">
              {t("The problem")}
            </div>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {t("Sound familiar?")}
            </h2>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {extra.problems.map((p) => (
              <div
                key={p.title}
                className="rounded-2xl border border-rose-500/15 bg-rose-500/5 p-6"
              >
                <AlertTriangle className="size-5 text-rose-400" />
                <div className="mt-3 text-base font-semibold text-white">{t(p.title)}</div>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{t(p.desc)}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {extra && (
        <>
          {/* Before / After */}
          <section className="mx-auto max-w-6xl px-6 pt-20">
            <div className="max-w-2xl">
              <div className="text-xs uppercase tracking-widest text-zinc-500">
                {t("Before & after")}
              </div>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                {t("What changes for your business.")}
              </h2>
            </div>
            <div className="mt-10 grid gap-4 md:grid-cols-2">
              <div className="rounded-3xl border border-white/5 bg-surface p-6">
                <div className="text-sm font-semibold uppercase tracking-widest text-rose-400">
                  {t("Before")}
                </div>
                <ul className="mt-4 space-y-3">
                  {extra.before.map((b) => (
                    <li key={b} className="flex items-start gap-3 text-sm text-zinc-400">
                      <X className="mt-0.5 size-4 shrink-0 text-rose-400" />
                      {t(b)}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-3xl border border-[#25D366]/30 bg-[#25D366]/5 p-6">
                <div className="text-sm font-semibold uppercase tracking-widest text-[#25D366]">
                  {t("After")}
                </div>
                <ul className="mt-4 space-y-3">
                  {extra.after.map((a) => (
                    <li key={a} className="flex items-start gap-3 text-sm text-zinc-200">
                      <Check className="mt-0.5 size-4 shrink-0 text-[#25D366]" />
                      {t(a)}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Step by step */}
          <section className="mx-auto max-w-6xl px-6 pt-20">
            <div className="max-w-2xl">
              <div className="text-xs uppercase tracking-widest text-zinc-500">
                {t("Step by step")}
              </div>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                {t("What happens for every customer.")}
              </h2>
            </div>
            <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {extra.journey.map((j, i) => (
                <li
                  key={j.title}
                  className="relative rounded-2xl border border-white/5 bg-surface p-6"
                >
                  <div
                    className={`flex size-9 items-center justify-center rounded-full ${accent.bg} ${accent.text} text-sm font-bold`}
                  >
                    {i + 1}
                  </div>
                  <div className="mt-4 text-base font-semibold text-white">{t(j.title)}</div>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">{t(j.desc)}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* Showcase */}
          <section className="mx-auto max-w-6xl px-6 pt-20">
            <div className="max-w-2xl">
              <div className="text-xs uppercase tracking-widest text-zinc-500">{t("Showcase")}</div>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                {t("See what you get.")}
              </h2>
              <p className="mt-3 text-sm text-zinc-400">
                {t("Sample screens with demo data. Your version uses your own business details.")}
              </p>
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {extra.shots.map((sh) => (
                <figure
                  key={sh.src}
                  className="overflow-hidden rounded-3xl border border-white/10 bg-surface"
                >
                  <img
                    src={sh.src}
                    alt={t(sh.title)}
                    width={1200}
                    height={750}
                    loading="lazy"
                    decoding="async"
                    className="w-full"
                  />
                  <figcaption className="p-5">
                    <div className="text-base font-semibold text-white">{t(sh.title)}</div>
                    <p className="mt-1 text-sm text-zinc-400">{t(sh.desc)}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        </>
      )}

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="max-w-2xl">
          <div className="text-xs uppercase tracking-widest text-zinc-500">{t("How it works")}</div>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {t("From brief to live in weeks.")}
          </h2>
          <p className="mt-3 text-sm text-zinc-400">
            {t("A clear, low-risk process: try it free first, go live only when you're happy.")}
          </p>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {service.workflow.map((w) => (
            <div
              key={w.step}
              className="rounded-2xl border border-white/5 bg-surface p-6 transition-colors hover:border-white/10"
            >
              <div className={`text-xs font-mono ${accent.text}`}>{w.step}</div>
              <div className="mt-3 text-base font-semibold text-white">{t(w.title)}</div>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{t(w.desc)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits + Features */}
      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <div className="text-xs uppercase tracking-widest text-zinc-500">
              {t("Business benefits")}
            </div>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {t("Built for outcomes, not vanity metrics.")}
            </h2>
            <div className="mt-8 space-y-5">
              {service.benefits.map((b) => (
                <div key={b.title} className="flex gap-4">
                  <div
                    className={`mt-1 flex size-8 shrink-0 items-center justify-center rounded-full ${accent.bg} ${accent.text}`}
                  >
                    <Check className="size-4" />
                  </div>
                  <div>
                    <div className="text-base font-semibold text-white">{t(b.title)}</div>
                    <div className="mt-1 text-sm text-zinc-400">{t(b.desc)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="text-xs uppercase tracking-widest text-zinc-500">
              {t("What you get")}
            </div>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {t("Every feature, out of the box.")}
            </h2>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {service.features.map((f) => (
                <div
                  key={f}
                  className="flex items-center gap-2 rounded-xl border border-white/5 bg-surface/60 px-3 py-3 text-sm text-zinc-200"
                >
                  <Check className={`size-4 ${accent.text}`} />
                  {t(f)}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {extra && (
        <>
          {/* Who it's for */}
          <section className="mx-auto max-w-6xl px-6 pb-20">
            <div className="text-xs uppercase tracking-widest text-zinc-500">
              {t("Who it's for")}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {extra.industries.map((i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-zinc-200"
                >
                  <Building2 className={`size-3.5 ${accent.text}`} /> {t(i)}
                </span>
              ))}
            </div>
          </section>

          {/* Pricing */}
          <section id="pricing" className="mx-auto max-w-6xl px-6 pb-20 scroll-mt-24">
            <div className="max-w-2xl">
              <div className="text-xs uppercase tracking-widest text-zinc-500">{t("Pricing")}</div>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                {t("Simple, transparent pricing.")}
              </h2>
              <p className="mt-3 text-sm text-zinc-400">
                {t("Tailored AI Solutions. Exclusive Business Benefits. No lock-in.")}
              </p>
            </div>
            <div
              className={`mt-10 grid gap-4 ${["", "max-w-md", "md:grid-cols-2"][extra.pricing.length] ?? "md:grid-cols-3"}`}
            >
              {extra.pricing.map((p) => (
                <div
                  key={p.name}
                  className={`flex min-w-0 flex-col break-words rounded-3xl border p-6 ${p.featured ? "border-accent-blue/40 bg-gradient-to-b from-accent-blue/10 to-surface" : "border-white/5 bg-surface"}`}
                >
                  <div className="text-lg font-semibold text-white">{t(p.name)}</div>
                  <div className="mt-3 text-3xl font-semibold tracking-tight">
                    {priceText(
                      p.catalogId && live[p.catalogId] ? `from ${inr(live[p.catalogId])}` : p.price,
                    )}
                    {p.unit && (
                      <span className="text-sm font-normal text-zinc-400">{unitText(p.unit)}</span>
                    )}
                  </div>
                  {p.usd && (
                    <div className="mt-1 text-xs text-zinc-500">
                      {t("Outside India:")} {priceText(p.usd)}
                      {p.unit && unitText(p.unit)}
                    </div>
                  )}
                  {p.note && <div className="mt-1 text-xs text-zinc-400">{t(p.note)}</div>}
                  <ul className="mt-6 flex-1 space-y-2 text-sm text-zinc-300">
                    {p.perks.map((x) => (
                      <li key={x} className="flex items-start gap-2">
                        <Check className={`mt-0.5 size-4 shrink-0 ${accent.text}`} />
                        {t(x)}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6">
                    <WhatsAppButton
                      serviceKey={service.key}
                      source={`service-pricing-${service.slug}`}
                      label={t("Get {name}").replace("{name}", t(p.name))}
                      variant={p.featured ? "primary" : "ghost"}
                      fullWidth
                    />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-zinc-500">
              {t("Compare all plans on the")}{" "}
              <Link to={LOCALE_PATHS.home[lang]} hash="pricing" className="underline">
                {t("pricing page")}
              </Link>
              . {t("Meta WhatsApp & call charges billed at cost.")}
            </p>
          </section>
        </>
      )}

      {["whatsapp-chatbot", "ai-automation"].includes(service.slug) && (
        <GuideLinks
          show={[
            "whatsapp-chatbot-price-in-india",
            "whatsapp-business-app-vs-api",
            "questions-before-buying-a-whatsapp-chatbot",
          ]}
        />
      )}

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-6 pb-20">
        <div className="text-center">
          <div className="text-xs uppercase tracking-widest text-zinc-500">{t("FAQ")}</div>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {t("Answers before you ask.")}
          </h2>
        </div>
        <Accordion type="single" collapsible className="mt-10 space-y-3">
          {service.faq.map((f, i) => (
            <AccordionItem
              key={i}
              value={`item-${i}`}
              className="rounded-2xl border border-white/5 bg-surface px-5"
            >
              <AccordionTrigger className="text-left text-sm font-medium text-neutral-100 hover:no-underline">
                {t(f.q)}
              </AccordionTrigger>
              <AccordionContent className="text-sm text-zinc-400">{t(f.a)}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden border-t border-white/5">
        <div
          className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${accent.grad} opacity-40`}
        />
        <div className="relative mx-auto max-w-4xl px-6 py-20 text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {t("Ready to launch your {name}?").replace(
              "{name}",
              lang === "en" ? service.name.toLowerCase() : t(service.name),
            )}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-zinc-400 sm:text-base">
            {t(
              "Try it free for 3 days, trained on your own business — or chat with us on WhatsApp.",
            )}
          </p>
          <div className="mt-8 flex justify-center">{ctaRow}</div>
        </div>
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Service-specific animated mock                                             */
/* -------------------------------------------------------------------------- */

function ServiceMock({ service }: { service: ServiceMeta }) {
  switch (service.key) {
    case "ai-automation":
      return <AutomationMock />;
    case "whatsapp-chatbot":
      return <ChatbotMock />;
    case "voice-agent":
      return <VoiceMock />;
    case "website":
      return <WebsiteMock />;
    case "video-ads":
      return <VideoAdsMock />;
    default:
      return null;
  }
}

function MockShell({ title, children }: { title: string; children: React.ReactNode }) {
  const t = useT();
  return (
    <div className="overflow-hidden rounded-2xl bg-[#0a0a0a] ring-1 ring-white/5">
      <div className="flex items-center gap-1.5 border-b border-white/5 px-4 py-3">
        <span className="size-2.5 rounded-full bg-red-500/70" />
        <span className="size-2.5 rounded-full bg-yellow-500/70" />
        <span className="size-2.5 rounded-full bg-green-500/70" />
        <span className="ml-3 text-xs text-zinc-500">{t(title)}</span>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

function AutomationMock() {
  const t = useT();
  const nodes = [m("Lead form"), m("AI Qualifier"), m("CRM sync"), "WhatsApp", m("Slack alert")];
  return (
    <MockShell title="n8n workflow — Lead Automation">
      <div className="flex flex-wrap items-center justify-center gap-3">
        {nodes.map((n, i) => (
          <div key={n} className="flex items-center gap-3">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.15, duration: 0.4 }}
              className="rounded-xl border border-accent-blue/30 bg-accent-blue/10 px-4 py-2.5 text-xs font-medium text-accent-blue"
            >
              {t(n)}
            </motion.div>
            {i < nodes.length - 1 && (
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: i * 0.15 + 0.1, duration: 0.3 }}
                className="h-px w-6 origin-left bg-accent-blue/40"
              />
            )}
          </div>
        ))}
      </div>
      <div className="mt-6 grid grid-cols-3 gap-3">
        {[
          { l: m("Leads processed"), v: "1,284" },
          { l: m("Response time"), v: "22s" },
          { l: m("Success rate"), v: "98.4%" },
        ].map((s) => (
          <div key={s.l} className="rounded-lg border border-white/5 bg-white/5 p-3">
            <div className="text-lg font-semibold text-white">{s.v}</div>
            <div className="text-[10px] uppercase tracking-widest text-zinc-500">{t(s.l)}</div>
          </div>
        ))}
      </div>
    </MockShell>
  );
}

function ChatbotMock() {
  const t = useT();
  const messages: { from: "bot" | "user"; text: string }[] = [
    { from: "user", text: m("Hi, do you have appointments today?") },
    { from: "bot", text: m("Yes! I have 3:00 PM or 5:30 PM open. Which works?") },
    { from: "user", text: m("5:30 PM please") },
    { from: "bot", text: m("Booked ✅ Reminder sent. Anything else?") },
  ];
  return (
    <MockShell title="WhatsApp — Live Chat">
      <div className="mx-auto max-w-md space-y-2">
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.3, duration: 0.3 }}
            className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                msg.from === "user" ? "bg-[#25D366] text-white" : "bg-white/10 text-neutral-100"
              }`}
            >
              {t(msg.text)}
            </div>
          </motion.div>
        ))}
      </div>
    </MockShell>
  );
}

function VoiceMock() {
  const t = useT();
  return (
    <MockShell title="AI Voice Agent — Live Call">
      <div className="flex flex-col items-center gap-6 py-6">
        <div className="relative flex size-24 items-center justify-center rounded-full bg-accent-purple/20 ring-1 ring-accent-purple/40">
          <span className="absolute inset-0 animate-ping rounded-full bg-accent-purple/30" />
          <span className="text-2xl">📞</span>
        </div>
        <div className="flex items-end gap-1.5">
          {Array.from({ length: 24 }).map((_, i) => (
            <motion.span
              key={i}
              animate={{ height: ["8px", `${12 + Math.random() * 30}px`, "8px"] }}
              transition={{
                duration: 0.8,
                repeat: Infinity,
                delay: i * 0.05,
                ease: "easeInOut",
              }}
              className="w-1 rounded-full bg-accent-purple"
            />
          ))}
        </div>
        <div className="text-center">
          <div className="text-sm font-medium text-white">{t("Speaking with Priya")}</div>
          <div className="text-xs text-zinc-500">{t("Inbound reception")} · 00:47</div>
        </div>
      </div>
    </MockShell>
  );
}

function WebsiteMock() {
  return (
    <MockShell title="visionary-client.com">
      <div className="grid gap-3 md:grid-cols-3">
        <div className="md:col-span-2 rounded-xl bg-gradient-to-br from-accent-blue/30 to-accent-purple/20 p-6">
          <div className="h-2 w-24 rounded-full bg-white/40" />
          <div className="mt-4 h-8 w-3/4 rounded-lg bg-white/70" />
          <div className="mt-2 h-3 w-full rounded-full bg-white/20" />
          <div className="mt-2 h-3 w-5/6 rounded-full bg-white/20" />
          <div className="mt-6 flex gap-2">
            <div className="h-9 w-32 rounded-full bg-white" />
            <div className="h-9 w-24 rounded-full bg-white/20" />
          </div>
        </div>
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.2 }}
              className="rounded-xl border border-white/5 bg-white/5 p-4"
            >
              <div className="h-3 w-16 rounded-full bg-accent-blue/50" />
              <div className="mt-2 h-4 w-full rounded-full bg-white/20" />
              <div className="mt-1 h-3 w-2/3 rounded-full bg-white/10" />
            </motion.div>
          ))}
        </div>
      </div>
    </MockShell>
  );
}

function VideoAdsMock() {
  return (
    <MockShell title="Ad variants — Meta / YouTube / LinkedIn">
      <div className="grid gap-3 sm:grid-cols-3">
        {["9:16", "1:1", "16:9"].map((r, i) => (
          <motion.div
            key={r}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.15 }}
            className="relative aspect-video overflow-hidden rounded-xl bg-gradient-to-br from-accent-purple/30 via-accent-blue/20 to-accent-cyan/20 p-4"
          >
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.15),transparent_60%)]" />
            <div className="relative flex h-full flex-col justify-between">
              <div className="text-[10px] font-mono uppercase tracking-widest text-white/70">
                {r}
              </div>
              <div>
                <div className="h-2 w-16 rounded-full bg-white/50" />
                <div className="mt-2 h-3 w-24 rounded-full bg-white/80" />
              </div>
            </div>
            <motion.div
              animate={{ x: ["-100%", "100%"] }}
              transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.4 }}
              className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent"
            />
          </motion.div>
        ))}
      </div>
    </MockShell>
  );
}
