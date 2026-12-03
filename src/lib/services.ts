import type { ServiceKey } from "./whatsapp";
import { Workflow, Bot, PhoneCall, Globe, Video, type LucideIcon } from "lucide-react";

/** Marks text for translation (same as m() in src/i18n); pages render it with t(). */
const m = (s: string) => s;

export interface ServiceMeta {
  key: ServiceKey;
  slug: string;
  icon: LucideIcon;
  accent: string; // tailwind color token suffix (blue|cyan|purple)
  name: string;
  tagline: string;
  seoTitle: string;
  seoDescription: string;
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
  };
  benefits: { title: string; desc: string }[];
  features: string[];
  workflow: { step: string; title: string; desc: string }[];
  /** Fallback stats, shown only for a service without SERVICE_EXTRAS facts (none today); not translated. */
  results: { value: string; label: string }[];
  faq: { q: string; a: string }[];
}

export const SERVICES: ServiceMeta[] = [
  {
    key: "ai-automation",
    slug: "ai-automation",
    icon: Workflow,
    accent: "blue",
    name: m("AI Automation"),
    tagline: m("End-to-end workflow automation that removes manual work."),
    seoTitle: m("AI Automation Services — Visionary AI Automations"),
    seoDescription: m(
      "Custom AI workflow automation with n8n, CRM orchestration, and API integrations. Eliminate manual work and scale operations.",
    ),
    hero: {
      kicker: m("AI Automation"),
      title: m("Automate every repetitive workflow in your business."),
      subtitle: m(
        "We design custom AI workflows that connect your CRM, WhatsApp, email, calendar, and internal tools — so your team ships work while automation runs the ops.",
      ),
    },
    benefits: [
      {
        title: m("Cut hours of manual work"),
        desc: m("Automate lead capture, follow-ups, invoicing, and reporting end-to-end."),
      },
      {
        title: m("Zero missed leads"),
        desc: m("Every enquiry gets qualified, routed, and answered in seconds — 24/7."),
      },
      {
        title: m("Scale without headcount"),
        desc: m("Handle 10x volume without hiring — automation runs your back office."),
      },
      {
        title: m("Real-time visibility"),
        desc: m("Dashboards and Slack/WhatsApp alerts so you always know what's happening."),
      },
    ],
    features: [
      m("n8n & Make workflows"),
      m("CRM sync (HubSpot, Zoho, Salesforce)"),
      m("WhatsApp & email automation"),
      m("Google Sheets & Airtable pipelines"),
      m("Custom API integrations"),
      m("AI-powered lead qualification"),
      m("Automated invoicing & reporting"),
      m("Slack / WhatsApp alerts"),
    ],
    workflow: [
      {
        step: "01",
        title: m("Discovery"),
        desc: m("We map every repetitive process across your team."),
      },
      {
        step: "02",
        title: m("Design"),
        desc: m("Custom workflow blueprint with tools, triggers, and AI nodes."),
      },
      {
        step: "03",
        title: m("Build"),
        desc: m("We build, connect, and stress-test in a staging environment."),
      },
      {
        step: "04",
        title: m("Deploy"),
        desc: m("Live rollout with training, docs, and 24/7 monitoring."),
      },
    ],
    results: [
      { value: "70%", label: "Manual work removed" },
      { value: "3.2x", label: "Faster lead response" },
      { value: "24/7", label: "Always-on operations" },
    ],
    faq: [
      {
        q: m("Which tools do you integrate with?"),
        a: m(
          "Anything with an API — CRMs, ERPs, Google Workspace, WhatsApp Business, Slack, Notion, Airtable, custom databases, and 400+ SaaS tools via n8n and Make.",
        ),
      },
      {
        q: m("How long does a typical build take?"),
        a: m(
          "Simple workflows go live in 5–7 days. Multi-system automations take 2–4 weeks. We'll give you an exact timeline after discovery.",
        ),
      },
      {
        q: m("Do you provide ongoing support?"),
        a: m(
          "Yes — the monthly support plan covers updates, monitoring and fixes, and the first 30 days include extra hands-on support.",
        ),
      },
    ],
  },
  {
    key: "whatsapp-chatbot",
    slug: "whatsapp-chatbot",
    icon: Bot,
    accent: "cyan",
    name: m("WhatsApp AI Chatbot"),
    tagline: m("24/7 AI chatbots that sell, support, and book on WhatsApp."),
    seoTitle: m("WhatsApp AI Chatbot Development — Visionary AI Automations"),
    seoDescription: m(
      "Custom WhatsApp AI chatbots for sales, support, appointments, and lead qualification. Multilingual, always-on, and on-brand.",
    ),
    hero: {
      kicker: m("WhatsApp AI Chatbot"),
      title: m("Turn WhatsApp into your #1 sales and support channel."),
      subtitle: m(
        "Fluent, multilingual AI chatbots that qualify leads, book appointments, answer FAQs, and hand off cleanly to your team — with the official WhatsApp Business API.",
      ),
    },
    benefits: [
      {
        title: m("Reply in seconds, 24/7"),
        desc: m("Never lose a lead to a slow reply again — your bot answers instantly."),
      },
      {
        title: m("Book appointments end-to-end"),
        desc: m("Calendar sync, confirmations, reminders — fully automated."),
      },
      {
        title: m("Multilingual by default"),
        desc: m("Replies in Telugu, English and Hindi — naturally."),
      },
      {
        title: m("Handoff to humans"),
        desc: m("Escalates hot leads and complex issues to your team automatically."),
      },
    ],
    features: [
      m("Official WhatsApp Business API"),
      m("AI-powered natural conversation"),
      m("Appointment & booking flows"),
      m("Order tracking & catalog"),
      m("Lead qualification & CRM sync"),
      m("Broadcast campaigns"),
      m("Telugu, English & Hindi replies"),
      m("Human handoff & analytics"),
    ],
    workflow: [
      {
        step: "01",
        title: m("Use-case mapping"),
        desc: m("We define every conversation flow, intent, and edge case."),
      },
      {
        step: "02",
        title: m("AI training"),
        desc: m("We fine-tune the bot on your brand, FAQs, and tone of voice."),
      },
      {
        step: "03",
        title: m("WhatsApp API setup"),
        desc: m("Business verification, number provisioning, template approval."),
      },
      {
        step: "04",
        title: m("Launch & optimize"),
        desc: m("Go live with dashboards; we iterate weekly."),
      },
    ],
    results: [
      { value: "<30s", label: "Average response time" },
      { value: "4.2x", label: "More qualified leads" },
      { value: "10+", label: "Languages supported" },
    ],
    faq: [
      {
        q: m("Do you use the official WhatsApp Business API?"),
        a: m(
          "Yes — we use the official WhatsApp Cloud API (approved by Meta), the safe and compliant way to automate WhatsApp.",
        ),
      },
      {
        q: m("Can it integrate with my CRM?"),
        a: m(
          "Yes — leads and conversations sync to HubSpot, Zoho, Salesforce, Google Sheets, or any custom system.",
        ),
      },
      {
        q: m("How natural is the conversation?"),
        a: m(
          "It is trained on your own services, prices and FAQs, and replies naturally in your customer's language. Your team can take over the chat anytime.",
        ),
      },
    ],
  },
  {
    key: "voice-agent",
    slug: "voice-agent",
    icon: PhoneCall,
    accent: "purple",
    name: m("AI Voice Agent"),
    tagline: m("Human-like AI callers that never miss a lead."),
    seoTitle: m("AI Voice Agent Development — Visionary AI Automations"),
    seoDescription: m(
      "Human-like AI voice agents for inbound reception, outbound sales, appointment reminders, and 24/7 phone support.",
    ),
    hero: {
      kicker: m("AI Voice Agent"),
      title: m("Answer every call. Call every lead. Never sleep."),
      subtitle: m(
        "Voice AI that sounds human, speaks your language, and handles inbound reception, outbound sales, and follow-ups — at a fraction of the cost of a call center.",
      ),
    },
    benefits: [
      {
        title: m("Never miss a call"),
        desc: m("Inbound receptionist answers 24/7 — with your brand voice."),
      },
      {
        title: m("Outbound at scale"),
        desc: m("Run thousands of qualified sales calls per day without a call center."),
      },
      {
        title: m("Human-like voices"),
        desc: m("Natural conversation, interruption handling, and multilingual support."),
      },
      {
        title: m("CRM & calendar sync"),
        desc: m("Every call logged, transcribed, and pushed into your systems."),
      },
    ],
    features: [
      m("Inbound reception & IVR replacement"),
      m("Outbound sales & follow-up calls"),
      m("Appointment reminders"),
      m("Natural Telugu & English voices"),
      m("Call recording & transcripts"),
      m("CRM & calendar integration"),
      m("Real-time analytics dashboard"),
      m("Human handoff on demand"),
    ],
    workflow: [
      {
        step: "01",
        title: m("Script design"),
        desc: m("We build call flows, objection handling, and handoff rules."),
      },
      {
        step: "02",
        title: m("Voice & script"),
        desc: m("Pick a natural male or female voice and we write the call script with you."),
      },
      {
        step: "03",
        title: m("Number & routing"),
        desc: m("Provisioning, forwarding, and integration with your PBX."),
      },
      {
        step: "04",
        title: m("Launch & tune"),
        desc: m("Weekly reviews of transcripts and continuous optimization."),
      },
    ],
    results: [
      { value: "100%", label: "Calls answered" },
      { value: "60%", label: "Lower cost vs. call center" },
      { value: "5000+", label: "Calls per day capacity" },
    ],
    faq: [
      {
        q: m("Can the voice match our brand?"),
        a: m(
          "Yes — choose a natural male or female voice in Telugu or English, with your own script, greeting and tone.",
        ),
      },
      {
        q: m("What languages are supported?"),
        a: m("Telugu and English today; Hindi and other Indian languages on request."),
      },
      {
        q: m("Does it work with my existing phone number?"),
        a: m(
          "Calls go out from a dedicated business number; we can also set it up to call back missed calls on your existing number.",
        ),
      },
    ],
  },
  {
    key: "website",
    slug: "ai-business-website",
    icon: Globe,
    accent: "blue",
    name: m("AI Business Website"),
    tagline: m("SEO-optimized, conversion-focused websites built with AI."),
    seoTitle: m("AI Business Website Development — Visionary AI Automations"),
    seoDescription: m(
      "Premium AI-powered business websites: landing pages, booking sites, portfolios, and e-commerce — SEO-optimized and conversion-tuned.",
    ),
    hero: {
      kicker: m("AI Business Website"),
      title: m("A website that sells for you — 24/7."),
      subtitle: m(
        "Premium, mobile-first business websites with built-in AI chatbots, SEO optimization, analytics, and conversion-tuned layouts. Ready to rank and convert from day one.",
      ),
    },
    benefits: [
      {
        title: m("Rank on Google"),
        desc: m("SEO-optimized architecture, schema markup, and Core Web Vitals built in."),
      },
      {
        title: m("Convert visitors"),
        desc: m("Conversion-tuned layouts with CTAs, forms, and WhatsApp integration."),
      },
      {
        title: m("AI-powered"),
        desc: m("Built-in AI chatbot, dynamic content, and lead qualification."),
      },
      {
        title: m("Live in 2 weeks"),
        desc: m("Design, build, and launch in as little as 14 days."),
      },
    ],
    features: [
      m("Custom design & branding"),
      m("Mobile-first responsive"),
      m("SEO & schema markup"),
      m("Built-in AI chatbot"),
      m("WhatsApp & form CTAs"),
      m("Google Analytics 4 & Meta Pixel"),
      m("Blog & content system"),
      m("E-commerce ready"),
    ],
    workflow: [
      {
        step: "01",
        title: m("Brand & strategy"),
        desc: m("Positioning, IA, and conversion strategy."),
      },
      { step: "02", title: m("Design"), desc: m("Premium mockups reviewed section-by-section.") },
      {
        step: "03",
        title: m("Build & AI wiring"),
        desc: m("Development, AI chatbot, analytics, and integrations."),
      },
      {
        step: "04",
        title: m("Launch & optimize"),
        desc: m("Go live with SEO, analytics, and A/B testing."),
      },
    ],
    results: [
      { value: "14 days", label: "Average time to launch" },
      { value: "95+", label: "PageSpeed score" },
      { value: "3.8x", label: "Higher conversion vs. templates" },
    ],
    faq: [
      {
        q: m("What stack do you build on?"),
        a: m(
          "Modern React (TanStack Start / Next.js) for premium sites, WordPress or Shopify when appropriate. Always fast, always SEO-friendly.",
        ),
      },
      {
        q: m("Do I own the code?"),
        a: m("Yes — full source and hosting handover included with every project."),
      },
      {
        q: m("Do you handle hosting?"),
        a: m(
          "Yes — we host it for you with SSL, backups and updates under the monthly care plan, or hand it over to your team.",
        ),
      },
    ],
  },
  {
    key: "video-ads",
    slug: "ai-video-ads",
    icon: Video,
    accent: "purple",
    name: m("AI Video Ads"),
    tagline: m("Cinematic AI video ads that convert on Meta, YouTube, and LinkedIn."),
    seoTitle: m("AI Video Ad Production — Visionary AI Automations"),
    seoDescription: m(
      "Cinematic AI-generated video ads for Meta, YouTube, and LinkedIn. Multiple variants, scripts, and voiceovers — production-ready in days.",
    ),
    hero: {
      kicker: m("AI Video Ads"),
      title: m("Cinematic ads. Delivered in days. Built to convert."),
      subtitle: m(
        "AI-generated video ads with pro scripts, voiceovers, subtitles, and multi-variant testing — for Meta, YouTube, and LinkedIn.",
      ),
    },
    benefits: [
      {
        title: m("Cinematic quality"),
        desc: m("Studio-grade visuals without the studio price tag."),
      },
      { title: m("Delivered in days"), desc: m("First cut in 5 days, revisions included.") },
      {
        title: m("Multi-variant testing"),
        desc: m("10+ ad variants per concept for aggressive A/B testing."),
      },
      {
        title: m("Platform-optimized"),
        desc: m("Vertical, square, and horizontal cuts for every ad platform."),
      },
    ],
    features: [
      m("AI-generated cinematic footage"),
      m("Scripts & storyboards"),
      m("AI voiceovers (multilingual)"),
      m("Subtitles & captions"),
      m("10+ variants per concept"),
      m("Meta, YouTube, LinkedIn cuts"),
      m("Music & sound design"),
      m("UGC-style options"),
    ],
    workflow: [
      {
        step: "01",
        title: m("Brief & angle"),
        desc: m("We define the hook, offer, and target audience."),
      },
      {
        step: "02",
        title: m("Script & storyboard"),
        desc: m("Copy, visual direction, and voice tone locked."),
      },
      {
        step: "03",
        title: m("AI production"),
        desc: m("Generation, editing, VO, subtitles, and platform cuts."),
      },
      {
        step: "04",
        title: m("Launch & iterate"),
        desc: m("Ship, measure, refresh creatives every 2 weeks."),
      },
    ],
    results: [
      { value: "5 days", label: "First cut delivered" },
      { value: "10+", label: "Variants per concept" },
      { value: "2.4x", label: "Higher CTR vs. static" },
    ],
    faq: [
      {
        q: m("How is this different from stock video?"),
        a: m(
          "Every frame is custom-generated for your brand, product, and audience — never generic.",
        ),
      },
      {
        q: m("Can you match my brand?"),
        a: m(
          "Yes — colors, fonts, tone, spokesperson style, and brand guidelines are all applied.",
        ),
      },
      {
        q: m("Do you also run the ads?"),
        a: m("We can — running Meta (Facebook & Instagram) and Google ads is an optional add-on."),
      },
    ],
  },
];

export function getServiceBySlug(slug: string): ServiceMeta | undefined {
  return SERVICES.find((s) => s.slug === slug);
}

export function getServiceByKey(key: ServiceKey): ServiceMeta | undefined {
  return SERVICES.find((s) => s.key === key);
}
