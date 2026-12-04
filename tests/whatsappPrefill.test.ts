import { test } from "node:test";
import assert from "node:assert/strict";
import { SERVICE_MESSAGES, PREFILL_LINES, whatsAppMessage, buildWhatsAppUrl, WHATSAPP_NUMBER } from "../src/lib/whatsapp.ts";

test("English prefill is unchanged", () => {
  for (const k of Object.keys(SERVICE_MESSAGES) as (keyof typeof SERVICE_MESSAGES)[])
    assert.equal(whatsAppMessage(k, "en"), SERVICE_MESSAGES[k]);
});

test("every prefill line has a Telugu and Hindi version", () => {
  for (const lang of ["te", "hi"] as const)
    for (const [k, msg] of Object.entries(SERVICE_MESSAGES))
      for (const line of msg.split("\n").filter(Boolean))
        if (/[a-z]/.test(line.replace(/Visionary AI Automations|Industry:|Inbound \/ Outbound:|Product \/ Service:|Target Audience:/g, "")))
          assert.ok(PREFILL_LINES[lang][line], `${lang} ${k}: ${line}`);
});

test("localized URL keeps the business number", () => {
  const u = buildWhatsAppUrl("general", "te");
  assert.ok(u.startsWith(`https://wa.me/${WHATSAPP_NUMBER}?text=`));
  assert.match(decodeURIComponent(u), /నమస్తే/);
  assert.match(decodeURIComponent(buildWhatsAppUrl("voice-agent", "hi")), /AI Voice Agent चाहिए/);
});

test("placeholder Google Forms are never linked (service pages fall back to WhatsApp)", async () => {
  const { realFormUrl, isValidFormUrl } = await import("../src/lib/forms.ts");
  for (const k of ["ai-automation", "whatsapp-chatbot", "voice-agent", "website", "video-ads", "general"] as const)
    assert.equal(realFormUrl(k), null, k);
  assert.equal(isValidFormUrl("https://docs.google.com/forms/d/e/1FAIpQLSc_WEBSITE_PLACEHOLDER/viewform"), false);
  assert.equal(isValidFormUrl("https://forms.gle/abc123"), true);
});
