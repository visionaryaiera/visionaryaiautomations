// Locale URLs, hreflang and sitemap for translated pages. Run: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import {
  LOCALE_PATHS,
  langOfPath,
  localeHead,
  localeLinks,
  localePath,
  pageOf,
  SITE,
  type LocalePage,
} from "../src/lib/seo.ts";

const PAGES = Object.keys(LOCALE_PATHS) as LocalePage[];

test("locale paths map both ways", () => {
  assert.deepEqual(pageOf("/"), { page: "home", lang: "en" });
  assert.deepEqual(pageOf("/te"), { page: "home", lang: "te" });
  assert.deepEqual(pageOf("/hi/trial/"), { page: "trial", lang: "hi" });
  assert.deepEqual(pageOf("/services/voice-agent"), { page: "voice-agent", lang: "en" });
  assert.deepEqual(pageOf("/te/ai-chatbot-for-clinics-hyderabad"), { page: "clinics", lang: "te" });
  assert.equal(pageOf("/privacy"), null);
  assert.equal(langOfPath("/te/trial"), "te");
  assert.equal(langOfPath("/terms"), "en"); // /terms is not Telugu
  assert.equal(langOfPath("/hindi"), "en");
});

test("in-site links keep the page language", () => {
  assert.equal(localePath("/trial", "te"), "/te/trial");
  assert.equal(localePath("/services/ai-video-ads", "hi"), "/hi/services/ai-video-ads");
  assert.equal(localePath("/#pricing", "te"), "/te#pricing");
  assert.equal(localePath("/privacy", "hi"), "/privacy"); // English-only page stays
  assert.equal(localePath("/te/trial", "en"), "/trial");
});

test("canonical + hreflang alternates are complete and self-referencing", () => {
  for (const page of PAGES)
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

test("every locale URL has a route file", () => {
  const file = (p: string) => (p === "/" ? "index" : p.slice(1).replace(/\//g, "."));
  for (const paths of Object.values(LOCALE_PATHS))
    for (const p of Object.values(paths)) {
      const f = ["/te", "/hi"].includes(p) ? `${p.slice(1)}.index` : file(p);
      assert.ok(existsSync(new URL(`../src/routes/${f}.tsx`, import.meta.url)), f);
    }
});

test("page schema fills {price} placeholders like the page does", async () => {
  const { pageSchema } = await import("../src/lib/seo.ts");
  const { INDUSTRIES } = { INDUSTRIES: { faq: [{ q: "How much does it cost?", a: "Setup starts at {starter} one-time." }] } };
  for (const lang of ["en", "te", "hi"] as const) {
    const j = pageSchema("clinics", lang, { name: "X", description: "Y", faq: INDUSTRIES.faq })[0].children;
    assert.ok(!j.includes("{starter}") && j.includes("14,999"), lang);
  }
});

test("guides: unique slugs, short titles, descriptions ≤ 160, all in the sitemap", async () => {
  const { GUIDES } = await import("../src/lib/guides.ts");
  const sm = readFileSync(new URL("../public/sitemap.xml", import.meta.url), "utf8");
  assert.equal(new Set(GUIDES.map((g) => g.slug)).size, GUIDES.length);
  assert.ok(sm.includes("/guides</loc>"));
  for (const g of GUIDES) {
    assert.ok(g.seoTitle.length <= 60, g.seoTitle);
    assert.ok(g.description.length <= 160, g.slug + " " + g.description.length);
    assert.ok(sm.includes(`/guides/${g.slug}</loc>`), g.slug);
    assert.ok(g.faq.length > 0 && g.sections.length > 0);
  }
});

test("old addresses go straight to the final page, never to another redirect", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../src/routes/$.tsx", import.meta.url), "utf8");
  const map = [...src.matchAll(/^\s+"?([\w/-]+)"?: "(\/[^"]*)",/gm)].map((m) => [m[1], m[2]]);
  assert.ok(map.length > 25);
  const keys = new Set(map.map(([k]) => "/" + k));
  for (const [k, to] of map) assert.ok(to !== "/services" && !keys.has(to), `${k} -> ${to}`);
});

test("the share image is our own file, no dead '#' links, and services we do not sell are not shown", () => {
  const read = (p: string) => readFileSync(new URL(`../src/${p}`, import.meta.url), "utf8");
  const root = read("routes/__root.tsx");
  assert.ok(root.includes("https://www.visionaryaiautomations.com/social-card.png") && !/gpt-engineer|lovable\.app/.test(root));
  assert.ok(existsSync(new URL("../public/social-card.png", import.meta.url)));
  assert.doesNotMatch(read("components/site/Landing.tsx"), /href="#"/);
  for (const f of ["components/site/Landing.tsx", "lib/serviceExtras.ts", "lib/demo/vaiServices.ts", "routes/demo.index.tsx"])
    assert.doesNotMatch(read(f), /local seo|social media/i, f);
});

test("the form pages use one API address, so they can be tried against a local test bot", () => {
  for (const f of ["trial", "book"]) assert.match(readFileSync(new URL(`../src/routes/${f}.tsx`, import.meta.url), "utf8"), /VITE_API_BASE \|\| "https:\/\/api\.visionaryaiautomations\.com"/, f);
});

test("system fonts are resized to Inter, so the page does not jump when Inter arrives", () => {
  const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(css, /--font-sans: "Inter", "Inter Fallback", "Inter Fallback Android"/);
  for (const fam of ["Inter Fallback", "Inter Fallback Android"])
    for (const w of [400, 500, 600, 700, 800]) assert.match(css, new RegExp(`font-family: "${fam}"; font-weight: ${w};.*size-adjust: 1\\d\\d`), `${fam} ${w}`);
});
