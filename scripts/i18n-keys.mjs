// Lists translation keys on translated pages that are missing in a dictionary.
// Usage: node scripts/i18n-keys.mjs [lang]   (prints JSON array of missing English keys)
import { readFileSync } from "node:fs";

export const TRANSLATED_FILES = [
  "src/components/site/Landing.tsx",
  "src/components/site/Pricing.tsx",
  "src/lib/priceTerms.ts",
  "src/components/site/WhatsAppButton.tsx",
  "src/routes/trial.tsx",
  "src/components/site/ServicePage.tsx",
  "src/components/site/IndustryPage.tsx",
  "src/lib/services.ts",
  "src/lib/serviceExtras.ts",
];

export function keysIn(src) {
  const out = new Set();
  const str = String.raw`"((?:[^"\\]|\\.)*)"`;
  const res = [
    new RegExp(String.raw`\b[tm]\(\s*` + str + String.raw`\s*,?\s*\)`, "g"),
    new RegExp(String.raw`(?<![\w-])(?:eyebrow|title|desc|label)=\{?` + str, "g"),
  ];
  for (const re of res)
    for (const mm of src.matchAll(re)) out.add(JSON.parse(`"${mm[1].replace(/\\'/g, "'")}"`));
  return [...out];
}

export const allKeys = (root = new URL("../", import.meta.url)) => [
  ...new Set(TRANSLATED_FILES.flatMap((f) => keysIn(readFileSync(new URL(f, root), "utf8")))),
];

if (process.argv[1] && /i18n-keys\.mjs$/.test(process.argv[1])) {
  console.log(JSON.stringify(allKeys(), null, 0));
}
