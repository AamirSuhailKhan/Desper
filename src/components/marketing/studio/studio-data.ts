import type { PlanId } from "@/lib/commercial/plans";

export const STUDIO_MORE_TEMPLATES = [
  { slug: "spas-salons", label: "Salons & Spas" },
  { slug: "restaurants-food", label: "Restaurants" },
  { slug: "travel-tourism", label: "Travel & Tours" },
  { slug: "health-wellness", label: "Health & Wellness" },
  { slug: "beauty-cosmetics", label: "Beauty & Skincare" },
  { slug: "automotive-dealers", label: "Car & Bike Dealers" },
  { slug: "home-decor", label: "Home Decor" },
  { slug: "interior-b2b-closer", label: "Interior & B2B" },
] as const;

export const STUDIO_PROBLEMS = [
  {
    id: "missed",
    title: "Enquiries lost after hours",
    before: "14 unread chats waiting on one office phone every morning.",
    after: "Every message arrives in one shared inbox with clear ownership.",
  },
  {
    id: "double",
    title: "Two people replying at once",
    before: "Staff send different prices to the same customer from separate threads.",
    after: "Assign one teammate per chat and leave private internal notes.",
  },
  {
    id: "noshows",
    title: "Forgotten appointments",
    before: "Patients and buyers skip visits when nobody sends a timely reminder.",
    after: "Schedule 24h & 1h WhatsApp reminders plus waitlist alerts (24h window / approved template rules apply).",
  },
  {
    id: "lost-sales",
    title: "Follow-ups slipping away",
    before: "Warm buyers vanish inside endless chat scrolls without a deal value.",
    after: "Move each customer from first enquiry to booked visit or closed sale.",
  },
  {
    id: "bills",
    title: "Confusing message bills",
    before: "Prepaid wallets, extra message markups, and sudden seat-tier jumps.",
    after: "Flat Desper plan fee. Meta bills your own WhatsApp account separately (0% Desper markup).",
  },
] as const;

export interface StudioJourneyStep {
  id: string;
  step: string;
  badge: string;
  title: string;
  actor: "Customer" | "Desper" | "Teammate";
  time: string;
  bubble: string;
  outcome: string;
}

export const STUDIO_JOURNEY: readonly StudioJourneyStep[] = [
  {
    id: "arrive",
    step: "01",
    badge: "Incoming chat",
    title: "Customer messages you on WhatsApp",
    actor: "Customer",
    time: "10:14 AM",
    bubble: "Hi, can I book a dental checkup with Dr. Asha tomorrow morning?",
    outcome: "Lands straight in your shared team inbox. Incoming customer messages are always free from Meta.",
  },
  {
    id: "assign",
    step: "02",
    badge: "Owner assigned",
    title: "Right teammate picks it up",
    actor: "Desper",
    time: "10:14 AM",
    bubble: "Assigned to Vikram · Tagged: OPD · Source: Booking link",
    outcome: "Everyone on the desk sees who owns the chat, avoiding duplicate replies.",
  },
  {
    id: "book",
    step: "03",
    badge: "Slot booked",
    title: "Visit confirmed inside the chat",
    actor: "Teammate",
    time: "10:15 AM",
    bubble: "Dr. Asha is free at 10:30 AM tomorrow. Confirmed under APT-7M2Q.",
    outcome: "If a slot is cancelled, patients on your waitlist are alerted first-come, first-served.",
  },
  {
    id: "remind",
    step: "04",
    badge: "Reminder queued",
    title: "Automatic reminders go out on time",
    actor: "Desper",
    time: "Next day",
    bubble: "Reminder: Your visit with Dr. Asha is in 1 hour at 10:30 AM.",
    outcome: "24-hour and 1-hour WhatsApp alerts help lower missed visits without manual phone calls.",
  },
  {
    id: "sale",
    step: "05",
    badge: "Sale tracked",
    title: "Sales record and daily summary stay fresh",
    actor: "Desper",
    time: "10:42 AM",
    bubble: "Moved to Completed · Visit value ₹1,500 · Daily 8 AM report ready",
    outcome: "The 8 AM clinic summary shows bookings, cancellations, and open slots at a glance.",
  },
] as const;

