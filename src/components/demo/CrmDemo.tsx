import { useEffect, useState } from "react";
import { Plus, RotateCcw, ChevronRight } from "lucide-react";
import type { Industry, LeadStage } from "@/lib/demo/industries";

// Sample CRM: data lives only in this browser (localStorage, sample data only), max 25 test leads.
const STAGES: LeadStage[] = ["New", "Contacted", "Demo booked", "Won"];
const MAX_LEADS = 25;
type Lead = {
  id: number;
  name: string;
  need: string;
  source: string;
  stage: LeadStage;
  sample: true;
};

const key = (b: Industry) => `vaa_demo_crm_${b.id}`;
const seed = (b: Industry): Lead[] =>
  b.sampleLeads.map((l, i) => ({ ...l, id: i + 1, sample: true }));

export function CrmDemo({ b }: { b: Industry }) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [name, setName] = useState("");
  const [need, setNeed] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key(b)) || "null");
      setLeads(Array.isArray(saved) ? saved.slice(0, MAX_LEADS) : seed(b));
    } catch {
      setLeads(seed(b));
    }
  }, [b]);

  const save = (next: Lead[]) => {
    setLeads(next);
    try {
      localStorage.setItem(key(b), JSON.stringify(next));
    } catch {
      /* storage full / blocked — keep in memory */
    }
  };

  const move = (id: number) =>
    save(
      leads.map((l) =>
        l.id === id
          ? { ...l, stage: STAGES[Math.min(STAGES.indexOf(l.stage) + 1, STAGES.length - 1)] }
          : l,
      ),
    );

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || leads.length >= MAX_LEADS) return;
    save([
      ...leads,
      {
        id: Date.now(),
        name: `${name.trim().slice(0, 30)} (test)`,
        need: need.trim().slice(0, 50) || "Enquiry",
        source: "Manual",
        stage: "New",
        sample: true,
      },
    ]);
    setName("");
    setNeed("");
  };

  const won = leads.filter((l) => l.stage === "Won").length;
  const bySource = leads.reduce<Record<string, number>>(
    (a, l) => ((a[l.source] = (a[l.source] || 0) + 1), a),
    {},
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-4">
        {[
          ["Total leads", String(leads.length)],
          ["Won", String(won)],
          ["Conversion", leads.length ? `${Math.round((won / leads.length) * 100)}%` : "0%"],
          ["Top source", Object.entries(bySource).sort((a, b2) => b2[1] - a[1])[0]?.[0] || "—"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl border border-white/5 bg-surface p-4">
            <p className="text-xs text-zinc-500">{k}</p>
            <p className="mt-1 text-xl font-semibold">{v}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-4">
        {STAGES.map((s) => (
          <div key={s} className="rounded-2xl border border-white/5 bg-surface p-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">
              {s} · {leads.filter((l) => l.stage === s).length}
            </p>
            <div className="space-y-2">
              {leads
                .filter((l) => l.stage === s)
                .map((l) => (
                  <div key={l.id} className="rounded-xl bg-white/5 p-3 text-sm">
                    <p className="font-medium">{l.name}</p>
                    <p className="text-xs text-zinc-400">{l.need}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="rounded bg-accent-cyan/10 px-1.5 py-0.5 text-[10px] text-accent-cyan">
                        {l.source}
                      </span>
                      {s !== "Won" && (
                        <button
                          type="button"
                          onClick={() => move(l.id)}
                          className="inline-flex items-center text-[11px] text-zinc-300 hover:text-white"
                        >
                          Next stage <ChevronRight className="size-3" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={add}
        className="flex flex-col gap-2 rounded-2xl border border-white/5 bg-surface p-4 sm:flex-row"
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={30}
          placeholder="Test lead name"
          aria-label="Test lead name"
          className="flex-1 rounded-xl bg-white/5 px-3 py-2 text-sm placeholder:text-zinc-500 focus:outline-none"
        />
        <input
          value={need}
          onChange={(e) => setNeed(e.target.value)}
          maxLength={50}
          placeholder="Need (optional)"
          aria-label="Need"
          className="flex-1 rounded-xl bg-white/5 px-3 py-2 text-sm placeholder:text-zinc-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={leads.length >= MAX_LEADS}
          className="inline-flex items-center justify-center gap-1 rounded-xl bg-accent-blue px-4 py-2 text-sm font-medium disabled:opacity-50"
        >
          <Plus className="size-4" /> Add test lead
        </button>
        <button
          type="button"
          onClick={() => save(seed(b))}
          className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/10 px-4 py-2 text-sm text-zinc-300"
        >
          <RotateCcw className="size-4" /> Reset
        </button>
      </form>
      <p className="text-xs text-zinc-500">
        Sample data only, saved in this browser (max {MAX_LEADS} test leads). Test leads never
        trigger real messages or follow-ups. Please don't enter real customer details.
      </p>
    </div>
  );
}
