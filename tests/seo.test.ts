// Locale URLs, hreflang and sitemap for translated pages. Run: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { LOCALE_PATHS, langOfPath, localeHead, localeLinks, pageOf, SITE } from "../src/lib/seo.ts";

test("locale paths map both ways", () => {
  assert.deepEqual(pageOf("/"), { page: "home", lang: "en" });
  assert.deepEqual(pageOf("/te"), { page: "home", lang: "te" });
  assert.deepEqual(pageOf("/hi/trial/"), { page: "trial", lang: "hi" });
  assert.equal(pageOf("/services/voice-agent"), null);
  assert.equal(langOfPath("/te/trial"), "te");
  assert.equal(langOfPath("/terms"), "en"); // /terms is not Telugu
  assert.equal(langOfPath("/hindi"), "en");
});

test("canonical + hreflang alternates are complete and self-referencing", () => {
  for (const page of ["home", "trial"] as const)
    for (const lang of ["en", "te", "hi"] as const) {
      const links = localeLinks(page, lang);
      assert.equal(links[0].rel, "canonical");
      assert.equal(links[0].href, SITE + LOCALE_PATHS[page][lang]);
      const langs = links
        .filter((l) => l.rel === "alternate")
        .map((l) => (l as { hrefLang: string }).hrefLang);
      assert.deepEqual(langs.sort(), ["en-IN", "hi-IN", "te-IN", "x-default"]);
    }
  const te = localeHead("home", "te");
  assert.match(String(te.meta[0].title), /[ఀ-౿]/, "Telugu title");
  const hi = localeHead("trial", "hi");
  assert.match(String(hi.meta[0].title), /[ऀ-ॿ]/, "Hindi title");
});

test("sitemap lists every locale URL with hreflang", () => {
  const xml = readFileSync(new URL("../public/sitemap.xml", import.meta.url), "utf8");
  for (const paths of Object.values(LOCALE_PATHS))
    for (const p of Object.values(paths)) assert.ok(xml.includes(`<loc>${SITE}${p}</loc>`), p);
  assert.ok(xml.includes('hreflang="te-IN"') && xml.includes('hreflang="x-default"'));
});

test("locale route files exist", () => {
  for (const f of ["te.index.tsx", "hi.index.tsx", "te.trial.tsx", "hi.trial.tsx"])
    assert.ok(existsSync(new URL(`../src/routes/${f}`, import.meta.url)), f);
});
