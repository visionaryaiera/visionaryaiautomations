import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — Visionary AI Automations" },
      {
        name: "description",
        content: "Terms governing use of Visionary AI Automations' website and services.",
      },
      { property: "og:title", content: "Terms of Service — Visionary AI Automations" },
      {
        property: "og:description",
        content: "Terms governing use of Visionary AI Automations' website and services.",
      },
      { property: "og:url", content: "https://www.visionaryaiautomations.com/terms" },
    ],
    links: [{ rel: "canonical", href: "https://www.visionaryaiautomations.com/terms" }],
  }),
  component: Terms,
});

function Terms() {
  return (
    <main className="min-h-screen bg-canvas text-neutral-100 font-sans">
      <div className="mx-auto max-w-3xl px-6 py-24">
        <Link to="/" className="text-xs uppercase tracking-widest text-accent-cyan">
          ← Back home
        </Link>
        <h1 className="mt-6 text-4xl font-semibold tracking-tight">Terms of Service</h1>
        <p className="mt-4 text-sm text-zinc-500">Last updated: 17 December 2026</p>
        <div className="prose prose-invert mt-10 space-y-6 text-zinc-300">
          <p>These terms govern your use of the Visionary AI Automations website and services.</p>
          <h2 className="text-lg font-semibold text-white">Use of service</h2>
          <p>
            You agree to use our services lawfully and not to attempt to disrupt, reverse engineer,
            or misuse them.
          </p>
          <h2 className="text-lg font-semibold text-white">Engagements</h2>
          <p>
            Paid engagements are governed by a separate written statement of work signed by both
            parties.
          </p>
          <h2 id="refunds" className="text-lg font-semibold text-white">Payments, cancellation &amp; refunds</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <b>Try before you pay:</b> the 3-day free trial needs no payment.
            </li>
            <li>
              <b>Setup payment:</b> 50% advance to start, 50% at go-live (UPI, bank transfer or
              payment link). Prices exclude GST (18% added on the invoice). An invoice is provided
              for every payment.
            </li>
            <li>
              <b>Cancelling before work starts:</b> if you cancel before we begin work on your
              project, the advance is refunded in full.
            </li>
            <li>
              <b>Cancelling after work starts:</b> the advance covers work already done and is not
              refundable. The go-live balance is not charged if the project is cancelled before
              go-live.
            </li>
            <li>
              <b>Monthly plans:</b> no lock-in. Cancel anytime with 30 days' notice. The current
              billing period already paid is not refunded. Yearly plans can be cancelled at
              renewal; the current year is not refunded.
            </li>
            <li>
              <b>Third-party charges</b> (WhatsApp/Meta conversation charges, call minutes,
              domain, hosting, ad budgets and other subscriptions) are paid to those providers and
              are not refundable by us.
            </li>
            <li>
              <b>Bug fixes:</b> for 30 days after handover we fix defects in what we delivered at
              no extra cost, unless your agreement says otherwise.
            </li>
            <li>
              <b>No result guarantees:</b> we do not promise leads, sales, rankings or other
              business results.
            </li>
            <li>
              <b>How refunds are paid:</b> approved refunds go back to the original payment method
              within 7 working days. Your bank may take a few more days to show it. To request one,
              WhatsApp us with your invoice number.
            </li>
          </ul>
          <h2 className="text-lg font-semibold text-white">Liability</h2>
          <p>
            Services are provided as-is. Liability is limited to fees paid in the prior three
            months, except where prohibited by law.
          </p>
          <h2 className="text-lg font-semibold text-white">Contact</h2>
          <p>Questions? WhatsApp us at +91 94910 71248.</p>
        </div>
      </div>
    </main>
  );
}
