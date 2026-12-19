// Pricing comes from ONE source (bot pricing.json). Run: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { PRICES, price, amount } from "../src/lib/pricing.ts";

test("website prices unchanged and no private monthly amounts", () => {
  const want: Record<string, number> = {
    starter: 14999,
    growth: 34999,
    pro: 74999,
    voice: 24999,
    automation: 19999,
    video: 4999,
    video_pack: 14999,
  };
  for (const [k, v] of Object.entries(want)) assert.equal(amount(k), v, k);
  assert.equal(price("starter"), "₹14,999");
  assert.equal(PRICES.enterprise.type, "custom");
  assert.throws(() => amount("nope"));
  for (const id of ["website", "website_premium"])
    assert.throws(() => amount(id), undefined, `${id} was removed by the owner`);
  const src = readFileSync(new URL("../src/lib/pricing.ts", import.meta.url), "utf8");
  assert.ok(!src.includes("internal_monthly"));
  const pricing = readFileSync(
    new URL("../src/components/site/Pricing.tsx", import.meta.url),
    "utf8",
  );
  for (const n of ["2999", "6999", "7999"])
    assert.ok(!pricing.includes(n), `private monthly ${n} in Pricing.tsx`);
});

test("website copy matches the bot's pricing.json (when the bot repo is next to this one)", (t) => {
  const bot = new URL("../../whatsapp-ai-agent/pricing.json", import.meta.url);
  if (!existsSync(bot)) return t.skip("bot repo not found");
  const src = JSON.parse(readFileSync(bot, "utf8"));
  assert.deepEqual(
    Object.keys(PRICES).sort(),
    Object.keys(src.items).sort(),
    "run npm run sync:pricing",
  );
  for (const [id, it] of Object.entries<any>(src.items)) {
    assert.ok(PRICES[id], `missing ${id} – run npm run sync:pricing`);
    assert.equal(PRICES[id].amount, it.amount, `${id} differs – run npm run sync:pricing`);
  }
});

test("USD (international) prices: every fixed / starting item has one, rupee prices unchanged", async () => {
  const { PRICES, amountUsd, priceUsd, price } = await import("../src/lib/pricing.ts");
  for (const [id, it] of Object.entries(PRICES)) {
    if (it.type === "custom") assert.equal(it.usd, undefined, id);
    else assert.ok(Number.isInteger(it.usd) && it.usd! > 0, id);
  }
  assert.equal(priceUsd("starter"), "$249");
  assert.equal(priceUsd("growth"), "$499");
  assert.equal(priceUsd("pro"), "$999");
  assert.equal(price("starter"), "₹14,999");
  assert.equal(price("growth"), "₹34,999");
  assert.throws(() => amountUsd("enterprise"));
  assert.throws(() => amountUsd("nope"));
});
