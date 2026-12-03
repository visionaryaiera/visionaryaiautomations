// Static industry templates for the public demos. All businesses are FICTIONAL sample data.
export interface DemoFaq {
  q: string;
  a: string;
  keys: string[];
}

export interface Industry {
  id: string;
  label: string;
  business: string;
  emoji: string;
  color: string; // brand colour used in previews
  location: string;
  timings: string;
  services: { name: string; price: string }[];
  faqs: DemoFaq[];
  slots: string[];
  sampleLeads: { name: string; need: string; source: string; stage: LeadStage }[];
  adHeadline: string;
  adText: string;
}

export type LeadStage = "New" | "Contacted" | "Demo booked" | "Won";

export const INDUSTRIES: Industry[] = [
  {
    id: "clinic",
    label: "Clinic",
    business: "Smile Care Dental (sample)",
    emoji: "🦷",
    color: "#0ea5e9",
    location: "Kukatpally, Hyderabad",
    timings: "Mon–Sat 10 AM – 8 PM, Sunday closed",
    services: [
      { name: "Consultation", price: "₹300" },
      { name: "Teeth cleaning", price: "₹800" },
      { name: "Root canal", price: "from ₹4,500" },
      { name: "Braces", price: "from ₹35,000" },
    ],
    faqs: [
      {
        q: "Do you accept insurance?",
        a: "Yes, most major health insurance cards are accepted. Please bring your card.",
        keys: ["insurance", "claim", "cashless"],
      },
      {
        q: "Is parking available?",
        a: "Yes, free parking is available in front of the clinic.",
        keys: ["parking", "park", "bike", "car"],
      },
      {
        q: "Is root canal painful?",
        a: "It is done under local anaesthesia, so most patients feel little or no pain.",
        keys: ["pain", "painful", "hurt", "noppi"],
      },
    ],
    slots: ["Today 5:00 PM", "Today 6:30 PM", "Tomorrow 11:00 AM", "Tomorrow 4:00 PM"],
    sampleLeads: [
      { name: "Priya (sample)", need: "Braces consultation", source: "Instagram", stage: "New" },
      { name: "Kiran (sample)", need: "Tooth pain", source: "WhatsApp", stage: "Contacted" },
      { name: "Anil (sample)", need: "Cleaning", source: "Google", stage: "Demo booked" },
      { name: "Sneha (sample)", need: "Root canal", source: "Website", stage: "Won" },
    ],
    adHeadline: "Painless dental care in Kukatpally",
    adText: "Book a ₹300 consultation on WhatsApp in 30 seconds.",
  },
  {
    id: "realestate",
    label: "Real estate",
    business: "Green Acres Properties (sample)",
    emoji: "🏡",
    color: "#22c55e",
    location: "Kompally, Hyderabad",
    timings: "All days 9 AM – 7 PM",
    services: [
      { name: "2 BHK flat", price: "from ₹55 lakh" },
      { name: "3 BHK flat", price: "from ₹82 lakh" },
      { name: "Open plot (200 sq yd)", price: "from ₹40 lakh" },
      { name: "Site visit", price: "Free" },
    ],
    faqs: [
      {
        q: "Is it RERA approved?",
        a: "Yes, the sample project lists its RERA number on the brochure. Ask us for the brochure.",
        keys: ["rera", "approved", "approval", "legal"],
      },
      {
        q: "Do you help with home loans?",
        a: "Yes, we work with leading banks and help with the loan paperwork.",
        keys: ["loan", "bank", "emi", "finance"],
      },
      {
        q: "When is possession?",
        a: "Ready-to-move and under-construction options are both available. Possession dates are in the brochure.",
        keys: ["possession", "ready", "handover", "completion"],
      },
    ],
    slots: ["Saturday 10:00 AM", "Saturday 4:00 PM", "Sunday 11:00 AM", "Sunday 3:00 PM"],
    sampleLeads: [
      { name: "Ramesh (sample)", need: "3 BHK, budget ₹85 L", source: "Facebook ad", stage: "New" },
      { name: "Lakshmi (sample)", need: "Open plot", source: "WhatsApp", stage: "Contacted" },
      {
        name: "Vikram (sample)",
        need: "2 BHK site visit",
        source: "Website",
        stage: "Demo booked",
      },
      { name: "Farah (sample)", need: "2 BHK", source: "Referral", stage: "Won" },
    ],
    adHeadline: "3 BHK homes in Kompally from ₹82 L",
    adText: "Book a free site visit on WhatsApp — pickup available.",
  },
  {
    id: "restaurant",
    label: "Restaurant",
    business: "Spice Route Kitchen (sample)",
    emoji: "🍛",
    color: "#f97316",
    location: "Madhapur, Hyderabad",
    timings: "All days 12 PM – 11 PM",
    services: [
      { name: "Chicken biryani", price: "₹280" },
      { name: "Veg thali", price: "₹220" },
      { name: "Family pack (4 people)", price: "₹999" },
      { name: "Party order (20+ people)", price: "on request" },
    ],
    faqs: [
      {
        q: "Do you deliver?",
        a: "Yes, we deliver within 5 km. Delivery is free above ₹500.",
        keys: ["deliver", "delivery", "home", "parcel"],
      },
      {
        q: "Do you take table bookings?",
        a: "Yes, you can book a table here in the chat.",
        keys: ["table", "reserve", "reservation", "seat"],
      },
      {
        q: "Do you have veg options?",
        a: "Yes, we have a full veg menu cooked in a separate kitchen.",
        keys: ["veg", "vegetarian", "jain"],
      },
    ],
    slots: ["Today 7:30 PM", "Today 9:00 PM", "Tomorrow 1:00 PM", "Tomorrow 8:00 PM"],
    sampleLeads: [
      { name: "Suresh (sample)", need: "Party order, 40 people", source: "WhatsApp", stage: "New" },
      { name: "Meena (sample)", need: "Table for 6", source: "Instagram", stage: "Contacted" },
      {
        name: "Arjun (sample)",
        need: "Office lunch daily",
        source: "Website",
        stage: "Demo booked",
      },
      { name: "Divya (sample)", need: "Birthday dinner", source: "Google", stage: "Won" },
    ],
    adHeadline: "Hyderabadi biryani, delivered hot",
    adText: "Order on WhatsApp — free delivery above ₹500.",
  },
  {
    id: "salon",
    label: "Salon",
    business: "Glow Studio Salon (sample)",
    emoji: "💇",
    color: "#ec4899",
    location: "Banjara Hills, Hyderabad",
    timings: "Tue–Sun 10 AM – 9 PM, Monday closed",
    services: [
      { name: "Haircut", price: "₹400" },
      { name: "Facial", price: "from ₹1,200" },
      { name: "Bridal package", price: "from ₹15,000" },
      { name: "Hair spa", price: "₹1,500" },
    ],
    faqs: [
      {
        q: "Do you have women stylists?",
        a: "Yes, we have both women and men stylists.",
        keys: ["women", "lady", "female", "stylist"],
      },
      {
        q: "Which products do you use?",
        a: "We use professional salon brands; ask the stylist for options.",
        keys: ["product", "brand", "chemical"],
      },
      {
        q: "Do you do home service?",
        a: "Bridal packages include home service. Other services are in the salon.",
        keys: ["home", "visit", "doorstep"],
      },
    ],
    slots: ["Today 4:00 PM", "Today 7:00 PM", "Tomorrow 12:00 PM", "Tomorrow 6:00 PM"],
    sampleLeads: [
      { name: "Ananya (sample)", need: "Bridal package", source: "Instagram", stage: "New" },
      { name: "Rahul (sample)", need: "Haircut", source: "WhatsApp", stage: "Contacted" },
      { name: "Pooja (sample)", need: "Facial", source: "Google", stage: "Demo booked" },
      { name: "Kavya (sample)", need: "Hair spa", source: "Website", stage: "Won" },
    ],
    adHeadline: "Bridal looks that wow — Banjara Hills",
    adText: "Check bridal packages and book a trial on WhatsApp.",
  },
  {
    id: "coaching",
    label: "Coaching",
    business: "BrightPath Academy (sample)",
    emoji: "📚",
    color: "#8b5cf6",
    location: "Dilsukhnagar, Hyderabad",
    timings: "Mon–Sat 7 AM – 9 PM",
    services: [
      { name: "Spoken English (2 months)", price: "₹6,000" },
      { name: "Bank exams batch", price: "₹18,000" },
      { name: "Class 10 tuition (monthly)", price: "₹3,500" },
      { name: "Free demo class", price: "Free" },
    ],
    faqs: [
      {
        q: "Are online classes available?",
        a: "Yes, every batch has an online option with recorded sessions.",
        keys: ["online", "zoom", "recorded", "live"],
      },
      {
        q: "What are the batch timings?",
        a: "Morning 7 AM, evening 6 PM and weekend batches are available.",
        keys: ["batch", "timing", "morning", "evening", "weekend"],
      },
      {
        q: "Do you give study material?",
        a: "Yes, printed notes and practice tests are included in the fee.",
        keys: ["material", "notes", "books", "test"],
      },
    ],
    slots: ["Tomorrow 7:00 AM", "Tomorrow 6:00 PM", "Saturday 10:00 AM", "Sunday 10:00 AM"],
    sampleLeads: [
      { name: "Sai (sample)", need: "Bank exams", source: "Facebook ad", stage: "New" },
      { name: "Harika (sample)", need: "Spoken English", source: "WhatsApp", stage: "Contacted" },
      { name: "Manoj (sample)", need: "Class 10 maths", source: "Website", stage: "Demo booked" },
      { name: "Teja (sample)", need: "Spoken English", source: "Referral", stage: "Won" },
    ],
    adHeadline: "Crack bank exams with BrightPath",
    adText: "Join a free demo class — book on WhatsApp.",
  },
  {
    id: "retail",
    label: "Retail shop",
    business: "Trendz Fashion Store (sample)",
    emoji: "🛍️",
    color: "#eab308",
    location: "Ameerpet, Hyderabad",
    timings: "All days 10 AM – 10 PM",
    services: [
      { name: "Sarees", price: "from ₹1,499" },
      { name: "Kurtis", price: "from ₹699" },
      { name: "Men's shirts", price: "from ₹899" },
      { name: "Home delivery", price: "Free above ₹1,999" },
    ],
    faqs: [
      {
        q: "Can I return or exchange?",
        a: "Exchange within 7 days with the bill and tags. Sale items are final.",
        keys: ["return", "exchange", "refund", "replace"],
      },
      {
        q: "Do you have COD?",
        a: "Yes, cash on delivery is available within Hyderabad.",
        keys: ["cod", "cash", "payment", "upi", "pay"],
      },
      {
        q: "Do you have new arrivals?",
        a: "New stock arrives every week. We can send photos here on WhatsApp.",
        keys: ["new", "arrival", "latest", "collection", "stock"],
      },
    ],
    slots: ["Today 6:00 PM", "Tomorrow 11:00 AM", "Tomorrow 5:00 PM", "Saturday 12:00 PM"],
    sampleLeads: [
      { name: "Swathi (sample)", need: "Wedding sarees", source: "Instagram", stage: "New" },
      { name: "Imran (sample)", need: "Bulk shirts", source: "WhatsApp", stage: "Contacted" },
      { name: "Bhavana (sample)", need: "Kurtis COD", source: "Facebook ad", stage: "Demo booked" },
      { name: "Nikhil (sample)", need: "Festival shopping", source: "Website", stage: "Won" },
    ],
    adHeadline: "New festive sarees from ₹1,499",
    adText: "See the collection on WhatsApp — COD available.",
  },
];

export const getIndustry = (id?: string | null): Industry =>
  INDUSTRIES.find((i) => i.id === id) ?? INDUSTRIES[0];