export const STUDIO_CAPABILITIES = [
  {
    title: "Shared team inbox",
    desc: "One WhatsApp number for your whole desk, with clear owners and private internal notes.",
  },
  {
    title: "Appointment booking & waitlist",
    desc: "Confirm slots in chat, schedule 24h & 1h reminders (hourly cron + approved templates outside 24h), and alert waitlisted patients inside open windows.",
  },
  {
    title: "Customer updates with safety checks",
    desc: "7-point pre-send checklist (0–100 score) flags risky sends and skips STOP opt-outs—guides safer sending without claiming guaranteed immunity.",
  },
  {
    title: "Sales progress boards",
    desc: "Track every enquiry, booked visit, and confirmed sale with values linked to its conversation.",
  },
  {
    title: "Follow-ups & daily summary",
    desc: "Keep callback notes beside chats and schedule an 8 AM clinic summary (email or WhatsApp when hourly cron is configured).",
  },
  {
    title: "Optional AI reply drafting",
    desc: "Available on Growth and above using your own AI account key—you approve every message sent.",
  },
] as const;

export interface StudioIndustry {
  id: string;
  label: string;
  headline: string;
  story: string;
  photo: string;
  photoAlt: string;
  sampleRole: string;
  customerMsg: string;
  teamReply: string;
  outcomeTitle: string;
  outcomeDetail: string;
  solutionHref: string;
}

