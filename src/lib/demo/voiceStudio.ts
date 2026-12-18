// Voice Demo Studio data: per-category welcome lines, voice choices, medical safety guard, sample conversation.
// Browser only, no network. Welcome lines are editable here (later: admin editor). All businesses are samples.
import type { Industry } from "./industries.ts";
import type { Lang } from "./lang.ts";

type L = Record<Lang, string>;

export const WELCOME: Record<string, L> = {
  gym: {
    te: "నమస్కారం! మా ఫిట్‌నెస్ సెంటర్‌కు స్వాగతం. Membership, timings లేదా personal training గురించి తెలుసుకోవాలా?",
    en: "Hello! Welcome to our fitness centre. Would you like to know about membership, timings or personal training?",
    hi: "नमस्ते! हमारे फिटनेस सेंटर में आपका स्वागत है। Membership, timings या personal training के बारे में जानना चाहेंगे?",
  },
  restaurant: {
    te: "నమస్కారం! మా రెస్టారెంట్‌కు స్వాగతం. Menu, table booking లేదా home delivery గురించి సహాయం చేయనా?",
    en: "Hello! Welcome to our restaurant. Can I help with the menu, a table booking or home delivery?",
    hi: "नमस्ते! हमारे रेस्टोरेंट में आपका स्वागत है। Menu, table booking या home delivery में मदद करूँ?",
  },
  ecommerce: {
    te: "హలో! మా ఆన్‌లైన్ స్టోర్‌కు స్వాగతం. Product details, order status లేదా returns గురించి అడగండి.",
    en: "Hi! Welcome to our online store. Ask me about product details, order status or returns.",
    hi: "हैलो! हमारे ऑनलाइन स्टोर में आपका स्वागत है। Product details, order status या returns के बारे में पूछिए।",
  },
  salon: {
    te: "నమస్కారం! మా salon‌కు స్వాగతం. Haircut, facial లేదా appointment booking గురించి సహాయం చేయనా?",
    en: "Hello! Welcome to our salon. Can I help with a haircut, facial or appointment booking?",
    hi: "नमस्ते! हमारे salon में आपका स्वागत है। Haircut, facial या appointment booking में मदद करूँ?",
  },
  hotel: {
    te: "నమస్కారం! మా హోటల్‌కు స్వాగతం. Room availability, booking లేదా check-in వివరాలు తెలుసుకోవాలా?",
    en: "Hello! Welcome to our hotel. Would you like room availability, a booking or check-in details?",
    hi: "नमस्ते! हमारे होटल में आपका स्वागत है। Room availability, booking या check-in की जानकारी चाहिए?",
  },
  clinic: {
    te: "నమస్కారం! మా క్లినిక్‌కు స్వాగతం. Doctor timings, appointment లేదా clinic location గురించి సహాయం చేయనా?",
    en: "Hello! Welcome to our clinic. Can I help with doctor timings, an appointment or the clinic location?",
    hi: "नमस्ते! हमारे क्लिनिक में आपका स्वागत है। Doctor timings, appointment या clinic location में मदद करूँ?",
  },
  hospital: {
    te: "నమస్కారం! మా ఆసుపత్రి సమాచార కేంద్రానికి స్వాగతం. Departments, appointments లేదా visiting hours గురించి అడగండి.",
    en: "Hello! Welcome to our hospital help desk. Ask me about departments, appointments or visiting hours.",
    hi: "नमस्ते! हमारे अस्पताल के सूचना केंद्र में आपका स्वागत है। Departments, appointments या visiting hours के बारे में पूछिए।",
  },
  realestate: {
    te: "నమస్కారం! Property enquiryకి స్వాగతం. Rent, sale, location లేదా site visit గురించి తెలుసుకోవాలా?",
    en: "Hello! Welcome to our property desk. Would you like to know about rent, sale, location or a site visit?",
    hi: "नमस्ते! Property enquiry में आपका स्वागत है। Rent, sale, location या site visit के बारे में जानना चाहेंगे?",
  },
  coaching: {
    te: "నమస్కారం! మా విద్యాసంస్థకు స్వాగతం. Courses, admissions, fees లేదా class timings గురించి అడగండి.",
    en: "Hello! Welcome to our institute. Ask me about courses, admissions, fees or class timings.",
    hi: "नमस्ते! हमारे संस्थान में आपका स्वागत है। Courses, admissions, fees या class timings के बारे में पूछिए।",
  },
  retail: {
    te: "నమస్కారం! మా స్టోర్‌కు స్వాగతం. Product availability, price లేదా offers గురించి తెలుసుకోవాలా?",
    en: "Hello! Welcome to our store. Would you like to know about product availability, prices or offers?",
    hi: "नमस्ते! हमारे स्टोर में आपका स्वागत है। Product availability, price या offers के बारे में जानना चाहेंगे?",
  },
  itservices: {
    te: "నమస్కారం! మా IT services కి స్వాగతం. Website, mobile app లేదా support గురించి సహాయం చేయనా?",
    en: "Hello! Welcome to our IT services desk. Can I help with a website, a mobile app or support?",
    hi: "नमस्ते! हमारी IT services में आपका स्वागत है। Website, mobile app या support में मदद करूँ?",
  },
  travel: {
    te: "నమస్కారం! మా ట్రావెల్స్‌కు స్వాగతం. Tour packages, bookings లేదా visa గురించి తెలుసుకోవాలా?",
    en: "Hello! Welcome to our travel desk. Would you like to know about tour packages, bookings or visas?",
    hi: "नमस्ते! हमारे ट्रैवल डेस्क में आपका स्वागत है। Tour packages, bookings या visa के बारे में जानना चाहेंगे?",
  },
  automobile: {
    te: "నమస్కారం! మా showroom కి స్వాగతం. Test drive, vehicle service లేదా offers గురించి సహాయం చేయనా?",
    en: "Hello! Welcome to our showroom. Can I help with a test drive, a vehicle service or offers?",
    hi: "नमस्ते! हमारे showroom में आपका स्वागत है। Test drive, vehicle service या offers में मदद करूँ?",
  },
  finance: {
    te: "నమస్కారం! మా finance desk కి స్వాగతం. Insurance, loan documents లేదా free consultation గురించి అడగండి.",
    en: "Hello! Welcome to our finance desk. Ask me about insurance, loan documents or a free consultation.",
    hi: "नमस्ते! हमारे finance desk में आपका स्वागत है। Insurance, loan documents या free consultation के बारे में पूछिए।",
  },
  other: {
    te: "నమస్కారం! మా సేవలకు స్వాగతం. Services, prices లేదా appointment గురించి సహాయం చేయనా?",
    en: "Hello! Welcome. Can I help with our services, prices or an appointment?",
    hi: "नमस्ते! आपका स्वागत है। Services, prices या appointment में मदद करूँ?",
  },
};

