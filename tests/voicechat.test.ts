// Multilingual engine, sales assistant, session context and voice helpers. Run: npm test (no browser, no network).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { INDUSTRIES, getIndustry } from "../src/lib/demo/industries.ts";
import { answer, detectIntent } from "../src/lib/demo/faqEngine.ts";
import { canonical, detectScript, editDistance } from "../src/lib/demo/lang.ts";
import { newSession, respond, matchSlot, cleanName } from "../src/lib/demo/session.ts";
import {
  detectServices,
  newVaiCtx,
  vaiAnswer,
  startingPrices,
} from "../src/lib/demo/vaiServices.ts";
import { SERVICE_EXTRAS } from "../src/lib/serviceExtras.ts";
import { VM0, vnext, micShouldRun, pickVoice, speechText, isEcho } from "../src/lib/demo/voice.ts";

const clinic = getIndustry("clinic");

test("language detection + canonical mapping (script, romanised, typos)", () => {
  assert.equal(detectScript("ధర ఎంత?"), "te");
  assert.equal(detectScript("कितना है"), "hi");
  assert.equal(detectScript("rate entha"), null);
  assert.match(canonical("ధరలు ఎంత?"), /price/);
  assert.match(canonical("मुझे दाम बताओ"), /price/);
  assert.equal(editDistance("pirce", "price"), 1);
  for (const [q, intent] of [
    ["ధర ఎంత?", "price"],
    ["ధరలు చెప్పండి", "price"],
    ["మీ టైమింగ్స్ ఏంటి", "timings"],
    ["క్లినిక్ ఎక్కడ ఉంది", "location"],
    ["అపాయింట్‌మెంట్ కావాలి", "booking"],
    ["कितना खर्च होगा", "price"],
    ["आप कब खुलते हैं", "timings"],
    ["क्लिनिक कहाँ है", "location"],
    ["अपॉइंटमेंट बुक करना है", "booking"],
    ["rate entha", "price"],
    ["kitna lagega", "price"],
    ["clinic ekkada", "location"],
    ["pirce list", "price"],
    ["need an appoinment", "booking"],
    ["what are your timmings", "timings"],
    ["price cheppandi", "price"],
    ["mujhe price chahiye", "price"],
    ["staff tho matladali", "human"],
  ] as const)
    assert.equal(detectIntent(q), intent, q);
});

test("replies follow the language; facts still come only from business data", () => {
  for (const b of INDUSTRIES) {
    const te = answer("ధరలు ఎంత?", b, "te");
    assert.equal(te.intent, "price");
    assert.match(te.text, /మా ధరలు/);
    for (const s of b.services) assert.ok(te.text.includes(s.price));
    const hi = answer("समय क्या है", b, "hi");
    assert.equal(hi.intent, "timings");
    assert.ok(hi.text.includes(b.timings));
    const u = answer("rocket fuel on mars", b, "te");
    assert.equal(u.intent, "unknown");
    assert.ok(!/₹/.test(u.text), "fallback never shows a price");
  }
});

test("business FAQs are understood in Telugu / Hindi too", () => {
  const ask = (id: string, q: string) => answer(q, getIndustry(id), "te");
  assert.match(ask("clinic", "పార్కింగ్ ఉందా?").text, /parking/i);
  assert.match(ask("clinic", "बीमा चलता है?").text, /insurance/i);
  assert.match(ask("clinic", "రూట్ కెనాల్ నొప్పిగా ఉంటుందా").text, /anaesthesia/);
  assert.equal(ask("realestate", "లోన్ వస్తుందా?").intent, "faq");
  assert.equal(ask("restaurant", "होम डिलीवरी है?").intent, "faq");
  assert.equal(ask("retail", "రిటర్న్ చేయవచ్చా?").intent, "faq");
});

