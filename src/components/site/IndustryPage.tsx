import { Link } from "@tanstack/react-router";
import { ArrowLeft, Check, X, Sparkles } from "lucide-react";
import { WhatsAppButton } from "./WhatsAppButton";
import { BookCallLink } from "./BookCallLink";
import { GuideLinks } from "./GuideLinks";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { price } from "@/lib/pricing";
import { m, useLang, useT } from "@/i18n";
import { LOCALE_PATHS, type LocalePage } from "@/lib/seo";

/** FAQ answers name prices as {starter} / {growth}; the published amount is filled in after translation. */
const withPrices = (s: string) => s.replace(/\{(\w+)\}/g, (_, id: string) => price(id));

export interface IndustryMeta {
  slug: string;
  seoTitle: string;
  seoDescription: string;
  kicker: string;
  title: string;
  subtitle: string;
  before: string[];
  after: string[];
  /** heading above the features (default: "What your AI assistant does") */
  featuresTitle?: string;
  features: { title: string; desc: string }[];
  shots: { src: string; title: string }[];
  /** links to other pages, kept in the page language */
  linksTitle?: string;
  links?: { l: string; page: LocalePage }[];
  faq: { q: string; a: string }[];
}

export const INDUSTRIES: Record<string, IndustryMeta> = {
  clinics: {
    slug: "ai-chatbot-for-clinics-hyderabad",
    seoTitle: m("AI WhatsApp Chatbot for Clinics in Hyderabad | Visionary AI"),
    seoDescription: m(
      "AI WhatsApp assistant for Hyderabad clinics & hospitals: answers fees and timings in Telugu, English & Hindi, books appointments, sends reminders. Free trial.",
    ),
    kicker: m("For clinics · dental · hospitals · diagnostics"),
    title: m("An AI front desk for your clinic – on WhatsApp, 24/7"),
    subtitle: m(
      "Patients ask fees, doctor timings and location at any hour. Your AI assistant answers in Telugu, English or Hindi, books the appointment and sends a reminder – while your staff focus on patients.",
    ),
    before: [
      m("Night enquiries answered next morning"),
      m("Front desk repeats fees & timings all day"),
      m("No-shows from forgotten appointments"),
      m("Leads from ads lost in the chat list"),
    ],
    after: [
      m("Every patient answered in seconds, 24/7"),
      m("Fees, doctors, timings & location answered automatically"),
      m("Reminders before every appointment"),
      m("Every enquiry tracked with its source"),
    ],
    features: [
      {
        title: m("Appointment booking"),
        desc: m(
          "Patient picks a day and time; confirmation and calendar link are sent automatically.",
        ),
      },
      {
        title: m("Telugu, English & Hindi"),
        desc: m("Replies in the language the patient writes in – just like your receptionist."),
      },
      {
        title: m("Reminders & follow-ups"),
        desc: m("Automatic reminders cut no-shows; follow-ups for check-ups and recalls."),
      },
      {
        title: m("Google reviews"),
        desc: m("Happy patients get a review link after their visit to grow your rating."),
      },
    ],
    shots: [
      { src: "/showcase/chatbot-1.webp", title: m("Patient books an appointment at 10:42 PM") },
      { src: "/showcase/chatbot-2.webp", title: m("Every enquiry scored and tracked") },
    ],
    faq: [
      {
        q: m("Will it give medical advice?"),
        a: m(
          "No. It answers practical questions (fees, timings, doctors, location, booking) and hands anything medical to your team.",
        ),
      },
      {
        q: m("Does it work with our existing WhatsApp number?"),
        a: m(
          "Yes – after the free trial we connect it to your clinic's WhatsApp Business number using the official Meta API.",
        ),
      },
      {
        q: m("How much does it cost?"),
        a: m(
          "Setup starts at {starter} one-time, plus a small monthly support plan shared in your personalised quotation.",
        ),
      },
    ],
  },
  realestate: {
    slug: "ai-chatbot-for-real-estate-hyderabad",
    seoTitle: m("Real Estate AI WhatsApp Chatbot Hyderabad | Visionary AI"),
    seoDescription: m(
      "AI WhatsApp assistant for Hyderabad builders & agents: replies to ad leads in seconds, qualifies budget & BHK, books site visits. Free 3-day trial.",
    ),
    kicker: m("For builders · developers · real estate agents"),
    title: m("Turn every property enquiry into a site visit – automatically"),
    subtitle: m(
      "Leads from Meta ads and portals go cold in minutes. Your AI assistant replies instantly in Telugu or English, asks budget, BHK and location, books the site visit and alerts your sales team about hot buyers.",
    ),
    before: [
      m("Ad leads wait hours for a reply"),
      m("Sales team calls buyers without budget"),
      m("Site visits not confirmed or reminded"),
      m("No idea which ad brings real buyers"),
    ],
    after: [
      m("Every lead answered in seconds, day and night"),
      m("Budget, BHK, location & timeline captured"),
      m("Site visits booked with reminders"),
      m("Hot buyers routed to your team with full context"),
    ],
    features: [
      {
        title: m("Instant lead qualification"),
        desc: m("Asks budget, BHK, location and timeline; scores leads hot / warm / cold."),
      },
      {
        title: m("Site-visit booking"),
        desc: m("Offers slots and confirms visits; sends location and reminders."),
      },
      {
        title: m("Brochures & price lists"),
        desc: m("Shares project details, floor plans and price sheets on request."),
      },
      {
        title: m("Ad lead tracking"),
        desc: m("See which Meta / Google ads bring buyers who actually visit."),
      },
    ],
    shots: [
      {
        src: "/showcase/voice-1.webp",
        title: m("AI qualifies a 2BHK buyer and books a site visit"),
      },
      { src: "/showcase/automation-2.webp", title: m("Daily summary of leads on WhatsApp") },
    ],
    faq: [
      {
        q: m("Can it handle leads from Meta ads?"),
        a: m(
          "Yes – Click-to-WhatsApp ad leads are answered instantly and tagged with the ad they came from.",
        ),
      },
      {
        q: m("Can my sales team take over?"),
        a: m(
          "Anytime. Hot buyers are routed to your team with a summary, and they can reply in the same chat.",
        ),
      },
      {
        q: m("How much does it cost?"),
        a: m(
          "Growth setup is {growth} one-time, plus a small monthly support plan shared in your personalised quotation.",
        ),
      },
    ],
  },
  restaurants: {
    slug: "ai-chatbot-for-restaurants-hyderabad",
    seoTitle: m("Restaurant AI WhatsApp Chatbot Hyderabad | Visionary AI"),
    seoDescription: m(
      "AI WhatsApp assistant for Hyderabad restaurants & cafes: shares menu and prices, takes table bookings, answers in Telugu, English & Hindi. Free trial.",
    ),
    kicker: m("For restaurants · cafes · cloud kitchens · caterers"),
    title: m("Answer every food enquiry on WhatsApp – even at peak hours"),
    subtitle: m(
      "Customers ask for the menu, prices, timings and table availability while your staff are busy serving. Your AI assistant replies in seconds in Telugu, English or Hindi and takes the booking.",
    ),
    before: [m("Menu questions missed during rush hours"), m("Staff answer the same timing & location questions"), m("Table bookings lost in calls and chats"), m("Party and catering enquiries not followed up")],
    after: [m("Every customer answered in seconds, 24/7"), m("Menu, prices, timings & location answered automatically"), m("Table bookings confirmed on WhatsApp"), m("Party & catering leads tracked for follow-up")],
    features: [
      { title: m("Menu & prices"), desc: m("Shares your menu, prices and today's specials the moment a customer asks.") },
      { title: m("Table booking"), desc: m("Customer picks a day, time and number of guests; the booking is confirmed on WhatsApp.") },
      { title: m("Party & catering enquiries"), desc: m("Collects date, guests and budget, then passes the lead to your manager to close.") },
      { title: m("Google reviews"), desc: m("Happy customers get a review link after their visit to grow your rating.") },
    ],
    shots: [
      { src: "/showcase/chatbot-1.webp", title: m("Customer books a table for Saturday dinner") },
      { src: "/showcase/chatbot-2.webp", title: m("Every enquiry tracked with its source") },
    ],
    faq: [
      { q: m("Can customers order and pay through the chatbot?"), a: m("It takes order and booking enquiries and passes them to your team. Online payment or POS integration is scoped separately in your quotation.") },
      { q: m("Can it reply in Telugu?"), a: m("Yes – it replies in Telugu, English or Hindi, in the language the customer writes in.") },
      { q: m("How much does it cost?"), a: m("Setup starts at {starter} one-time, plus a small monthly support plan shared in your personalised quotation.") },
    ],
  },
  coaching: {
    slug: "ai-chatbot-for-coaching-institutes-hyderabad",
    seoTitle: m("Coaching Institute AI WhatsApp Chatbot | Visionary AI"),
    seoDescription: m(
      "AI WhatsApp assistant for Hyderabad coaching centres: answers fees and batch timings, books demo classes, follows up admissions in Telugu, English & Hindi.",
    ),
    kicker: m("For coaching · tuition · schools · training institutes"),
    title: m("Turn every course enquiry into a demo class – on WhatsApp"),
    subtitle: m(
      "Students and parents ask about fees, batches and timings in the evening and on weekends. Your AI assistant answers in Telugu, English or Hindi, books a demo class and reminds them to come.",
    ),
    before: [m("Evening and weekend enquiries answered late"), m("Counsellors repeat fees & batch details all day"), m("Demo class no-shows"), m("Admission leads from ads not followed up")],
    after: [m("Every student and parent answered in seconds, 24/7"), m("Fees, batches, timings & location answered automatically"), m("Demo classes booked with reminders"), m("Every admission lead scored and followed up")],
    features: [
      { title: m("Fees & batch details"), desc: m("Answers course fees, batch timings, duration and location the moment someone asks.") },
      { title: m("Demo class booking"), desc: m("Student picks a demo slot; confirmation and a reminder are sent automatically.") },
      { title: m("Admission follow-ups"), desc: m("Interested students are scored and followed up, so your counsellors call the right people first.") },
      { title: m("Parents in their language"), desc: m("Replies in Telugu, English or Hindi – whichever the parent writes in.") },
    ],
    shots: [
      { src: "/showcase/chatbot-1.webp", title: m("Parent books a demo class at 9:15 PM") },
      { src: "/showcase/chatbot-2.webp", title: m("Every enquiry tracked with its source") },
    ],
    faq: [
      { q: m("Can it share fees and batch details exactly as we set them?"), a: m("Yes. It only shares the fees, batches and offers you give us; anything else goes to your counsellor.") },
      { q: m("Does it work with our existing WhatsApp number?"), a: m("Yes – after the free trial we connect it to your institute's WhatsApp Business number using the official Meta API.") },
      { q: m("How much does it cost?"), a: m("Setup starts at {starter} one-time, plus a small monthly support plan shared in your personalised quotation.") },
    ],
  },
  salons: {
    slug: "ai-chatbot-for-salons-hyderabad",
    seoTitle: m("Salon & Spa AI WhatsApp Chatbot Hyderabad | Visionary AI"),
    seoDescription: m("AI WhatsApp assistant for Hyderabad salons, spas & beauty parlours: shares service prices, books appointments, sends reminders in Telugu, English & Hindi."),
    kicker: m("For salons · spas · beauty parlours · bridal studios"),
    title: m("Fill your salon chairs from WhatsApp – while your hands are busy"),
    subtitle: m("Customers ask for prices, timings and free slots while you are with a client. Your AI assistant replies in Telugu, English or Hindi, books the appointment and sends a reminder."),
    before: [
      m("Messages unanswered while you are with a client"),
      m("Price list sent by hand many times a day"),
      m("Two people booked for the same time"),
      m("Empty chairs when customers forget to come"),
    ],
    after: [
      m("Every customer gets a reply in seconds, day and night"),
      m("Services, prices, timings & location answered automatically"),
      m("Only free slots are offered"),
      m("Reminders before every appointment"),
    ],
    features: [
      { title: m("Appointment booking"), desc: m("Customer picks the service, day and time on WhatsApp and gets a confirmation at once.") },
      { title: m("Service & price list"), desc: m("Shares hair, skin, nail and bridal service prices exactly as you set them.") },
      { title: m("Bridal & party enquiries"), desc: m("Collects the date, place and number of people, then passes the lead to you to close.") },
      { title: m("Google reviews"), desc: m("Happy customers get a review link after their visit to grow your rating.") },
    ],
    shots: [
      { src: "/showcase/chatbot-1.webp", title: m("Sample WhatsApp chat that ends in a booking") },
      { src: "/showcase/chatbot-2.webp", title: m("Every enquiry tracked with its source") },
    ],
    faq: [
      { q: m("Can customers choose their stylist?"), a: m("The assistant can note the preferred stylist with the booking. Separate calendars for each stylist are scoped in your quotation.") },
      { q: m("Will it give discounts on its own?"), a: m("No. It only shares the prices and offers you approve; anything else comes to you.") },
      { q: m("How much does it cost?"), a: m("Setup starts at {starter} one-time. Automatic follow-ups and review requests are part of the {growth} plan. A small monthly support plan is shared in your personalised quotation.") },
    ],
  },
  agency: {
    slug: "ai-automation-agency-hyderabad",
    seoTitle: m("AI Automation Agency in Hyderabad | Visionary AI"),
    seoDescription: m("Hyderabad AI automation agency for small businesses: WhatsApp AI assistants, voice agents, websites and CRM in Telugu, English & Hindi. Free 3-day trial."),
    kicker: m("AI automation agency · Hyderabad"),
    title: m("An AI automation agency in Hyderabad that answers your customers for you"),
    subtitle: m("We set up AI assistants that reply on WhatsApp, answer calls, book appointments and keep every enquiry in one place. You see it working with your own business details before you pay."),
    before: [
      m("Enquiries after work hours wait until morning"),
      m("The same questions typed again and again"),
      m("Leads spread across WhatsApp, calls and Instagram"),
      m("Nobody remembers to follow up"),
    ],
    after: [
      m("Every customer gets a reply in seconds, day and night"),
      m("Your team steps in only when a person is needed"),
      m("Every enquiry saved with its source"),
      m("Reminders and follow-ups go out on time"),
    ],
    featuresTitle: m("What we set up for you"),
    features: [
      { title: m("WhatsApp AI assistant"), desc: m("Answers questions, shares your prices and books appointments on the official WhatsApp Business Platform.") },
      { title: m("AI voice agent for calls"), desc: m("Talks to callers in Telugu, English or Hindi and passes the details to your team.") },
      { title: m("Workflow automation & CRM"), desc: m("Connects your forms, sheets, WhatsApp and CRM so nothing is copied by hand.") },
      { title: m("Websites & AI video ads"), desc: m("Business websites with an AI chat, and short video ads that bring people to your WhatsApp.") },
    ],
    shots: [
      { src: "/showcase/automation-1.webp", title: m("An automation connecting enquiries to the CRM") },
      { src: "/showcase/chatbot-2.webp", title: m("Every enquiry tracked with its source") },
    ],
    linksTitle: m("See each service and industry"),
    links: [
      { l: m("WhatsApp AI assistant"), page: "whatsapp-chatbot" },
      { l: m("AI voice agent for calls"), page: "voice-agent" },
      { l: m("Workflow automation & CRM"), page: "ai-automation" },
      { l: m("AI for clinics"), page: "clinics" },
      { l: m("AI for real estate"), page: "realestate" },
      { l: m("AI for restaurants"), page: "restaurants" },
      { l: m("AI for coaching institutes"), page: "coaching" },
      { l: m("AI for salons"), page: "salons" },
    ],
    faq: [
      { q: m("What does an AI automation agency do?"), a: m("It finds the repeated work in your business – replies, bookings, reminders, data entry – and sets up AI tools to do it, connected to the apps you already use.") },
      { q: m("Do you work only in Hyderabad?"), a: m("We are based in Hyderabad and work with businesses across India. Setup, testing and support are done online, on WhatsApp and on calls.") },
      { q: m("How long does the setup take?"), a: m("Starter and Growth plans usually go live in 7–14 days. Voice agents and custom integrations take 2–4 weeks.") },
      { q: m("How much does it cost?"), a: m("Setup starts at {starter} one-time, plus a small monthly support plan shared in your personalised quotation.") },
    ],
  },
};

