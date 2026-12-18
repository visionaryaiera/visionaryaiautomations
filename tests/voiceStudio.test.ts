import test from "node:test";
import assert from "node:assert/strict";
import { INDUSTRIES, getIndustry } from "../src/lib/demo/industries.ts";
import { WELCOME, medicalGuard, sampleQuestions, welcomeFor } from "../src/lib/demo/voiceStudio.ts";
import { newSession, respond } from "../src/lib/demo/session.ts";

test("every business category has a Telugu, English and Hindi welcome", () => {
  for (const b of INDUSTRIES)
    for (const l of ["te", "en", "hi"] as const) assert.ok(welcomeFor(b, l)?.length, `${b.id} ${l}`);
  assert.equal(Object.keys(WELCOME).length, INDUSTRIES.length, "no welcome for a missing category");
  assert.match(welcomeFor(getIndustry("gym"), "te")!, /ఫిట్‌నెస్/);
});

test("clinic and hospital never give medical advice; emergencies go to 108/112", () => {
  const clinic = getIndustry("clinic"), hospital = getIndustry("hospital"), gym = getIndustry("gym");
  assert.equal(medicalGuard("my father has chest pain", hospital, "en")?.kind, "emergency");
  assert.match(medicalGuard("అంబులెన్స్ కావాలి", hospital, "te")!.text, /108/);
  assert.equal(medicalGuard("which medicine for fever?", clinic, "en")?.kind, "advice");
  assert.equal(medicalGuard("జ్వరానికి ఏ మందు వేసుకోవాలి", clinic, "te")?.kind, "advice");
  assert.equal(medicalGuard("कौन सी दवा लूँ", hospital, "hi")?.kind, "advice");
  assert.equal(medicalGuard("what are your timings", hospital, "en"), null, "ordinary questions pass");
  assert.equal(medicalGuard("which medicine", gym, "en"), null, "only medical businesses are guarded");
  const r = respond(newSession("business", "en", true), "Can you prescribe tablets for my headache?", clinic);
  assert.match(r.turn!.reply.text, /not a doctor/);
});

test("sample conversation answers from the business data in each language", () => {
  for (const l of ["te", "en", "hi"] as const) {
    let s = newSession("business", l, true);
    let at = Date.now();
    for (const q of sampleQuestions(l)) {
      const r = respond(s, q, getIndustry("hotel"), (at += 5000));
      s = r.s;
      assert.ok(r.turn?.reply.text, `${l}: "${q}" answered`);
    }
  }
});

test("published demo facts file is up to date (run: npm run sync:demo)", async () => {
  const { readFileSync } = await import("node:fs");
  const { demoJson } = await import("../src/lib/demo/demoJson.ts");
  assert.equal(readFileSync(new URL("../public/demo-industries.json", import.meta.url), "utf8").replace(/\r\n/g, "\n"), demoJson());
});