test("session: context, slot by voice, name capture, duplicates, clarification → human", () => {
  let s = newSession("business", "en");
  let r = respond(s, "I want to book", clinic, 1000);
  assert.ok(r.turn?.reply.slots?.length);
  s = r.s;
  r = respond(s, "tomorrow 11", clinic, 2000);
  assert.match(r.turn!.reply.text, /Tomorrow 11:00 AM/);
  s = r.s;
  r = respond(s, "my name is Ravi", clinic, 3000);
  assert.match(r.turn!.reply.text, /Booked! Ravi/);
  assert.match(r.turn!.note!, /sample/);
  s = r.s;
  // duplicate final transcript within 2.5 s → ignored
  r = respond(s, "timings", clinic, 4000);
  assert.ok(r.turn);
  const dup = respond(r.s, "Timings!", clinic, 5000);
  assert.equal(dup.turn, null);
  // same question later is answered again
  assert.ok(respond(r.s, "timings", clinic, 9000).turn);
  // unknowns → service list, then simple examples, then the staff (never the same text twice)
  s = newSession("business", "en");
  r = respond(s, "blah blah", clinic, 1);
  assert.match(r.turn!.reply.text, /Do you want prices/);
  r = respond(r.s, "zzz qqq", clinic, 5000);
  assert.match(r.turn!.reply.text, /Let me put it simply/);
  r = respond(r.s, "xyz abc", clinic, 9000);
  assert.match(r.turn!.reply.text, /connect you to our staff/);
  // auto language from script, but a manual choice is respected
  r = respond(newSession("business", "en"), "ధర ఎంత", clinic, 1);
  assert.equal(r.s.lang, "te");
  r = respond(newSession("business", "en", true), "ధర ఎంత", clinic, 1);
  assert.equal(r.s.lang, "en");
  assert.match(r.turn!.reply.text, /Here are our prices/);
  // topic change while asked for a name is not taken as the name
  s = { ...newSession(), awaitName: "Today 5:00 PM" };
  r = respond(s, "where are you", clinic, 1);
  assert.equal(r.turn!.reply.intent, "location");
  assert.equal(matchSlot("today 6 30", clinic.slots), "Today 6:30 PM");
  assert.equal(matchSlot("రేపు 4", clinic.slots), "Tomorrow 4:00 PM");
  assert.equal(matchSlot("next week", clinic.slots), null);
  assert.equal(cleanName("నా పేరు రవి"), "రవి");
});

test("sales assistant: service detection in te / hi / en / mixed", () => {
  const ids = (q: string) => detectServices(q).map((s) => s.id);
  assert.deepEqual(ids("మా బిజినెస్‌కి WhatsApp AI కావాలి"), ["whatsapp"]);
  assert.deepEqual(ids("I need a voice agent"), ["voice"]);
  assert.deepEqual(ids("मुझे CRM चाहिए"), ["crm"]);
  assert.deepEqual(ids("whatsapp chatbot"), ["whatsapp"]);
  assert.deepEqual(ids("video ads kavali"), ["video"]);
  assert.deepEqual(ids("AI receptionist for my clinic"), ["voice"]);
  assert.deepEqual(ids("వెబ్‌సైట్ కావాలి"), ["website"]);
  assert.deepEqual(ids("website chatbot"), ["chatbot"]);
  assert.deepEqual(ids("lead management"), ["crm"]);
  assert.deepEqual(ids("business automation"), ["automation"]);
  assert.deepEqual(ids("promotional videos"), ["video"]);
  assert.deepEqual(ids("calling agent"), ["voice"]);
  assert.deepEqual(new Set(ids("website and whatsapp bot")), new Set(["website", "whatsapp"]));
});

