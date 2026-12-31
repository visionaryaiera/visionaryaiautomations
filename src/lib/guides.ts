// Guides (blog). Plain, practical answers for business owners. Rules: no invented statistics,
// no client names or results we cannot show, no Meta prices (they change – we link to Meta's own pages).
import { price } from "./pricing.ts";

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
  {
    slug: "whatsapp-chatbot-price-in-india",
    tag: "Prices",
    icon: "list",
    note: "Ask for three numbers before you compare: one-time setup, monthly support, and Meta's message charges.",
    related: { text: "Full price list and quote builder", to: "/pricing" },
    seoTitle: "WhatsApp Chatbot Price in India | Visionary AI",
    title: "WhatsApp chatbot price in India: what you pay for, and what we charge",
    description:
      "What a WhatsApp AI chatbot costs in India: setup, monthly support and Meta's message charges in plain words, with our own published setup prices.",
    published: "2026-12-31",
    minutes: 5,
    intro:
      "\"How much is a WhatsApp chatbot?\" has no single answer, because a price can hide very different things. Here are the parts of the cost, our own published prices, and what to check before you pay anyone.",
    sections: [
      {
        h: "The three parts of the cost",
        p: ["Almost every offer is made of the same three parts. Ask for each one separately."],
        list: [
          "Setup (one time): connecting your number, teaching the assistant your services and prices, and testing it.",
          "Monthly support: hosting, AI usage, updates and help when something changes.",
          "Meta's message charges: paid for some messages on the official WhatsApp Business Platform. Meta publishes the current rates and changes them from time to time.",
        ],
      },
      {
        h: "Our setup prices",
        p: ["These are our published one-time setup prices. They exclude GST (18% is added on the invoice)."],
        list: [
          `Starter – ${price("starter")}: WhatsApp AI agent 24/7, replies in Telugu, English and Hindi, FAQs and prices, appointment booking, monthly report.`,
          `Growth – ${price("growth")}: everything in Starter, plus a CRM dashboard, lead scoring, automatic follow-ups, Instagram and Messenger, and review requests.`,
          `Pro – ${price("pro")}: everything in Growth, plus an AI voice agent, sales routing to your team and custom integrations.`,
          "Enterprise: a custom quotation for large teams with many locations.",
        ],
      },
      {
        h: "What is paid monthly?",
        p: [
          "A small monthly support plan covers hosting, updates and AI usage. The exact amount depends on how many chats you get, so it is written in your quotation before you decide.",
          "Meta's message charges are passed through at cost, without markup.",
        ],
      },
      {
        h: "What makes the price go up?",
        p: ["The number of things the assistant has to do matters more than the size of your business."],
        list: [
          "Connecting to other software, such as your CRM, billing or booking system.",
          "Phone calls answered by an AI voice agent, not only chat.",
          "Several branches with different prices, staff or timings.",
          "Automatic follow-ups and offers that your business sends first.",
        ],
      },
      {
        h: "When is a chatbot not worth it?",
        p: [
          "If you get only a few messages a day and answer them quickly yourself, the free WhatsApp Business app with quick replies is enough. A chatbot pays off when enquiries wait, get lost, or arrive while you sleep.",
        ],
      },
      {
        h: "How to compare two offers",
        p: ["Put the offers side by side and check these points."],
        list: [
          "Does it use Meta's official WhatsApp Business Platform?",
          "Is the monthly amount written down, with what it includes?",
          "Are Meta's charges marked up?",
          "Can you test it with your own business details before paying?",
          "Who keeps the chats and leads if you stop?",
        ],
      },
    ],
    faq: [
      {
        q: "What is the lowest price for a WhatsApp AI chatbot?",
        a: `Our Starter setup is ${price("starter")} one-time, excluding GST, plus a small monthly support plan shown in your quotation.`,
      },
      {
        q: "How do I pay?",
        a: "50% advance to start and 50% when it goes live.",
      },
      {
        q: "Can I try it before paying?",
        a: "Yes. The 3-day trial is free, runs on our demo number with your business details, and needs no card.",
      },
    ],
    cta: { text: "Start the free 3-day trial", to: "/trial" },
  },
  {
    slug: "whatsapp-lead-follow-up-for-real-estate",
    tag: "Real estate",
    icon: "message",
    note: "Answer first, ask four questions, offer a visit. Everything else is a job for your sales person.",
    related: {
      text: "AI chatbot for real estate in Hyderabad",
      to: "/ai-chatbot-for-real-estate-hyderabad",
    },
    seoTitle: "WhatsApp Lead Follow-up for Real Estate | Visionary AI",
    title: "How builders and agents can follow up property leads on WhatsApp",
    description:
      "A simple WhatsApp follow-up plan for property leads: the first reply, four questions to ask, booking the site visit, reminders and when a person takes over.",
    published: "2026-12-31",
    minutes: 5,
    intro:
      "A buyer who asks about a flat usually asks more than one builder. The enquiry is lost when the reply comes late, or when nobody writes again after the brochure. Here is a plan you can follow by hand today, and the parts an AI assistant can do for you.",
    sections: [
      {
        h: "1. Reply first, brochure second",
        p: [
          "Answer the question the buyer asked. If they ask the price of a 2BHK, give the starting price and the location in two lines, then offer the brochure. A PDF with no answer often ends the chat.",
        ],
      },
      {
        h: "2. Ask four things, one at a time",
        p: [
          "Four answers tell you whether to call now or later. Ask them in the chat, one per message, not as a form.",
        ],
        list: [
          "Budget: a range is enough.",
          "Size: 2BHK, 3BHK, villa or plot.",
          "Area: where they want to live, or are they investing?",
          "Time: do they want to buy now, in a few months, or are they only looking?",
        ],
      },
      {
        h: "3. Offer a site visit with a time",
        p: [
          "\"Come any time\" rarely brings anyone. Offer two times, such as Saturday 11 AM or Sunday 4 PM. When they pick one, send the location pin, the name of the person they will meet, and a reminder before the visit.",
        ],
      },
      {
        h: "4. Follow up, then stop",
        p: [
          "If the buyer goes quiet, write again with something useful: a unit that fits their budget, a price list, or a new visit time. \"Any update?\" gives them no reason to answer.",
          "On the official WhatsApp Business Platform, a message you send more than 24 hours after the buyer last wrote must use a template approved by Meta. Write only to people who contacted you or agreed to hear from you, and stop when they ask you to.",
        ],
      },
      {
        h: "What an AI assistant can do",
        p: ["The same plan, at any hour, in Telugu, English or Hindi:"],
        list: [
          "Answers from the project details, prices and floor plans you give us.",
          "Asks budget, size, area and time, and marks the lead hot, warm or cold.",
          "Offers visit times, confirms the booking and sends reminders.",
          "Saves the lead with its source, so you see which ad brought it.",
        ],
      },
      {
        h: "What should stay with a person",
        p: [
          "Price negotiation, loan advice, legal and approval questions, and the visit itself. The assistant passes these to your sales team with the full chat, so the buyer does not have to repeat anything.",
        ],
      },
    ],
    faq: [
      {
        q: "Can it answer leads from Facebook and Instagram ads?",
        a: "Yes. When someone opens WhatsApp from your ad, the assistant answers and the lead is saved with the ad it came from.",
      },
      {
        q: "Which package includes follow-ups and lead scoring?",
        a: `Growth. Its setup is ${price("growth")} one-time, excluding GST, plus a monthly support plan shown in your quotation.`,
      },
      {
        q: "Can I try it with my own project?",
        a: "Yes. The 3-day trial is free, runs on our demo number with your project details, and needs no card.",
      },
    ],
    cta: { text: "Start the free 3-day trial", to: "/trial" },
  },
];

export const getGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);