export const STUDIO_INDUSTRIES: readonly StudioIndustry[] = [
  {
    id: "clinics",
    label: "Clinics",
    headline: "Fewer missed visits, calmer front desks.",
    story:
      "Patients message on WhatsApp to ask doctor timings. Confirm slots inside the chat, schedule 24h and 1h reminders (approved templates outside 24h), and alert waitlisted patients inside open windows.",
    photo: "/images/editorial/clinic-real.jpg",
    photoAlt: "Two healthcare professionals reviewing notes on a tablet at a clinic",
    sampleRole: "Sample patient enquiry",
    customerMsg: "Is Dr. Asha free tomorrow morning for a dental checkup?",
    teamReply: "Yes! Tomorrow at 10:30 AM is confirmed (APT-7M2Q). Reminder scheduled.",
    outcomeTitle: "Tomorrow · 10:30 AM booked",
    outcomeDetail: "24h & 1h reminders via hourly cron · 8 AM summary optional",
    solutionHref: "/solutions/local-businesses",
  },
  {
    id: "real-estate",
    label: "Real Estate",
    headline: "Assign every buyer before interest cools off.",
    story:
      "Portal and ad leads flow into one shared inbox. Route buyers to the right advisor, book weekend walkthroughs, and track deal values through booking.",
    photo: "/images/editorial/realestate-real.jpg",
    photoAlt: "Bright sunlit modern apartment living room ready for a site visit",
    sampleRole: "Sample buyer enquiry",
    customerMsg: "Saw your Whitefield 3BHK listing. Can we visit Saturday morning?",
    teamReply: "Saturday 11 AM is reserved with Ananya. Location pin goes out Friday evening.",
    outcomeTitle: "Site visit · Sat 11:00 AM",
    outcomeDetail: "Advisor: Ananya · Example deal ₹1,45,00,000",
    solutionHref: "/solutions/real-estate",
  },
  {
    id: "coaching",
    label: "Coaching",
    headline: "Handle admission rush without losing parents.",
    story:
      "Keep fee sheets, demo batch timings, and counsellor notes beside every student message so families get fast, consistent answers.",
    photo: "/images/editorial/coaching-real.jpg",
    photoAlt: "Students and a mentor laughing together over laptops in a bright library",
    sampleRole: "Sample parent enquiry",
    customerMsg: "Please share evening NEET batch fees and a free demo seat.",
    teamReply: "Evening batch runs 6–8 PM. I saved a free demo seat for Wednesday at 6 PM.",
    outcomeTitle: "Demo seat saved · Wed 6 PM",
    outcomeDetail: "Counsellor: Maya · Parent reminder scheduled for Wed 4 PM",
    solutionHref: "/solutions/coaching",
  },
  {
    id: "stores",
    label: "Online Stores",
    headline: "Turn size questions into confirmed orders.",
    story:
      "Answer product questions quickly, keep order notes linked to each customer, and send delivery updates without per-message markups.",
    photo: "/images/editorial/store-real.jpg",
    photoAlt: "Shop owner assisting a smiling customer holding a smartphone at a white counter",
    sampleRole: "Sample shopper enquiry",
    customerMsg: "Is the ivory linen kurta in stock in Size M for express shipping?",
    teamReply: "Yes, Size M ships within 24 hours. Reply CONFIRM and I'll pin your order note.",
    outcomeTitle: "Order note saved · Size M",
    outcomeDetail: "Express dispatch queued · Manual notes & webhook bridge",
    solutionHref: "/solutions/ecommerce",
  },
  {
    id: "agencies",
    label: "Agencies",
    headline: "Manage up to 10 client numbers cleanly.",
    story:
      "Keep each client's enquiries, teammates, and ad-to-sale reports separate inside one workspace—with a 20% recurring referral ledger.",
    photo: "/images/editorial/agency-real.jpg",
    photoAlt: "Three creative teammates collaborating around laptops at a wooden table",
    sampleRole: "Sample agency enquiry",
    customerMsg: "We handle ads for 6 clinics. Can each client track its own leads?",
    teamReply: "Yes. Agency includes up to 10 client numbers, 25 seats, and separate reports.",
    outcomeTitle: "6 client numbers ready",
    outcomeDetail: "Agency plan · Separate ad tracking · 20% referral ledger",
    solutionHref: "/solutions/agencies",
  },
  {
    id: "services",
    label: "Home Services",
    headline: "Quote jobs fast and confirm arrival slots.",
    story:
      "Keep technician assignments, quote estimates, and visit windows beside every customer thread so repeat service reminders go out cleanly.",
    photo: "/images/editorial/services-real.jpg",
    photoAlt: "Home service technician wearing a yellow hard hat inspecting an electrical switch",
    sampleRole: "Sample service request",
    customerMsg: "Need deep cleaning for two split ACs in Indiranagar this weekend.",
    teamReply: "Saturday 2–4 PM is open. Estimate is ₹1,200 for both units.",
    outcomeTitle: "Visit slot quoted · ₹1,200",
    outcomeDetail: "Indiranagar · Sat 2–4 PM · Follow-up note saved",
    solutionHref: "/solutions/service-businesses",
  },
] as const;

export const STUDIO_INTEGRATIONS = [
  {
    name: "WhatsApp Cloud API",
    type: "Direct",
    desc: "Connect your own Meta Business number. Meta bills message fees separately with 0% Desper markup.",
  },
  {
    name: "Click-to-WhatsApp Ads",
    type: "Included",
    desc: "Track ad-originated chats inside Meta's 72-hour free entry-point window.",
  },
  {
    name: "REST API & webhooks",
    type: "Growth+",
    desc: "Connect forms or internal tools with signed webhooks. Native Shopify/WooCommerce sync is planned.",
  },
  {
    name: "CSV imports & exports",
    type: "1-click",
    desc: "Import CSVs from WATI, Interakt, AiSensy, 99acres, MagicBricks, or Housing.com anytime.",
  },
] as const;

export const STUDIO_META_RATES_IN = [
  { label: "Customer messages you", price: "Free", note: "Always free from Meta" },
  { label: "First 1,000 replies / month", price: "Free", note: "Per business number (service window)" },
  { label: "Replies after 1,000 / month", price: "₹0.1150", note: "Per delivered reply" },
  { label: "Reminders & confirmations", price: "₹0.1150", note: "Utility templates" },
  { label: "One-time passcodes (OTPs)", price: "₹0.1150", note: "Authentication templates (domestic)" },
  { label: "Promotional offers", price: "₹0.8631", note: "Marketing templates" },
] as const;