test("sales assistant: flow, one question at a time, no repeated intro, prices only published", () => {
  let ctx = newVaiCtx();
  let r = vaiAnswer("మా బిజినెస్‌కి WhatsApp AI కావాలి", ctx, "te");
  assert.match(r.reply.text, /WhatsApp AI ద్వారా/);
  assert.match(r.reply.text, /మీది ఏ రకమైన బిజినెస్\?/);
  ctx = r.ctx;
  r = vaiAnswer("dental clinic", ctx, "te");
  assert.match(r.reply.text, /ఎక్కువగా ఏమి అడుగుతారు/);
  assert.deepEqual(r.ctx.answers.whatsapp, ["dental clinic"]);
  ctx = r.ctx;
  r = vaiAnswer("WhatsApp AI price entha", ctx, "te");
  assert.equal(r.reply.intent, "price");
  for (const c of SERVICE_EXTRAS["whatsapp-chatbot"].pricing)
    assert.ok(r.reply.text.includes(c.price));
  assert.ok(!r.reply.text.includes("WhatsApp AI ద్వారా"), "no repeated introduction");

  r = vaiAnswer("I need a voice agent", newVaiCtx(), "en");
  assert.match(r.reply.text, /inbound calls, outbound calls, or both\?/);
  r = vaiAnswer("both, about 100 calls a day", r.ctx, "en");
  assert.match(r.reply.text, /Which languages/);

  // service without a published price → never a number
  r = vaiAnswer("CRM price", newVaiCtx(), "en");
  assert.match(r.reply.text, /depends on your requirement/);
  assert.ok(!/₹/.test(r.reply.text));
  r = vaiAnswer("how much does it cost", newVaiCtx(), "en");
  const all = Object.values(SERVICE_EXTRAS).flatMap((e) =>
    e.pricing.map((p) => p.price.replace("from ", "")),
  );
  for (const x of r.reply.text.match(/₹[\d,]+/g) || [])
    assert.ok(all.includes(x), `${x} is published`);
  assert.equal(startingPrices().length, 5);

  // demo / trial / human → direct action, verified routes only
  const routes = readFileSync(new URL("../src/lib/demo/registry.ts", import.meta.url), "utf8");
  r = vaiAnswer("show me the CRM demo", newVaiCtx(), "en");
  assert.equal(r.reply.link, "https://visionaryaiautomations.com/demo/crm");
  for (const id of [
    "whatsapp",
    "voice",
    "chatbot",
    "crm",
    "automation",
    "website",
    "social-media",
    "ads",
  ])
    assert.ok(routes.includes(`id: "${id}"`));
  assert.match(vaiAnswer("free trial", newVaiCtx(), "hi").reply.link!, /\/trial$/);
  r = vaiAnswer("talk to a real person", newVaiCtx(), "en");
  assert.equal(r.reply.intent, "human");
  assert.match(r.reply.link!, /wa\.me\/919491071248/);
  // unknowns vary: clarify → examples → team; "yes" then gives the WhatsApp link
  r = vaiAnswer("blue elephant", newVaiCtx(), "en");
  assert.equal(r.reply.intent, "unknown");
  r = vaiAnswer("purple sky", r.ctx, "en");
  assert.match(r.reply.text, /Let me make it simple/);
  r = vaiAnswer("green moon", r.ctx, "en");
  assert.match(r.reply.text, /Our team can help/);
  r = vaiAnswer("yes", r.ctx, "en", "yes");
  assert.match(r.reply.link!, /wa\.me/);
  // greeting only once
  r = vaiAnswer("hello", newVaiCtx(), "en");
  assert.match(r.reply.text, /I'm the Visionary AI Automations assistant/);
  assert.match(vaiAnswer("hi", r.ctx, "en").reply.text, /Hello again/);
});

test("voice state machine: mic never runs while speaking; end stops everything", () => {
  let m = vnext(VM0, "START");
  assert.ok(micShouldRun(m));
  m = vnext(m, "HEARD");
  assert.ok(!micShouldRun(m));
  m = vnext(m, "SPEAK");
  assert.equal(m.s, "speaking");
  assert.ok(!micShouldRun(m), "no self-listening");
  m = vnext(m, "SPOKEN");
  assert.equal(m.s, "listening");
  m = vnext(vnext(m, "MUTE"), "HEARD");
  m = vnext(vnext(m, "SPEAK"), "SPOKEN");
  assert.equal(m.s, "paused", "muted stays muted after a reply");
  m = vnext(m, "UNMUTE");
  assert.equal(m.s, "listening");
  assert.equal(vnext(m, "NO_SPEECH").s, "paused");
  m = vnext(m, "END");
  assert.equal(m.s, "ended");
  assert.ok(!micShouldRun(vnext(m, "SPOKEN")), "late speech end after End never restarts the mic");
  assert.ok(!micShouldRun(vnext(m, "RETRY")));
  // typed message without a voice session
  const t = vnext(vnext(vnext(VM0, "HEARD"), "SPEAK"), "SPOKEN");
  assert.equal(t.s, "idle");
});

test("voice selection never reads Telugu / Hindi with an English voice", () => {
  const voices = [
    { lang: "en-US", name: "Google US English" },
    { lang: "en_IN", name: "Rishi" },
    { lang: "hi-IN", name: "Google हिन्दी" },
  ];
  assert.equal(pickVoice(voices, "en")?.name, "Rishi");
  assert.equal(pickVoice(voices, "hi")?.name, "Google हिन्दी");
  assert.equal(pickVoice(voices, "te"), null);
  assert.equal(pickVoice([{ lang: "en-GB", name: "x" }], "en")?.name, "x");
});

test("speech text: no emoji / links / brackets / symbols; rupees; short lists", () => {
  const s = speechText(
    "Here are our prices:\n• Consultation — ₹300\n• Cleaning — ₹800\n• Root canal — from ₹4,500\n• Braces — from ₹35,000",
  );
  assert.ok(!/[•₹—]/.test(s));
  assert.match(s, /300 rupees/);
  assert.match(s, /4500 rupees/);
  assert.ok(!s.includes("35000"), "list cut to 3 items");
  assert.match(s, /and more/);
  const t = speechText(
    "✅ Booked! (Simulation — no real booking was made.) We are open Mon–Sat 10 AM – 8 PM. See https://x.com/demo 24/7",
  );
  assert.ok(!/Simulation|https|✅|\(/.test(t));
  assert.match(t, /Monday to Saturday 10 A?M? ?to 8 PM|Monday to Saturday 10 AM to 8 PM/);
  assert.match(t, /24\/7/);
  assert.match(speechText("₹4,999", "te"), /4999 రూపాయలు/);
  assert.match(speechText("Our CRM and AI", "en"), /C R M and A\.I\./);
});

test("real caller conversation (live bug 3 Dec): no repeated replies, yes/no, overview, closing", () => {
  let s = newSession("business", "en");
  let t = 0;
  const say = (q: string) => {
    t += 5000;
    const r = respond(s, q, clinic, t);
    s = r.s;
    return r.turn!;
  };
  const replies: string[] = [];
  const ask = (q: string) => {
    const turn = say(q);
    replies.push(turn.reply.text);
    return turn;
  };
  ask("hello");
  assert.match(
    ask("I want to know about your clinic").reply.text,
    /offers Consultation, Teeth cleaning/,
  );
  assert.match(ask("yes").reply.text, /Here are our prices/, "yes to 'prices or book?' → prices");
  const white = ask("do you do teeth whitening");
  assert.doesNotMatch(white.reply.text, /Teeth cleaning: ₹800/, "no wrong service match");
  assert.match(white.reply.text, /Our services are/);
  assert.match(
    ask("what is the cost of cleaning").reply.text,
    /Teeth cleaning: ₹800\. Would you like to book/,
  );
  const ok = ask("okay");
  assert.ok(ok.reply.slots?.length, "okay to 'book?' → slots");
  assert.match(ask("tomorrow 11").reply.text, /Tomorrow 11:00 AM/);
  assert.match(ask("Ravi").reply.text, /Booked! Ravi/);
  const avail = ask("is the doctor available today").reply;
  assert.match(avail.text, /Pick a slot|slots match/, "availability → booking");
  assert.ok(avail.slots?.length && avail.slots.every((x) => x.startsWith("Today")), "only today's slots");
  ask("no");
  const bye = ask("no");
  assert.equal(bye.end, true, "no to 'anything else?' ends the call");
  assert.match(bye.reply.text, /Thank you for calling/);
  for (let i = 1; i < replies.length; i++)
    assert.notEqual(replies[i], replies[i - 1], `reply ${i} repeats the previous one`);

  // same question twice → not word-for-word
  s = newSession("business", "en");
  const a = say("timings").reply.text;
  const b2 = say("what are your timings").reply.text;
  assert.notEqual(a, b2);
  assert.match(b2, /^As I said,/);

  // Telugu / Hindi yes-no
  s = newSession("business", "te", true);
  say("క్లీనింగ్ ధర ఎంత");
  assert.ok(say("అవును").reply.slots?.length, "అవును → slots");
  s = newSession("business", "hi", true);
  say("cleaning ka price");
  assert.match(say("नहीं").reply.text, /और कुछ मदद/);
  assert.equal(say("bye").end, true);
});

test("echo guard: the assistant's own words coming back through the mic are ignored", () => {
  const spoken =
    "Here are our prices. Consultation, 300 rupees. Teeth cleaning, 800 rupees. Would you like to book a slot?";
  assert.ok(
    isEcho("here are our prices consultation 300 rupees teeth cleaning 800 rupees", spoken),
  );
  assert.ok(isEcho("would you like to book a slot", spoken));
  assert.ok(!isEcho("yes book a slot", spoken), "a short real answer is not echo");
  assert.ok(!isEcho("how much for braces please", spoken));
  assert.ok(!isEcho("anything", null));
});

// Helper: run a scripted conversation, return the replies (5 s apart, so no duplicate guard).
function talk(ind: string, mode: "business" | "vai", lang: "en" | "te" | "hi", lines: string[]) {
  let s = newSession(mode, lang, true);
  return lines.map((q, i) => {
    const r = respond(s, q, getIndustry(ind), 10_000 + i * 5000);
    s = r.s;
    return r.turn!;
  });
}

test("audit 3 Dec: native service names, 'tell me about', menu, projects, FAQ beats 'available'", () => {
  const te = talk("clinic", "business", "te", ["మీ క్లినిక్ గురించి చెప్పండి", "రూట్ కెనాల్ ఎంత"]);
  assert.equal(te[0].reply.intent, "overview");
  assert.match(te[1].reply.text, /Root canal: from ₹4,500/);
  const hi = talk("restaurant", "business", "hi", ["मेनू क्या है", "बिरयानी कितने की है"]);
  assert.equal(hi[0].reply.intent, "price");
  assert.match(hi[1].reply.text, /Chicken biryani: ₹280/);
  assert.equal(detectIntent("ధరల గురించి చెప్పండి"), "price", "'about prices' is a price question");
  const re = getIndustry("realestate");
  assert.equal(answer("what projects do you have", re).intent, "overview");
  assert.equal(answer("loan available?", re).intent, "faq");
  assert.equal(answer("book a site visit", re).intent, "booking");
});

test("audit 3 Dec: slot time without a slot list, unavailable time, yes after slots", () => {
  const a = talk("clinic", "business", "te", ["రేపు 4", "సునీత"]);
  assert.match(a[0].reply.text, /Tomorrow 4:00 PM/);
  assert.match(a[1].reply.text, /సునీత/);
  const rp = talk("clinic", "business", "te", ["రూట్ కెనాల్ ఎంత", "రేపు 4", "can you repeat"]);
  assert.equal(
    rp[2].reply.text,
    rp[1].reply.text,
    "repeat after a slot pick repeats the slot reply",
  );
  const b = talk("restaurant", "business", "hi", ["आज 8 बजे"]);
  assert.equal(b[0].reply.intent, "booking");
  assert.ok(b[0].reply.slots?.length, "unavailable time → the free slots are listed");
  assert.equal(matchSlot("sunday 11", getIndustry("realestate").slots), "Sunday 11:00 AM");
  const c = talk("salon", "business", "en", ["book", "yes", "book"]);
  assert.ok(c[1].reply.slots?.length && c[2].reply.slots?.length);
  assert.ok(
    !/As I said/.test(c[1].reply.text + c[2].reply.text),
    "slot prompts never say 'As I said'",
  );
});

test("audit 3 Dec: repeat, filler, identity, speak slowly, think about it, language request", () => {
  const r = talk("retail", "business", "en", [
    "timings",
    "can you repeat",
    "um",
    "what is your name",
    "speak slowly",
    "i will think about it",
    "repeat please",
  ]);
  assert.equal(r[1].reply.text, r[0].reply.text, "repeat gives the last reply again");
  assert.match(r[2].reply.text, /Take your time/);
  assert.match(r[3].reply.text, /virtual assistant/);
  assert.ok(r[4].slower);
  assert.match(r[5].reply.text, /take your time/i);
  assert.equal(r[6].reply.text, r[5].reply.text, "'repeat please' is not a yes");
  const l = talk("clinic", "business", "en", ["speak in telugu"]);
  assert.match(l[0].reply.text, /ధరలు/);
  const sp = talk("coaching", "business", "en", ["spoken english price"]);
  assert.match(sp[0].reply.text, /Spoken English/, "a service name is not a language switch");
  const unk = talk("restaurant", "business", "en", ["asdf", "qwer"]);
  assert.match(unk[1].reply.text, /veg thali price/, "examples use the business's own service");
});

test("audit 3 Dec: sales mode — yes means the active service's demo; timelines never invented", () => {
  const v = talk("clinic", "vai", "en", [
    "voice agent",
    "both",
    "english and telugu",
    "about 50",
    "price",
    "ok",
    "how long does it take",
    "yes",
  ]);
  assert.match(
    v[2].reply.text,
    /Got it/,
    "'english and telugu' answers the question, no language switch",
  );
  assert.match(v[4].reply.text, /live demo\?/);
  assert.ok(v[5].reply.link?.includes("demo") || /demo/.test(v[5].reply.text));
  assert.match(v[6].reply.text, /confirmed by our team/);
  assert.ok(!/\d+\s*(days|weeks)/.test(v[6].reply.text), "no invented timeline");
  assert.equal(v[7].reply.intent, "human");
  const d = talk("clinic", "vai", "en", ["whatsapp ai", "show me the demo", "yes"]);
  assert.match(d[2].reply.text, /free 3-day trial/, "yes after a demo moves on to the trial");
  assert.ok(!/As I said/.test(d[2].reply.text));
});

test("audit 4 Dec: slot by part of the day, open / closed words, FAQ answers in the caller's language", () => {
  const clinic = getIndustry("clinic");
  const run = (lang: "en" | "te" | "hi", lines: string[], b = clinic) => {
    let s = newSession("business", lang, true);
    let t = 0;
    return lines.map((q) => {
      t += 5000;
      const r = respond(s, q, b, t);
      s = r.s;
      return r.turn!.reply;
    });
  };
  // "tomorrow morning" / "రేపు ఉదయం" / "कल शाम" after the slot list → the one fitting slot
  assert.match(run("en", ["book", "tomorrow morning"])[1].text, /Tomorrow 11:00 AM/);
  assert.match(run("te", ["బుక్ చేయాలి", "రేపు ఉదయం"])[1].text, /Tomorrow 11:00 AM/);
  assert.match(run("hi", ["बुक करना है", "कल शाम"])[1].text, /Tomorrow 4:00 PM/);
  // several fit → only those; none fit → polite "not free" + the real list (never invented)
  const today = run("en", ["book", "today evening"])[1];
  assert.deepEqual(today.slots, ["Today 5:00 PM", "Today 6:30 PM"]);
  const none = run("en", ["book", "tomorrow morning"], getIndustry("realestate"))[1];
  assert.match(none.text, /isn't free/);
  assert.deepEqual(none.slots, getIndustry("realestate").slots);
  assert.match(run("en", ["book", "saturday evening"], getIndustry("realestate"))[1].text, /Saturday 4:00 PM/);
  // "is it open on Sunday" is a timings question, not a booking
  for (const [lang, q] of [["hi", "रविवार को खुले हैं?"], ["hi", "रविवार को खुला है"], ["te", "ఆదివారం తెరిచి ఉంటుందా"]] as const)
    assert.match(run(lang, [q])[0].text, /Sunday closed/, q);
  // waiting for the name: a business question is answered, not booked as the name
  const q = run("te", ["బుక్ చేయాలి", "రేపు ఉదయం", "parking ఉందా", "కిరణ్"]);
  assert.match(q[2].text, /parking ఉంది/);
  assert.doesNotMatch(q[2].text, /బుక్ అయింది/);
  assert.match(q[3].text, /బుక్ అయింది! కిరణ్/);
  // FAQ answers follow the caller's language (translation only)
  assert.match(run("te", ["parking ఉందా"])[0].text, /parking ఉంది/);
  assert.match(run("hi", ["insurance लेते हैं"])[0].text, /insurance cards लिए जाते हैं/);
  assert.match(run("en", ["is parking available"])[0].text, /^Yes, free parking/);
  for (const ind of INDUSTRIES)
    for (const f of ind.faqs) {
      assert.equal(detectScript(f.te!), "te", f.a);
      assert.equal(detectScript(f.hi!), "hi", f.a);
    }
});
