// Website guard tests for the Universal Demo system. Run: npm test (Node's built-in runner + type stripping, no deps).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DEMO_FLAGS } from "../src/lib/demo/flags.ts";
import { INDUSTRIES, getIndustry } from "../src/lib/demo/industries.ts";
import { answer, detectIntent } from "../src/lib/demo/faqEngine.ts";
import { DEMO_SERVICES, getDemoService } from "../src/lib/demo/registry.ts";

test("zero billable operations: every paid flag stays off", () => {
  assert.equal(DEMO_FLAGS.TRIAL_PAID_APIS_ENABLED, false);
  assert.equal(DEMO_FLAGS.PUBLIC_DEMO_EXTERNAL_PAID_API_CALLS, 0);
  assert.equal(DEMO_FLAGS.LIVE_DEMO_ADMIN_APPROVAL_REQUIRED, true);
  for (const [k, v] of Object.entries(DEMO_FLAGS))
    if (k.startsWith("PAID_")) assert.equal(v, false, `${k} must be false`);
});

test("sample businesses: 15 fictional industries with complete data", () => {
  assert.equal(INDUSTRIES.length, 15);
  assert.equal(new Set(INDUSTRIES.map((i) => i.id)).size, 15, "unique ids");
  for (const b of INDUSTRIES) {
    assert.match(b.business, /\(sample\)/i, `${b.id} must be labelled as a sample`);
    assert.ok(
      b.timings && b.location && b.services.length && b.faqs.length && b.slots.length,
      `${b.id} complete`,
    );
    for (const s of b.services) assert.ok(s.name && s.price, `${b.id} service has name + price`);
  }
  assert.equal(getIndustry("nope").id, INDUSTRIES[0].id, "unknown industry falls back safely");
});

test("FAQ engine never guesses: unknown → safe fallback; prices only from data", () => {
  for (const b of INDUSTRIES) {
    const u = answer("do you sell rocket fuel on mars", b);
    assert.equal(u.intent, "unknown");
    assert.match(u.text, /don't have that information/);
    const p = answer("price list", b);
    assert.equal(p.intent, "price");
    for (const s of b.services)
      assert.ok(p.text.includes(s.price), `${b.id} price ${s.price} listed`);
    const prices = p.text.match(/₹[\d,]+/g) || [];
    for (const x of prices)
      assert.ok(
        b.services.some((s) => s.price.includes(x)),
        `${b.id}: ${x} must come from data`,
      );
    assert.match(answer("timings", b).text, new RegExp(b.timings.slice(0, 6)));
    assert.ok(answer("book appointment", b).slots?.length);
  }
  assert.equal(answer("   ", INDUSTRIES[0]).intent, "unknown");
  assert.equal(detectIntent("i want to talk to a human"), "human");
});

test("every available demo module has a simulator route", () => {
  const route = readFileSync(new URL("../src/routes/demo.$module.tsx", import.meta.url), "utf8");
  const sims = route.slice(route.indexOf("const SIMS"));
  for (const s of DEMO_SERVICES.filter((x) => x.status === "available")) {
    assert.ok(
      sims.includes(`  ${s.id}: lazy(`) || sims.includes(`  "${s.id}": lazy(`),
      `SIMS has ${s.id}`,
    );
    assert.equal(s.route, `/demo/${s.id}`);
    assert.notEqual(s.cost, "billable", `${s.id} public demo must not be billable`);
  }
  assert.equal(getDemoService("does-not-exist"), undefined);
});
