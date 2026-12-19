import { price, priceUsd } from "./pricing.ts";
// Extra, honest per-service content: problems, industries, pricing and capability facts.
// (Facts only – no invented client results.)

/** Marks text for translation (same as m() in src/i18n); pages render it with t(). */
const m = (s: string) => s;

export interface PriceCard {
  name: string;
  price: string;
  /** international (USD) price, same unit */
  usd?: string;
  unit?: string;
  note?: string;
  perks: string[];
  featured?: boolean;
  /** id in the CRM catalog (/api/catalog): the published price replaces `price` on the page */
  catalogId?: string;
}

export interface ServiceExtra {
  before: string[];
  after: string[];
  journey: { title: string; desc: string }[];
  shots: { src: string; title: string; desc: string }[];
  problems: { title: string; desc: string }[];
  industries: string[];
  facts: { value: string; label: string }[];
  pricing: PriceCard[];
}

export const SERVICE_EXTRAS: Record<string, ServiceExtra> = {
  "whatsapp-chatbot": {
    before: [
      m("Replies only during office hours"),
      m("Same 10 questions answered by hand"),
      m("Leads forgotten after the first chat"),
      m("No idea how many enquiries you missed"),
    ],
    after: [
      m("Every enquiry answered in seconds, 24/7"),
      m("Prices, timings & location answered automatically"),
      m("Automatic follow-ups until they book"),
      m("Dashboard + daily WhatsApp summary"),
    ],
    journey: [
      {
        title: m("Customer messages"),
        desc: m("On WhatsApp, Instagram or your website – any time of day."),
      },
      {
        title: m("AI answers instantly"),
        desc: m("Prices, services, timings – in Telugu, English or Hindi."),
      },
      {
        title: m("Appointment booked"),
        desc: m("Picks a day and time; confirmation + calendar link sent."),
      },
      {
        title: m("Your team is alerted"),
        desc: m("Hot leads and bookings reach you on WhatsApp with full context."),
      },
    ],
    shots: [
      {
        src: "/showcase/chatbot-1.webp",
        title: m("WhatsApp conversation"),
        desc: m("Your customers chat naturally and book in under a minute."),
      },
      {
        src: "/showcase/chatbot-2.webp",
        title: m("Leads dashboard"),
        desc: m("Every lead scored hot / warm / cold with source and next step."),
      },
    ],
    problems: [
      {
        title: m("Enquiries after 7 PM go cold"),
        desc: m("Customers message at night and book whoever replies first."),
      },
      {
        title: m("Staff answer the same questions"),
        desc: m("Prices, timings, location – dozens of times a day."),
      },
      {
        title: m("No follow-up"),
        desc: m("Leads that don't book on the first chat are simply forgotten."),
      },
    ],
    industries: [
      m("Clinics & hospitals"),
      m("Real estate"),
      m("Coaching & schools"),
      m("Salons & spas"),
      m("Restaurants"),
      m("Retail & D2C"),
    ],
    facts: [
      { value: m("~1.3s"), label: m("Average AI reply time (our live bot)") },
      { value: "24/7", label: m("Always answering") },
      { value: "3", label: m("Languages: Telugu · English · Hindi") },
    ],
    pricing: [
      {
        name: m("Starter"),
        price: `${price("starter")}`,
        usd: priceUsd("starter"),
        unit: " setup",
        note: m("+ small monthly support & AI usage plan – exact amount in your quotation"),
        perks: [
          m("WhatsApp AI agent 24/7"),
          m("FAQs, prices & menu buttons"),
          m("Appointment booking"),
          m("Monthly report"),
        ],
      },
      {
        name: m("Growth"),
        price: `${price("growth")}`,
        usd: priceUsd("growth"),
        unit: " setup",
        note: m("+ small monthly support & AI usage plan – exact amount in your quotation"),
        featured: true,
        perks: [
          m("Everything in Starter"),
          m("CRM dashboard & lead scoring"),
          m("Auto follow-ups"),
          m("Instagram + Messenger"),
        ],
      },
    ],
  },
  "voice-agent": {
    before: [
      m("Missed calls during busy hours"),
      m("New leads wait hours for a call-back"),
      m("Callers repeat the same script all day"),
      m("No record of what was said"),
    ],
    after: [
      m("Every call answered, day and night"),
      m("New leads called back in under 2 minutes"),
      m("AI qualifies and books; humans close"),
      m("Summary of every call sent to your team"),
    ],
    journey: [
      { title: m("Lead comes in"), desc: m("From an ad, website form or missed call.") },
      {
        title: m("AI calls in 2 minutes"),
        desc: m("Natural Telugu or English voice introduces your business."),
      },
      {
        title: m("Qualifies & books"),
        desc: m("Asks the right questions and books a visit or call."),
      },
      {
        title: m("Summary to your team"),
        desc: m("Hot leads are handed over with the full call summary."),
      },
    ],
    shots: [
      {
        src: "/showcase/voice-1.webp",
        title: m("Live call transcript"),
        desc: m("See exactly what the AI said and what the customer wanted."),
      },
      {
        src: "/showcase/voice-2.webp",
        title: m("Call summary alert"),
        desc: m("Your team gets the outcome and next step on WhatsApp."),
      },
    ],
    problems: [
      {
        title: m("Missed calls = missed revenue"),
        desc: m("Calls during busy hours or after closing go unanswered."),
      },
      {
        title: m("Slow callback to new leads"),
        desc: m("By the time someone calls back, the lead has moved on."),
      },
      {
        title: m("Costly call teams"),
        desc: m("Hiring and training callers for simple, repetitive calls."),
      },
    ],
    industries: [
      m("Clinics & diagnostics"),
      m("Real estate"),
      m("Education admissions"),
      m("Insurance & finance"),
      m("Service businesses"),
    ],
    facts: [
      { value: m("< 2 min"), label: m("Call-back to new leads") },
      { value: "24/7", label: m("Inbound & outbound") },
      { value: m("Telugu"), label: m("+ English natural voice") },
    ],
    pricing: [
      {
        name: m("Voice add-on"),
        price: `${price("voice")}`,
        usd: priceUsd("voice"),
        unit: " setup",
        note: m("+ monthly plan with call minutes – exact amount in your quotation"),
        perks: [
          m("AI voice agent (Telugu / English)"),
          m("Calls new leads instantly"),
          m("Qualifies & books appointments"),
          m("Call summaries to your team"),
        ],
      },
      {
        name: m("Pro (all-in-one)"),
        price: `${price("pro")}`,
        usd: priceUsd("pro"),
        unit: " setup",
        note: m("+ monthly plan with call minutes – exact amount in your quotation"),
        featured: true,
        perks: [
          m("Voice + WhatsApp + CRM"),
          m("Sales routing to your team"),
          m("Custom integrations"),
          m("Priority support"),
        ],
      },
    ],
  },
  "ai-automation": {
    before: [
      m("Copy-pasting leads between apps"),
      m("Reports built by hand every week"),
      m("Follow-ups depend on someone remembering"),
      m("Problems found days later"),
    ],
    after: [
      m("Leads flow automatically into your CRM"),
      m("Reports and alerts generated for you"),
      m("Follow-ups triggered by rules, every time"),
      m("Real-time alerts on WhatsApp"),
    ],
    journey: [
      {
        title: m("We map your process"),
        desc: m("A quick 10-minute call to find the repetitive work."),
      },
      {
        title: m("We build the workflow"),
        desc: m("WhatsApp, forms, sheets, CRM and email connected."),
      },
      { title: m("You approve & go live"), desc: m("Tested with real data before switching on.") },
      {
        title: m("We monitor & improve"),
        desc: m("Alerts if anything breaks; monthly improvements."),
      },
    ],
    shots: [
      {
        src: "/showcase/automation-1.webp",
        title: m("Lead workflow"),
        desc: m("New enquiry \u2192 qualify \u2192 CRM \u2192 team alert, fully automatic."),
      },
      {
        src: "/showcase/automation-2.webp",
        title: m("Daily summary on WhatsApp"),
        desc: m("Leads, bookings and follow-ups in one message every morning."),
      },
    ],
    problems: [
      {
        title: m("Manual copy-paste work"),
        desc: m("Leads, invoices and reports moved by hand between tools."),
      },
      {
        title: m("Leads slip between tools"),
        desc: m("WhatsApp, forms, sheets and CRM never stay in sync."),
      },
      { title: m("No real-time picture"), desc: m("You find out about problems days later.") },
    ],
    industries: [
      m("Agencies"),
      m("Real estate"),
      m("Clinics"),
      m("Manufacturing & distribution"),
      m("E-commerce"),
    ],
    facts: [
      { value: "7–14", label: m("Days to first live workflow") },
      { value: "24/7", label: m("Runs without your team") },
      { value: "100+", label: m("Apps we can connect") },
    ],
    pricing: [
      {
        name: m("Growth"),
        price: `${price("growth")}`,
        usd: priceUsd("growth"),
        unit: " setup",
        note: m("+ small monthly monitoring & support plan – in your quotation"),
        featured: true,
        perks: [
          m("Up to 3 automated workflows"),
          m("CRM & WhatsApp sync"),
          m("Dashboards & alerts"),
          m("Monitoring & fixes"),
        ],
      },
      {
        name: m("Custom workflow"),
        price: `from ${price("automation")}`,
        usd: `from ${priceUsd("automation")}`,
        note: m("one-time per workflow"),
        perks: [
          m("Scoped to your process"),
          m("Sheets, CRM, email, APIs"),
          m("Documentation & handover"),
          m("Optional maintenance"),
        ],
      },
    ],
  },
  "ai-business-website": {
    before: [
      m("Slow site that isn't mobile-friendly"),
      m("Visitors leave without enquiring"),
      m("Not found on Google"),
      m("No way to know where leads come from"),
    ],
    after: [
      m("Fast, mobile-first site in 7–14 days"),
      m("AI chat + WhatsApp button convert visitors"),
      m("Local SEO and Google Business setup"),
      m("Every enquiry tracked to its source"),
    ],
    journey: [
      { title: m("Share your details"), desc: m("Services, photos, prices – we do the writing.") },
      { title: m("Design preview"), desc: m("See your homepage design within days.") },
      { title: m("Launch"), desc: m("Domain, hosting, SSL, SEO and AI chat set up.") },
      { title: m("Leads to your WhatsApp"), desc: m("Every enquiry lands in your CRM and phone.") },
    ],
    shots: [
      {
        src: "/showcase/website-1.webp",
        title: m("Desktop & mobile design"),
        desc: m("A clean, fast site that works beautifully on phones."),
      },
      {
        src: "/showcase/website-2.webp",
        title: m("Enquiry alert"),
        desc: m("Website enquiries arrive on WhatsApp in seconds."),
      },
    ],
    problems: [
      {
        title: m("Website that doesn't convert"),
        desc: m("Visitors leave without enquiring or booking."),
      },
      { title: m("Slow & not mobile-friendly"), desc: m("Most of your visitors are on phones.") },
      { title: m("Not found on Google"), desc: m("No local SEO, no reviews, no structured data.") },
    ],
    industries: [
      m("Clinics"),
      m("Real estate projects"),
      m("Coaching & schools"),
      m("Restaurants & cafés"),
      m("Local services"),
    ],
    facts: [
      { value: "7–14", label: m("Days to launch") },
      { value: m("Mobile"), label: m("First design") },
      { value: m("AI chat"), label: m("Built in, 24/7") },
    ],
    pricing: [
      {
        name: m("Landing page"),
        price: "from ₹2,999",
        catalogId: "web_landing",
        unit: " one-time",
        note: m("Domain & hosting charged separately"),
        perks: [
          m("Single-page website"),
          m("Mobile responsive"),
          m("WhatsApp button"),
          m("Contact form"),
        ],
      },
      {
        name: m("Starter website"),
        price: "from ₹4,999",
        catalogId: "web_starter",
        unit: " one-time",
        note: m("Domain & hosting charged separately"),
        featured: true,
        perks: [
          m("Up to 5 standard pages"),
          m("Reusable template design"),
          m("WhatsApp button + contact form"),
          m("Basic SEO setup"),
        ],
      },
      {
        name: m("Custom AI website"),
        price: "Custom quote",
        note: m("Exact price in your quotation after we understand your scope"),
        perks: [
          m("AI chat that answers visitors 24/7"),
          m("Booking & lead forms to CRM"),
          m("Local SEO & Google setup"),
          m("More pages, blog or online shop"),
        ],
      },
    ],
  },
  "ai-video-ads": {
    before: [
      m("Expensive shoots for every ad"),
      m("Same creative runs for months"),
      m("English-only ads"),
      m("No variants to test"),
    ],
    after: [
      m("AI video ads without a shoot"),
      m("Fresh creatives every month"),
      m("Telugu & English voice-overs"),
      m("Multiple variants to find the winner"),
    ],
    journey: [
      { title: m("Share your offer"), desc: m("Product, audience and key message.") },
      { title: m("Script & storyboard"), desc: m("We write it and show you the frames.") },
      { title: m("First cut in 5 days"), desc: m("Reels, Shorts and feed sizes.") },
      { title: m("Test & improve"), desc: m("Variants for A/B testing; we refresh monthly.") },
    ],
    shots: [
      {
        src: "/showcase/video-1.webp",
        title: m("Storyboard frames"),
        desc: m("Hook, problem, solution and offer \u2013 scene by scene."),
      },
      {
        src: "/showcase/video-2.webp",
        title: m("Ad variants"),
        desc: m("Different hooks and formats ready for testing."),
      },
    ],
    problems: [
      {
        title: m("Video shoots are expensive"),
        desc: m("Crews, locations and edits for every new ad."),
      },
      { title: m("Ads go stale fast"), desc: m("You need fresh creatives every few weeks.") },
      {
        title: m("One version for everyone"),
        desc: m("No Telugu, no variants to test what works."),
      },
    ],
    industries: [
      m("Real estate launches"),
      m("Clinics"),
      m("Restaurants"),
      m("Retail & D2C"),
      m("Education"),
    ],
    facts: [
      { value: m("5 days"), label: m("First cut delivered") },
      { value: "3", label: m("Formats: Reels · Shorts · Feed") },
      { value: m("Telugu"), label: m("+ English voice-overs") },
    ],
    pricing: [
      {
        name: m("Single video"),
        price: `${price("video")}`,
        usd: priceUsd("video"),
        unit: "/video",
        perks: [
          m("15–30 sec AI video ad"),
          m("Script + voice-over"),
          m("2 revisions"),
          m("Reels / Shorts / Feed sizes"),
        ],
      },
      {
        name: m("Monthly pack"),
        price: `${price("video_pack")}`,
        usd: priceUsd("video_pack"),
        unit: "/month",
        featured: true,
        perks: [
          m("4 videos a month"),
          m("Variants for A/B testing"),
          m("Telugu & English"),
          m("Ad-ready exports"),
        ],
      },
    ],
  },
};
