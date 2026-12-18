// Facts the voice-demo AI may use: only public sample data (no leads, ads or prices from anywhere else).
import { INDUSTRIES } from "./industries.ts";

export const demoJson = () =>
  JSON.stringify(
    {
      note: "Fictional sample businesses for the Visionary AI voice demo.",
      industries: INDUSTRIES.map((b) => ({
        id: b.id,
        business: b.business,
        location: b.location,
        timings: b.timings,
        services: b.services,
        slots: b.slots,
        faqs: b.faqs.map((f) => ({ q: f.q, a: f.a })),
        medical: !!b.medical,
      })),
    },
    null,
    1,
  ) + "\n";
