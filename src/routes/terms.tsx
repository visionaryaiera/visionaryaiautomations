import { createFileRoute, Link } from "@tanstack/react-router";
import { LanguageSwitcher } from "@/components/site/LanguageSwitcher";
import { LocaleRedirect } from "@/components/site/LocaleRedirect";
import { m, useLang, useT } from "@/i18n";
import { LOCALE_PATHS, localeLinks } from "@/lib/seo";

const TITLE = "Terms of Service — Visionary AI Automations";
const DESC = "Terms governing use of Visionary AI Automations' website and services.";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: "https://www.visionaryaiautomations.com/terms" },
    ],
    links: localeLinks("terms", "en"),
  }),
  component: () => (
    <>
      <LocaleRedirect page="terms" />
      <TermsPage />
    </>
  ),
});

// Owner-approved policy (17 Dec 2026). Change the English text only with the owner's approval,
// then update the same keys in src/i18n/te.ts and hi.ts.
const REFUNDS: [string, string][] = [
  [m("Try before you pay:"), m("the 3-day free trial needs no payment.")],
  [m("Setup payment:"), m("50% advance to start, 50% at go-live (UPI, bank transfer or payment link). Prices exclude GST (18% added on the invoice). An invoice is provided for every payment.")],
  [m("Cancelling before work starts:"), m("if you cancel before we begin work on your project, the advance is refunded in full.")],
  [m("Cancelling after work starts:"), m("the advance covers work already done and is not refundable. The go-live balance is not charged if the project is cancelled before go-live.")],
  [m("Monthly plans:"), m("no lock-in. Cancel anytime with 30 days' notice. The current billing period already paid is not refunded. Yearly plans can be cancelled at renewal; the current year is not refunded.")],
  [m("Third-party charges"), m("(WhatsApp/Meta conversation charges, call minutes, domain, hosting, ad budgets and other subscriptions) are paid to those providers and are not refundable by us.")],
  [m("Bug fixes:"), m("for 30 days after handover we fix defects in what we delivered at no extra cost, unless your agreement says otherwise.")],
  [m("No result guarantees:"), m("we do not promise leads, sales, rankings or other business results.")],
  [m("How refunds are paid:"), m("approved refunds go back to the original payment method within 7 working days. Your bank may take a few more days to show it. To request one, WhatsApp us with your invoice number.")],
];

export function TermsPage() {
  const t = useT(), lang = useLang();
  const h2 = "text-lg font-semibold text-white";
  return (
    <main className="min-h-screen bg-canvas text-neutral-100 font-sans">
      <div className="mx-auto max-w-3xl px-6 py-24">
        <Link to={LOCALE_PATHS.home[lang]} className="text-xs uppercase tracking-widest text-accent-cyan">
          ← {t("Back home")}
        </Link>
        <LanguageSwitcher className="float-right" />
        <h1 className="mt-6 text-4xl font-semibold tracking-tight">{t("Terms of Service")}</h1>
        <p className="mt-4 text-sm text-zinc-500">{t("Last updated: 17 December 2026")}</p>
        {lang !== "en" && (
          <p className="mt-2 text-xs text-zinc-500">{t("This is a translation. If it differs from the English version, the English version applies.")}</p>
        )}
        <div className="prose prose-invert mt-10 space-y-6 text-zinc-300">
          <p>{t("These terms govern your use of the Visionary AI Automations website and services.")}</p>
          <h2 className={h2}>{t("Use of service")}</h2>
          <p>{t("You agree to use our services lawfully and not to attempt to disrupt, reverse engineer, or misuse them.")}</p>
          <h2 className={h2}>{t("Engagements")}</h2>
          <p>{t("Paid engagements are governed by a separate written statement of work signed by both parties.")}</p>
          <h2 id="refunds" className={h2}>{t("Payments, cancellation & refunds")}</h2>
          <ul className="list-disc space-y-2 pl-5">
            {REFUNDS.map(([k, v]) => (
              <li key={k}>
                <b>{t(k)}</b> {t(v)}
              </li>
            ))}
          </ul>
          <h2 className={h2}>{t("Liability")}</h2>
          <p>{t("Services are provided as-is. Liability is limited to fees paid in the prior three months, except where prohibited by law.")}</p>
          <h2 className={h2}>{t("Contact")}</h2>
          <p>{t("Questions? WhatsApp us at +91 94910 71248.")}</p>
        </div>
      </div>
    </main>
  );
}
