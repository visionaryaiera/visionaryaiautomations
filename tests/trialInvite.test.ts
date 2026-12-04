// Live demo → trial invitation rules and demo limit. Run: npm test
import test from "node:test";
import assert from "node:assert/strict";
import {
  DEMO_MSG_LIMIT,
  DEMO_WARN_AT,
  INVITE_TEXT,
  inviteReason,
  isMeaningful,
  limitNote,
  trialHref,
} from "../src/lib/demo/trialInvite.ts";

const base = { sent: 1, meaningful: 0, intent: "overview", text: "what do you do", shown: false, dismissed: false };

test("invite triggers: price, customisation, purchase interest, engagement, limit", () => {
  assert.equal(inviteReason(base), null, "no invite on an ordinary first question");
  assert.equal(inviteReason({ ...base, intent: "price", text: "how much" }), "price");
  assert.equal(inviteReason({ ...base, text: "can you customize this for my business?" }), "custom");
  assert.equal(inviteReason({ ...base, text: "మా business కి ఇలా చేయొచ్చా" }), "custom");
  assert.equal(inviteReason({ ...base, text: "I'm interested, how to start" }), "interest");
  assert.equal(inviteReason({ ...base, meaningful: 4 }), "engaged");
  assert.equal(inviteReason({ ...base, sent: DEMO_WARN_AT }), "limit");
});

test("invite shows once and never after dismissal", () => {
  assert.equal(inviteReason({ ...base, intent: "price", shown: true }), null);
  assert.equal(inviteReason({ ...base, intent: "price", dismissed: true }), null);
});

test("fillers and fallbacks are not counted as meaningful demo answers", () => {
  for (const i of ["unknown", "greeting", "thanks", "human"]) assert.equal(isMeaningful(i), false);
  for (const i of ["price", "booking", "timings", "overview"]) assert.equal(isMeaningful(i), true);
});

test("texts in en/te/hi, limit notes and trial link keep the industry", () => {
  assert.match(INVITE_TEXT.en, /sample AI assistant.*3-day free trial/);
  assert.ok(INVITE_TEXT.te && INVITE_TEXT.hi);
  assert.ok(DEMO_WARN_AT < DEMO_MSG_LIMIT);
  assert.match(limitNote("en", 3), /^3 demo messages left/);
  assert.match(limitNote("te", 0), /limit/);
  assert.equal(trialHref("Real estate"), "/trial?industry=Real%20estate&source=demo");
  assert.equal(trialHref("Clinic", "te"), "/te/trial?industry=Clinic&source=demo");
});
