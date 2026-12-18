// Site i18n: every marked string on translated pages has a Telugu and Hindi translation. Run: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DICTS, detectLang, translate } from "../src/i18n/index.ts";

export const TRANSLATED_FILES = [
  "src/components/site/Landing.tsx",
  "src/components/site/AIShowcase.tsx",
  "src/components/site/Pricing.tsx",
  "src/components/site/PayAdvance.tsx",
  "src/lib/priceTerms.ts",
  "src/components/site/WhatsAppButton.tsx",
  "src/routes/trial.tsx",
  "src/routes/book.tsx",
  "src/components/site/BookCallLink.tsx",
  "src/components/site/ServicePage.tsx",
  "src/components/site/IndustryPage.tsx",
  "src/lib/services.ts",
  "src/lib/serviceExtras.ts",
];

/** Strings that must be translated: t("…"), m("…"), Section/FooterCol props and WhatsAppButton labels. */
export function keysIn(src: string): string[] {
  const out = new Set<string>();
  const str = String.raw`"((?:[^"\\]|\\.)*)"`;
  for (const re of [
    new RegExp(String.raw`\b[tm]\(\s*` + str + String.raw`\s*,?\s*\)`, "g"),
    new RegExp(String.raw`(?<![\w-])(?:eyebrow|title|desc|label)=\{?` + str, "g"),
  ])
    for (const mm of src.matchAll(re)) out.add(JSON.parse(`"${mm[1].replace(/\\'/g, "'")}"`));
  return [...out];
}

const KEYS = [
  ...new Set(
    TRANSLATED_FILES.flatMap((f) =>
      keysIn(readFileSync(new URL(`../${f}`, import.meta.url), "utf8")),
    ),
  ),
];
// Brand names, a phone number and the published price units used as-is stay untranslated.
const SKIP = new Set([
  "Visionary AI Automations",
  "WhatsApp",
  "WhatsApp +91 94910 71248",
  "visionary-client.com",
]);

test("every marked string has te + hi translations", () => {
  assert.ok(KEYS.length > 150, `found ${KEYS.length} keys`);
  for (const lang of ["te", "hi"] as const) {
    const missing = KEYS.filter((k) => !SKIP.has(k) && !DICTS[lang][k]);
    assert.deepEqual(missing, [], `${lang} missing ${missing.length}`);
  }
});

test("dictionaries have no stale keys and no empty values", () => {
  const known = new Set(KEYS);
  for (const lang of ["te", "hi"] as const) {
    for (const [k, v] of Object.entries(DICTS[lang])) {
      assert.ok(known.has(k), `${lang}: unused key "${k}"`);
      assert.ok(v.trim(), `${lang}: empty "${k}"`);
    }
  }
});

test("language choice: saved > browser > English; fallback to English", () => {
  assert.equal(detectLang("te", ["hi-IN"]), "te");
  assert.equal(detectLang(null, ["hi-IN", "en"]), "hi");
  assert.equal(detectLang("xx", ["de-DE", "te"]), "te");
  assert.equal(detectLang(undefined, ["fr-FR"]), "en");
  assert.equal(translate("te", "no such text"), "no such text");
  assert.equal(translate("en", "Pricing"), "Pricing");
});
