// Central service registry for the Universal Demo engine. Add a service here + one simulator
// component and it appears on /demo with its own shareable route.
import type { ServiceKey } from "@/lib/whatsapp";

export type DemoMode = "simulation" | "personalized" | "live";
export type CostClass = "free-browser" | "free-server" | "billable";
export type Availability = "available" | "coming-soon" | "disabled";

export interface DemoService {
  id: string; // route segment: /demo/<id>
  name: string;
  emoji: string;
  description: string;
  benefits: string[];
  modes: DemoMode[]; // what exists today: public simulation, personalized trial, live (paid / admin-approved)
  route: string;
  permissions: string; // what the demo needs from the visitor
  cost: CostClass;
  status: Availability;
  upgrade: { label: string; serviceKey: ServiceKey; servicePage?: string };
  livePaidOnly: string[]; // features only in paid production plans
}

export const DEMO_SERVICES: DemoService[] = [
  {
    id: "whatsapp",
    name: "WhatsApp AI Chatbot",
    emoji: "💬",
    description:
      "Chat with a sample business assistant: prices, timings, FAQs, slot booking and staff handover.",
    benefits: [
      "Replies in seconds, 24/7",
      "Books appointments in chat",
      "Hands hot leads to your team",
    ],
    modes: ["simulation", "personalized", "live"],
    route: "/demo/whatsapp",
    permissions: "None",
    cost: "free-browser",
    status: "available",
    upgrade: {
      label: "Get your WhatsApp AI",
      serviceKey: "whatsapp-chatbot",
      servicePage: "/services/whatsapp-chatbot",
    },
    livePaidOnly: [
      "Your own WhatsApp number",
      "Real AI answers trained on your business",
      "CRM + team alerts",
    ],
  },
  {
    id: "voice",
    name: "AI Voice Agent",
    emoji: "📞",
    description:
      "Talk to a sample receptionist using your browser microphone (or type). Not a phone call.",
    benefits: ["Answers every call", "Captures caller details", "English, Telugu, Hindi"],
    modes: ["simulation", "live"],
    route: "/demo/voice",
    permissions: "Microphone (optional — typing works too)",
    cost: "free-browser",
    status: "available",
    upgrade: {
      label: "Get an AI Voice Agent",
      serviceKey: "voice-agent",
      servicePage: "/services/voice-agent",
    },
    livePaidOnly: [
      "Real phone number and calls",
      "Natural AI voices",
      "Call recordings and transcripts in CRM",
    ],
  },
  {
    id: "chatbot",
    name: "Website AI Chatbot",
    emoji: "🌐",
    description:
      "See how a chat bubble on your website answers visitors and collects their name and number.",
    benefits: ["Turns visitors into leads", "Answers FAQs instantly", "Works on any website"],
    modes: ["simulation", "live"],
    route: "/demo/chatbot",
    permissions: "None",
    cost: "free-browser",
    status: "available",
    upgrade: {
      label: "Add AI chat to my website",
      serviceKey: "website",
      servicePage: "/services/ai-business-website",
    },
    livePaidOnly: ["Installed on your website", "Real AI answers", "Leads sent to WhatsApp / CRM"],
  },
  {
    id: "booking",
    name: "Appointment Booking",
    emoji: "📅",
    description: "Pick a slot, get a confirmation and a reminder preview — the full booking flow.",
    benefits: ["No phone calls needed", "Automatic reminders", "Fewer no-shows"],
    modes: ["simulation", "live"],
    route: "/demo/booking",
    permissions: "None",
    cost: "free-browser",
    status: "available",
    upgrade: {
      label: "Automate my bookings",
      serviceKey: "whatsapp-chatbot",
      servicePage: "/services/whatsapp-chatbot",
    },
    livePaidOnly: ["Google Calendar sync", "Real WhatsApp confirmations and reminders"],
  },
  {
    id: "crm",
    name: "Smart CRM & Lead Management",
    emoji: "📊",
    description:
      "A sample lead pipeline: move leads between stages, add test leads, see conversion stats.",
    benefits: ["All leads in one place", "Source tracking", "Follow-up reminders"],
    modes: ["simulation", "live"],
    route: "/demo/crm",
    permissions: "None (test leads stay in this browser only)",
    cost: "free-browser",
    status: "available",
    upgrade: {
      label: "Get a CRM for my team",
      serviceKey: "ai-automation",
      servicePage: "/services/ai-automation",
    },
    livePaidOnly: [
      "Team logins and roles",
      "Real leads from WhatsApp, ads and website",
      "Reports and targets",
    ],
  },
  {
    id: "automation",
    name: "Business Process Automation",
    emoji: "⚙️",
    description:
      "Watch a workflow run step by step: trigger → data → decision → action → result. Includes API integration examples.",
    benefits: ["No copy-paste work", "Connects your tools", "Runs 24/7"],
    modes: ["simulation", "live"],
    route: "/demo/automation",
    permissions: "None",
    cost: "free-browser",
    status: "available",
    upgrade: {
      label: "Automate my workflow",
      serviceKey: "ai-automation",
      servicePage: "/services/ai-automation",
    },
    livePaidOnly: ["Real connections (Sheets, CRM, payments, calendar)", "Custom workflows"],
  },
  {
    id: "website",
    name: "Website Development",
    emoji: "🖥️",
    description:
      "Preview a business website with your business name, colour and services — instantly.",
    benefits: ["Mobile-friendly", "Built for Google", "Enquiry forms + WhatsApp"],
    modes: ["simulation"],
    route: "/demo/website",
    permissions: "None",
    cost: "free-browser",
    status: "available",
    upgrade: {
      label: "Build my website",
      serviceKey: "website",
      servicePage: "/services/ai-business-website",
    },
    livePaidOnly: ["Custom design and domain", "Hosting and analytics setup"],
  },
  {
    id: "social-media",
    name: "Facebook & Instagram Automation",
    emoji: "📱",
    description: "See comments and DMs answered automatically, with the enquiry moved to WhatsApp.",
    benefits: ["Reply to every comment", "DMs answered 24/7", "Enquiries never missed"],
    modes: ["simulation"],
    route: "/demo/social-media",
    permissions: "None",
    cost: "free-browser",
    status: "disabled", // owner, 1 Jan 2027: social media services are not shown
    upgrade: {
      label: "Automate my social media",
      serviceKey: "ai-automation",
      servicePage: "/services/ai-automation",
    },
    livePaidOnly: ["Connected to your Facebook Page and Instagram", "Real AI replies"],
  },
  {
    id: "ads",
    name: "AI Advertising",
    emoji: "📣",
    description:
      "Sample Facebook / Instagram ad previews for your industry, with targeting and lead flow.",
    benefits: ["Local targeting", "AI creatives", "Leads straight to chat"],
    modes: ["simulation"],
    route: "/demo/ads",
    permissions: "None",
    cost: "free-browser",
    status: "available",
    upgrade: {
      label: "Run ads for my business",
      serviceKey: "video-ads",
      servicePage: "/services/ai-video-ads",
    },
    livePaidOnly: ["Real campaigns (ad budget paid by you)", "Weekly results report"],
  },
];

export const getDemoService = (id: string) =>
  DEMO_SERVICES.find((s) => s.id === id && s.status !== "disabled");

export const MODE_LABEL: Record<DemoMode, string> = {
  simulation: "Interactive simulation",
  personalized: "Personalized 3-day trial",
  live: "Live integration (paid plan)",
};