export function IndustryPage({ data }: { data: IndustryMeta }) {
  const t = useT();
  const lang = useLang();
  return (
    <div className="min-h-screen bg-canvas text-neutral-100 antialiased">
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
              <ArrowLeft className="size-3.5" /> {t("Back to home")}
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 pt-16 pb-12 sm:pt-24">
        <p className="text-xs font-medium uppercase tracking-widest text-accent-cyan">
          {t(data.kicker)}
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          {t(data.title)}
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
          {t(data.subtitle)}
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            to={LOCALE_PATHS.trial[lang]}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#20BF5B]"
          >
            <Sparkles className="size-4" /> {t("Start 3-day free trial")}
          </Link>
          <WhatsAppButton
            serviceKey="whatsapp-chatbot"
            source={`industry-${data.slug}`}
            label="Chat on WhatsApp"
            variant="ghost"
          />
        </div>
        <BookCallLink className="mt-4" />
      </section>

      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-white/5 bg-surface p-6">
            <div className="text-sm font-semibold uppercase tracking-widest text-rose-400">
              {t("Before")}
            </div>
            <ul className="mt-4 space-y-3">
              {data.before.map((b) => (
                <li key={b} className="flex gap-3 text-sm text-zinc-400">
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
              {data.after.map((a) => (
                <li key={a} className="flex gap-3 text-sm text-zinc-200">
                  <Check className="mt-0.5 size-4 shrink-0 text-[#25D366]" />
                  {t(a)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-12">
        <h2 className="text-3xl font-semibold tracking-tight text-white">
          {data.featuresTitle ? t(data.featuresTitle) : t("What your AI assistant does")}
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.features.map((f) => (
            <div key={f.title} className="rounded-2xl border border-white/5 bg-surface p-6">
              <div className="text-base font-semibold text-white">{t(f.title)}</div>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{t(f.desc)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-12">
        <h2 className="text-3xl font-semibold tracking-tight text-white">
          {t("See it in action")}
        </h2>
        <p className="mt-2 text-sm text-zinc-400">{t("Sample screens with demo data.")}</p>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {data.shots.map((s) => (
            <figure
              key={s.src}
              className="overflow-hidden rounded-3xl border border-white/10 bg-surface"
            >
              <img
                src={s.src}
                alt={t(s.title)}
                width={1200}
                height={750}
                loading="lazy"
                decoding="async"
                className="w-full"
              />
              <figcaption className="p-5 text-sm font-semibold text-white">{t(s.title)}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {data.links && data.linksTitle && (
        <section className="mx-auto max-w-6xl px-6 py-12">
          <h2 className="text-3xl font-semibold tracking-tight text-white">{t(data.linksTitle)}</h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {data.links.map((x) => (
              <li key={x.page}>
                <Link
                  to={LOCALE_PATHS[x.page][lang]}
                  className="block h-full rounded-2xl border border-white/5 bg-surface p-5 text-sm font-medium text-neutral-100 transition hover:border-accent-cyan/40"
                >
                  {t(x.l)} →
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <GuideLinks
        show={[
          data.slug.includes("clinics")
            ? "ai-whatsapp-appointment-booking-for-clinics"
            : data.slug.includes("real-estate")
              ? "whatsapp-lead-follow-up-for-real-estate"
              : "whatsapp-business-app-vs-api",
          "whatsapp-chatbot-price-in-india",
          "questions-before-buying-a-whatsapp-chatbot",
        ]}
      />

      <section className="mx-auto max-w-3xl px-6 py-12">
        <h2 className="text-3xl font-semibold tracking-tight text-white">{t("FAQ")}</h2>
        <div className="mt-6 space-y-3">
          {data.faq.map((f) => (
            <details key={f.q} className="rounded-2xl border border-white/5 bg-surface p-5">
              <summary className="cursor-pointer text-sm font-medium text-neutral-100">
                {t(f.q)}
              </summary>
              <p className="mt-3 text-sm text-zinc-400">{withPrices(t(f.a))}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="border-t border-white/5">
        <div className="mx-auto max-w-4xl px-6 py-16 text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-white">
            {t("Try it free for 3 days")}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm text-zinc-400">
            {t(
              "Trained on your own services and prices in minutes. No card needed. Hyderabad · Telangana · Andhra Pradesh.",
            )}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to={LOCALE_PATHS.trial[lang]}
              className="inline-flex items-center justify-center rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#20BF5B]"
            >
              {t("Start free trial")}
            </Link>
            <WhatsAppButton
              serviceKey="whatsapp-chatbot"
              source={`industry-${data.slug}-bottom`}
              label="WhatsApp +91 94910 71248"
              variant="ghost"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