export interface StudioCompareRow {
  name: string;
  isDesper: boolean;
  plan: string;
  price: string;
  commitment: string;
  messaging: string;
  sourceLabel: string;
  sourceUrl: string;
  checkedDate: string;
}

export const STUDIO_COMPARE_ROWS: readonly StudioCompareRow[] = [
  {
    name: "Desper",
    isDesper: true,
    plan: "Growth (5 seats) · Starter ₹499 (2)",
    price: "₹999/mo (₹799 annual)",
    commitment: "Monthly or annual · excl. 18% GST",
    messaging: "0% markup · Meta fees separate",
    sourceLabel: "Desper pricing",
    sourceUrl: "/pricing",
    checkedDate: "Jan 1, 2027",
  },
  {
    name: "WATI",
    isDesper: false,
    plan: "Growth (3 seats) · Pro (5 seats)",
    price: "₹2,999 – ₹6,499/mo (qtr: ₹2,699 – ₹5,799)",
    commitment: "Monthly or quarterly · excl. GST",
    messaging: "Separate WATI rate card",
    sourceLabel: "wati.io/pricing",
    sourceUrl: "https://www.wati.io/pricing/",
    checkedDate: "Jan 1, 2027",
  },
  {
    name: "Interakt",
    isDesper: false,
    plan: "Starter (1 ch.) · Growth (WA+IG)",
    price: "₹3,499/qtr (Starter) · ₹2,799/mo (Growth)",
    commitment: "Starter WA qtrly · Growth monthly",
    messaging: "Separate Interakt rates",
    sourceLabel: "interakt.shop/pricing",
    sourceUrl: "https://www.interakt.shop/pricing/",
    checkedDate: "Jan 1, 2027",
  },
  {
    name: "AiSensy",
    isDesper: false,
    plan: "Basic / Pro (1 owner + 5 agents)",
    price: "₹1,500 – ₹3,200/mo (+bot ₹2,500)",
    commitment: "Monthly · excl. GST",
    messaging: "₹1.09 Mkt · ₹0.145 Util/Auth/Svc",
    sourceLabel: "aisensy.com/pricing",
    sourceUrl: "https://aisensy.com/pricing",
    checkedDate: "Jan 1, 2027",
  },
  {
    name: "Gallabox",
    isDesper: false,
    plan: "Basic (3 users) · Essential (6)",
    price: "₹2,999 – ₹6,999/mo equiv.",
    commitment: "Quarterly or annual only",
    messaging: "₹0.9926 Mkt · ₹0.1323 Util/Auth/Svc",
    sourceLabel: "gallabox.com/pricing",
    sourceUrl: "https://gallabox.com/pricing",
    checkedDate: "Jan 1, 2027",
  },
  {
    name: "Respond.io",
    isDesper: false,
    plan: "Starter (5 users) · Growth (10)",
    price: "$99 – $199/mo ($79 – $159 annual)",
    commitment: "Monthly or annual · MAC metered",
    messaging: "Meta fees separate",
    sourceLabel: "respond.io/pricing",
    sourceUrl: "https://respond.io/pricing",
    checkedDate: "Jan 1, 2027",
  },
  {
    name: "Kommo",
    isDesper: false,
    plan: "Base · Advanced (per user)",
    price: "$25 – $35/user/mo",
    commitment: "6-month minimum upfront",
    messaging: "Provider / Meta fees separate",
    sourceLabel: "kommo.com/pricing",
    sourceUrl: "https://www.kommo.com/pricing/",
    checkedDate: "Jan 1, 2027",
  },
] as const;

export const STUDIO_PLAN_COPY: Record<
  PlanId,
  { whoFor: string; highlights: readonly string[] }
