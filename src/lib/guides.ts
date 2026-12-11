// Guides (blog). Plain, practical answers for business owners. Rules: no invented statistics,
// no client names or results we cannot show, no Meta prices (they change – we link to Meta's own pages).
export type Guide = {
  slug: string;
  title: string;
  /** browser / Google title, ≤ 60 characters */
  seoTitle: string;
  description: string;
  published: string; // YYYY-MM-DD
  minutes: number;
  intro: string;
  sections: { h: string; p: string[]; list?: string[] }[];
  faq: { q: string; a: string }[];
  cta: { text: string; to: string };
  /** short label on cards, e.g. "WhatsApp basics" */
  tag: string;
  icon: "message" | "stethoscope" | "list";
  /** one key takeaway shown in a highlight box */
  note: string;
  /** the most relevant page on our site */
  related: { text: string; to: string };
};

export const GUIDES: Guide[] = [
  {
    slug: "whatsapp-business-app-vs-api",
    tag: "WhatsApp basics",
    icon: "message",
    note: "Switch to the Business Platform when manual replies start costing you customers – not before.",
    related: { text: "WhatsApp AI chatbot service", to: "/services/whatsapp-chatbot" },
    seoTitle: "WhatsApp Business App vs API | Visionary AI",
    title: "WhatsApp Business App vs WhatsApp Business API: which does your business need?",
    description:
      "The free WhatsApp Business app vs the official WhatsApp Business Platform (API) in plain words: team access, automation, AI replies, costs and when to switch.",
    published: "2026-12-11",
    minutes: 6,
    intro:
      "Most small businesses in Hyderabad start on the free WhatsApp Business app. As enquiries grow, owners ask whether they need the \"API\". Here is the difference, without jargon.",
    sections: [
      {
        h: "The WhatsApp Business app (free)",
        p: [
          "The app runs on your phone. You get a business profile, catalogue, quick replies, labels and a simple away message.",
          "It works well when one or two people answer every chat themselves. Replies are manual, so enquiries that arrive at night or during busy hours wait.",
        ],
      },
      {
        h: "The WhatsApp Business Platform (API)",
        p: [
          "The Business Platform is Meta's official way for software to send and receive WhatsApp messages on your number. There is no app on a phone – messages flow into a system such as an AI assistant or a CRM.",
          "This is what makes 24/7 automatic replies, appointment booking, lead tracking and a shared team inbox possible.",
        ],
        list: [
          "Several team members can work on the same number.",
          "An AI assistant can answer common questions instantly and hand complex chats to a person.",
          "Every enquiry can be saved to a CRM with its source (ad, website, walk-in).",
          "Messages you start yourself (reminders, offers) use templates that Meta approves first.",
        ],
      },
      {
        h: "What does it cost?",
        p: [
          "Meta charges for some messages on the Business Platform, based on the message category and the customer's country. Replies to a customer inside the 24-hour window after their last message are handled differently from messages your business starts. Meta publishes its current rates on its developer pages, and they change from time to time.",
          "At Visionary AI Automations we pass Meta's message charges through at cost, without markup. Our own setup price is shown on our pricing section.",
        ],
      },
      {
        h: "When should you move to the API?",
        p: ["A simple rule: switch when manual replies start costing you customers."],
        list: [
          "You miss enquiries at night, on Sundays or during rush hours.",
          "More than one person needs to answer chats.",
          "You run Meta ads that send people to WhatsApp and want to know which ad brought each lead.",
          "You want automatic booking, reminders or follow-ups.",
        ],
      },
      {
        h: "Can I keep my existing number?",
        p: [
          "Usually yes. Depending on your setup, the number either moves fully to the Business Platform or, where Meta supports it, keeps working in the Business app alongside the Platform. We check which option fits before we start, so you don't lose your chats or your number.",
        ],
      },
    ],
    faq: [
      {
        q: "Is the WhatsApp Business API official?",
        a: "Yes. The WhatsApp Business Platform is provided by Meta. We connect it through Meta's official Cloud API.",
      },
      {
        q: "Do I need a registered business?",
        a: "Meta asks for business details, and business verification unlocks higher messaging limits. We guide you through the steps.",
      },
    ],
    cta: { text: "Try a free 3-day AI WhatsApp trial", to: "/trial" },
  },
  {
    slug: "ai-whatsapp-appointment-booking-for-clinics",
    tag: "Clinics",
    icon: "stethoscope",
    note: "The assistant handles fees, timings and bookings. Anything medical always goes to your team.",
    related: { text: "AI chatbot for clinics in Hyderabad", to: "/ai-chatbot-for-clinics-hyderabad" },
    seoTitle: "AI WhatsApp Appointment Booking for Clinics | Visionary AI",
    title: "How an AI WhatsApp assistant books appointments for clinics",
    description:
      "How an AI WhatsApp assistant answers patients in Telugu, English or Hindi, books appointments, sends reminders and passes medical questions to your team.",
    published: "2026-12-11",
    minutes: 5,
    intro:
      "Patients message clinics at all hours with the same questions: fees, doctor timings, location and \"can I come today?\". Here is how an AI assistant handles this on WhatsApp – and where your staff stay in control.",
    sections: [
      {
        h: "1. The patient writes – in any of three languages",
        p: [
          "The assistant replies in the language the patient uses: Telugu, English or Hindi. It answers practical questions from the information your clinic gives us – fees, doctors, timings, address and parking.",
        ],
      },
      {
        h: "2. It offers free appointment slots",
        p: [
          "When the patient wants to visit, the assistant shows free slots from your schedule. The patient taps a time and gets a confirmation on WhatsApp.",
        ],
      },
      {
        h: "3. Reminders before the visit",
        p: ["A reminder before the appointment helps reduce no-shows. Patients can reply to reschedule."],
      },
      {
        h: "4. Medical questions go to your team",
        p: [
          "The assistant does not give medical advice. Symptoms, reports and anything clinical are passed to your staff, with the full chat, so nobody has to ask the patient again.",
        ],
      },
      {
        h: "5. Every enquiry is tracked",
        p: [
          "Each conversation is saved with its source, so you can see how many enquiries came from Google, Instagram or your ads, and how many booked.",
        ],
      },
      {
        h: "What you need to start",
        p: ["A WhatsApp number for the clinic, your fees and timings, doctor schedules and the rules the assistant must follow. We set it up and test it with you before it goes live."],
      },
    ],
    faq: [
      {
        q: "Will the AI give medical advice?",
        a: "No. It handles practical questions and bookings only, and passes anything medical to your team.",
      },
      {
        q: "Can we see the replies before going live?",
        a: "Yes. You can test it on our demo number during the free 3-day trial with your own clinic details.",
      },
    ],
    cta: { text: "See the clinic AI assistant", to: "/ai-chatbot-for-clinics-hyderabad" },
  },
  {
    slug: "questions-before-buying-a-whatsapp-chatbot",
    tag: "Buying guide",
    icon: "list",
    note: "Get every answer in writing, and test the chatbot with your own business details before you pay.",
    related: { text: "Compare our plans and prices", to: "/#pricing" },
    seoTitle: "8 Questions Before Buying a WhatsApp Chatbot | Visionary AI",
    title: "8 questions to ask before you buy a WhatsApp chatbot",
    description:
      "A checklist for business owners: official API, Telugu & Hindi support, human handover, data privacy (DPDP Act), data ownership, real costs and a free trial.",
    published: "2026-12-11",
    minutes: 5,
    intro:
      "Chatbot offers are everywhere. These eight questions help you compare any provider – including us – before you pay.",
    sections: [
      {
        h: "The checklist",
        p: ["Ask each provider these questions and get the answers in writing."],
        list: [
          "Does it use Meta's official WhatsApp Business Platform? Unofficial tools can get numbers blocked.",
          "Can it reply in your customers' languages, such as Telugu and Hindi, not only English?",
          "What happens when the bot cannot answer? There should be a clear handover to a person.",
          "Will it only say what you approve? Prices, offers and promises must come from you.",
          "Where is customer data stored, and how is it deleted on request? India's Digital Personal Data Protection Act, 2023 applies to personal data you collect.",
          "Who owns the chat history and leads if you stop the service?",
          "What are all the costs – setup, monthly support and Meta's message charges – and are any marked up?",
          "Can you try it with your own business details before paying?",
        ],
      },
      {
        h: "How we answer them",
        p: [
          "We use Meta's official Cloud API, reply in Telugu, English and Hindi, hand over to your team when needed and only use the prices and rules you give us. Our setup prices are published, Meta's charges are passed through at cost, and every plan starts with a free 3-day trial.",
        ],
      },
    ],
    faq: [
      {
        q: "Is a free trial really free?",
        a: "Yes. The 3-day trial runs on our demo number with your business details. No card is needed.",
      },
    ],
    cta: { text: "Start the free 3-day trial", to: "/trial" },
  },
];

export const getGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);
