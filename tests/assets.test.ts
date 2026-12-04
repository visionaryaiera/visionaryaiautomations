// Page weight: showcase screens are served as small WebP files. Run: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, statSync } from "node:fs";

const files = ["src/lib/serviceExtras.ts", "src/components/site/IndustryPage.tsx"];

test("showcase images are WebP, exist and stay small", () => {
  const refs = new Set<string>();
  for (const f of files) {
    const src = readFileSync(f, "utf8");
    assert.doesNotMatch(src, /\/showcase\/[\w-]+\.png/, `${f} still points at a PNG`);
    for (const m of src.matchAll(/\/showcase\/[\w-]+\.webp/g)) refs.add(m[0]);
  }
  assert.ok(refs.size >= 10);
  for (const r of refs) {
    const p = `public${r}`;
    assert.ok(existsSync(p), `${p} missing`);
    assert.ok(statSync(p).size < 80_000, `${p} is over 80 KB`);
  }
});

test("demo video loads only when visible", () => {
  const src = readFileSync("src/components/site/ServiceVisual.tsx", "utf8");
  assert.match(src, /IntersectionObserver/);
  assert.match(src, /src=\{inView \? video : undefined\}/);
});