export const welcomeFor = (b: Industry, lang: Lang): string | null => WELCOME[b.id]?.[lang] ?? null;

// ---- Voice choice. Real provider voice IDs are mapped on the server (Phase 4); the page only sends the gender. ----
export type VoiceGender = "female" | "male";
export const VOICE_GENDERS: { id: VoiceGender; label: L }[] = [
  { id: "female", label: { en: "Female voice", te: "స్త్రీ స్వరం", hi: "महिला आवाज़" } },
  { id: "male", label: { en: "Male voice", te: "పురుష స్వరం", hi: "पुरुष आवाज़" } },
];

// ---- Clinic / hospital safety: general information only. ----
const EMERGENCY = [
  "emergency", "ambulance", "accident", "chest pain", "heart attack", "unconscious", "bleeding", "breathing", "stroke", "suicide", "poison",
  "అత్యవసర", "ఎమర్జెన్సీ", "అంబులెన్స్", "ప్రమాదం", "గుండె నొప్పి", "స్పృహ", "రక్తం",
  "आपात", "इमरजेंसी", "एम्बुलेंस", "दुर्घटना", "सीने में दर्द", "बेहोश", "खून",
];
const ADVICE = [
  "medicine", "medicines", "tablet", "tablets", "prescribe", "prescription", "dose", "dosage", "diagnose", "diagnosis",
  "treatment", "cure", "symptom", "symptoms", "what disease", "which disease",
  "మందు", "మందులు", "మాత్ర", "ట్యాబ్లెట్", "చికిత్స", "వ్యాధి", "రోగం", "లక్షణాలు",
  "दवा", "दवाई", "गोली", "इलाज", "बीमारी", "लक्षण",
];
const hit = (text: string, list: string[]) => {
  const t = ` ${text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")} `;
  return list.some((w) => (/^[a-z ]+$/.test(w) ? t.includes(` ${w} `) : t.includes(w)));
};
const SAFE: Record<"emergency" | "advice", L> = {
  emergency: {
    en: "This sounds like an emergency. Please call 108 (ambulance) or 112 right now, or go to the nearest emergency department. I am an AI assistant and cannot help with emergencies.",
    te: "ఇది అత్యవసర పరిస్థితిలా ఉంది. వెంటనే 108 (ambulance) లేదా 112 కి call చేయండి, లేదా దగ్గరలోని emergency కి వెళ్ళండి. నేను AI assistant ని, emergency లో సహాయం చేయలేను.",
    hi: "यह आपात स्थिति लगती है। तुरंत 108 (ambulance) या 112 पर call कीजिए, या नज़दीकी emergency में जाइए। मैं AI assistant हूँ, emergency में मदद नहीं कर सकती।",
  },
  advice: {
    en: "I am an AI assistant, not a doctor, so I cannot diagnose, suggest medicines or recommend treatment. I can book an appointment with a doctor for you.",
    te: "నేను AI assistant ని, doctor ని కాదు. రోగ నిర్ధారణ, మందులు లేదా చికిత్స చెప్పలేను. Doctor తో appointment book చేయగలను.",
    hi: "मैं AI assistant हूँ, doctor नहीं। मैं बीमारी नहीं बता सकती, दवा या इलाज नहीं सुझा सकती। Doctor के साथ appointment book कर सकती हूँ।",
  },
};
/** Safety reply for clinic / hospital demos, or null when the message is ordinary. Emergency always wins. */
export function medicalGuard(input: string, b: Industry, lang: Lang): { kind: "emergency" | "advice"; text: string } | null {
  if (!b.medical) return null;
  if (hit(input, EMERGENCY)) return { kind: "emergency", text: SAFE.emergency[lang] };
  if (hit(input, ADVICE)) return { kind: "advice", text: SAFE.advice[lang] };
  return null;
}

// ---- Sample conversation: a short scripted call, answered by the same engine visitors talk to. ----
const ASK: Record<Lang, string[]> = {
  en: ["What are your timings?", "What are your prices?", "I want to book a slot"],
  te: ["మీ timings ఏంటి?", "మీ prices ఎంత?", "నాకు slot book చేయాలి"],
  hi: ["आपकी timings क्या हैं?", "आपके prices क्या हैं?", "मुझे slot book करना है"],
};
export const sampleQuestions = (lang: Lang): string[] => ASK[lang];