> = {
  starter: {
    whoFor: "Lean 2-person desks getting started on WhatsApp Cloud API.",
    highlights: [
      "1 WhatsApp number · 2 team members",
      "Up to 2,000 contacts & 3 active workflows",
      "0–100 pre-send safety checklist",
      "1-click full data export",
    ],
  },
  growth: {
    whoFor: "Most clinics, property brokers, and coaching teams.",
    highlights: [
      "1 WhatsApp number · 5 team members",
      "Up to 10,000 contacts & 15 workflows",
      "Booking, scheduled reminders & waitlist",
      "Optional AI drafting (your own key)",
    ],
  },
  business: {
    whoFor: "Growing teams running up to 3 WhatsApp numbers.",
    highlights: [
      "Up to 3 WhatsApp numbers · 15 members",
      "Up to 50,000 contacts & unlimited workflows",
      "Priority support during IST hours",
      "Free guided setup on Annual billing",
    ],
  },
  agency: {
    whoFor: "Marketing agencies managing up to 10 client numbers.",
    highlights: [
      "Up to 10 WhatsApp numbers · 25 members",
      "Up to 100,000 contacts & separate tracking",
      "20% recurring referral commission ledger",
      "Dedicated onboarding + Annual setup waiver",
    ],
  },
};

export const STUDIO_TRUST_PILLARS = [
  {
    title: "Zero fabricated proof",
    desc: "No invented customer logos, ratings, or inflated savings. Inspect the live product walkthrough instead.",
  },
  {
    title: "Your records stay yours",
    desc: "Export contacts, deals, templates, and conversation records (CSV/JSON) anytime—even after cancelling.",
  },
  {
    title: "Direct Meta billing",
    desc: "Desper charges a flat subscription fee. WhatsApp message charges go straight to Meta in your own name.",
  },
  {
    title: "Cancel in one click",
    desc: "Cancel renewal in Settings once paid billing is enabled. No prepaid wallet lock-in or annual trap.",
  },
] as const;

export const STUDIO_FAQS = [
  {
    q: "Does Desper guarantee my WhatsApp number can never be banned?",
    a: "No software can guarantee that—Meta enforces its own messaging policies. Desper runs a 7-point pre-send safety checklist (0–100 score) covering quality rating, daily quota headroom, 48h overlap, cold CSV uploads, marketing spikes, utility promo wording, and automatic STOP opt-out exclusion.",
  },
  {
    q: "How do the 1,000 free monthly replies work?",
    a: "Under Meta's India pricing (excl. 18% GST), incoming customer messages are free and every number gets 1,000 free service replies per month inside the 24-hour window. Past 1,000, Meta charges ₹0.1150 per delivered reply; Utility and domestic Authentication OTPs are ₹0.1150; Marketing is ₹0.8631. Desper adds 0% markup—but Meta message charges are billed separately from your Desper plan.",
  },
  {
    q: "Do automated reminders and the 8 AM summary work out of the box?",
    a: "Both workers are built into Desper, and sending reliably on time requires an hourly scheduler (GitHub Actions cron workflow included) because Vercel Hobby only runs cron jobs once daily. Messages sent outside Meta's 24-hour customer service window also require an approved Utility template.",
  },
  {
    q: "Is Desper an official Meta Business Partner?",
    a: "Desper is an independent workspace built on Meta's WhatsApp Cloud API. You connect your own Meta Business number directly so your account and billing stay in your name.",
  },
  {
    q: "How long does setup actually take?",
    a: "If your Meta Business Manager and WhatsApp number are already approved, connecting takes minutes. New Meta business verification depends on Meta's review speed. Optional guided setup (₹2,499, free on Annual Growth, Business, and Agency plans) is available.",
  },
  {
    q: "Do I need an AI key to use Desper?",
    a: "No. Shared inbox, appointments, reminders, updates, and sales tracking all work without AI. Optional AI reply drafting is available on Growth and above using your own AI account key.",
  },
  {
    q: "Can I cancel anytime and keep my customer list?",
    a: "Yes. Once paid billing is enabled in your workspace, cancel renewal in one click from Settings and export contacts, deals, templates, and conversation records in CSV/JSON whenever you need them.",
  },
] as const;
