import type { CompareSlug } from "@/lib/commercial/competitor-research";
import type { PlanId } from "@/lib/commercial/plans";

export interface HeroStreamCard {
  id: string;
  initials: string;
  customer: string;
  topic: string;
  sourceLabel: string;
  incoming: string;
  reply: string;
  confirmationChip: string;
  assignee: string;
  statusLabel: string;
  replySpeed: string;
  time: string;
  tags: readonly string[];
  value: string;
  stageStep: number;
}

export const HERO_STREAM_CARDS: readonly HeroStreamCard[] = [
  {
    id: "priya",
    initials: "PN",
    customer: "Priya Nair",
    topic: "Dental checkup",
    sourceLabel: "From Clinic booking link",
    incoming: "Can I book an evening checkup with Dr. Asha today?",
    reply: "Booked for 10:30 AM tomorrow. Please arrive 10 minutes early.",
    confirmationChip: "Dr. Asha · Tomorrow 10:30 AM · Reminder set",
    assignee: "Vikram",
    statusLabel: "Booked · 10:30 AM",
    replySpeed: "Replied in 12s",
    time: "10:14 AM",
    tags: ["OPD", "Reminder queued"],
    value: "₹1,500",
    stageStep: 4,
  },
  {
    id: "rohan",
    initials: "RK",
    customer: "Rohan Kulkarni",
    topic: "3BHK visit",
    sourceLabel: "From Click-to-WhatsApp Ad",
    incoming: "Is the Whitefield 3BHK sample flat open Saturday morning?",
    reply: "Saturday 11 AM is reserved with Ananya. See you at the gate.",
    confirmationChip: "Whitefield 3BHK · Sat 11:00 AM · Pin scheduled",
    assignee: "Ananya",
    statusLabel: "Visit · ₹1.45 Cr",
    replySpeed: "Replied in 18s",
    time: "10:19 AM",
    tags: ["3BHK", "Whitefield"],
    value: "₹1,45,00,000",
    stageStep: 3,
  },
  {
    id: "meera",
    initials: "MK",
    customer: "Meera Krishnan",
    topic: "Demo batch",
    sourceLabel: "From Click-to-WhatsApp Ad",
    incoming: "Please share evening NEET batch fees and demo seat info.",
    reply: "Evening batch runs 6–8 PM. I saved a free seat for Wednesday.",
    confirmationChip: "NEET Batch · Wed 6:00 PM · Demo seat saved",
    assignee: "Maya",
    statusLabel: "Demo · Wed 6 PM",
    replySpeed: "Replied in 9s",
    time: "10:27 AM",
    tags: ["Admissions", "Parent"],
    value: "₹68,000",
    stageStep: 3,
  },
] as const;

export const PROOF_RAIL_ITEMS = [
  { value: "₹499/mo", label: "Flat workspace fee", note: "Starts at 2 team members" },
  { value: "0% Markup", label: "Direct Meta billing", note: "Pay official WhatsApp rates" },
  { value: "1,000 Free", label: "Monthly service replies", note: "Included per number by Meta" },
  { value: "Zero Lock-in", label: "No prepaid wallet", note: "Cancel & export anytime" },
] as const;

export interface CommandTabDef {
  id: "inbox" | "booking" | "broadcasts" | "pipeline";
  title: string;
  desc: string;
}

export const COMMAND_TABS: readonly CommandTabDef[] = [
  {
    id: "inbox",
    title: "Shared Team Inbox",
    desc: "Everyone answers from one number with clear chat owners and private notes.",
  },
  {
    id: "booking",
    title: "In-Chat Appointment Booking",
    desc: "Book clinic slots in chat with 24h/1h reminders and smart waitlist auto-fill.",
  },
  {
    id: "broadcasts",
    title: "Safe Broadcasts & Opt-Outs",
    desc: "Run a 0–100 safety check before sending and pause STOP replies automatically.",
  },
  {
    id: "pipeline",
    title: "Visual Sales Board",
    desc: "Move enquiries from first chat to booked visit or closed sale with clear values.",
  },
] as const;

export const COMMAND_INBOX_ROWS = [
  {
    name: "Rohan Kulkarni",
    owner: "Ananya",
    note: "Internal note: Prefers Saturday morning walkthrough",
    preview: "Whitefield 3BHK — brochure sent",
    status: "Active" as const,
    time: "10:19 AM",
  },
  {
    name: "Kavita Sharma",
    owner: "Vikram",
    note: "Internal note: Waiting for spouse confirmation",
    preview: "Callback scheduled for 4:30 PM",
    status: "Follow-up" as const,
    time: "10:05 AM",
  },
  {
    name: "Kiran Traders",
    owner: "Priya",
    note: "Internal note: Bulk order quote approved",
    preview: "Shared quote for 50 office chairs",
    status: "Active" as const,
    time: "9:48 AM",
  },
  {
    name: "Arjun Rao",
    owner: "Maya",
    note: "Internal note: Requested evening batch syllabus",
    preview: "Follow up after Wednesday demo",
    status: "Follow-up" as const,
    time: "9:22 AM",
  },
];

export const COMMAND_SLOTS = [
  { time: "10:00 AM", doctor: "Dr. Asha Verma", state: "booked" as const, note: "Booked · Reminders queued" },
  { time: "10:30 AM", doctor: "Dr. Asha Verma", state: "open" as const, note: "Open · Bookable in WhatsApp" },
  { time: "11:00 AM", doctor: "Dr. Asha Verma", state: "open" as const, note: "Open · Waitlist auto-fill on" },
  { time: "11:30 AM", doctor: "Dr. Asha Verma", state: "waitlist" as const, note: "Cancelled · First YES wins" },
] as const;

export const COMMAND_SALES_STAGES = [
  {
    stage: "New enquiry",
    count: 4,
    total: "₹1,42,00,000",
    cards: [
      { title: "2BHK Garden Wing", value: "₹78,00,000", owner: "Ananya" },
      { title: "Annual batch enquiry", value: "₹64,000", owner: "Maya" },
    ],
  },
  {
    stage: "Visit booked",
    count: 3,
    total: "₹1,48,25,000",
    cards: [
      { title: "Whitefield 3BHK", value: "₹1,45,00,000", owner: "Ananya" },
      { title: "Dental consult · OPD", value: "₹1,500", owner: "Vikram" },
    ],
  },
  {
    stage: "Confirmed",
    count: 2,
    total: "₹3,93,000",
    cards: [
      { title: "Office Chairs (50)", value: "₹3,25,000", owner: "Priya" },
      { title: "Foundation enrolment", value: "₹68,000", owner: "Maya" },
    ],
  },
] as const;

export interface IndustrySimDef {
  id: string;
  label: string;
  solutionSlug: string;
  customer: string;
  initials: string;
  phone: string;
  source: string;
  intent: string;
  incoming: string;
  reply: string;
  actionCardTitle: string;
  actionCardMeta: string;
  quickReplies: readonly string[];
  tags: readonly string[];
  reminder: string;
  stageLabel: string;
  stageIndex: number;
  dealValue: string;
}

export const INDUSTRY_SIMULATORS: readonly IndustrySimDef[] = [
  {
    id: "real-estate",
    label: "Real Estate",
    solutionSlug: "real-estate",
    customer: "Rohan Deshmukh",
    initials: "RD",
    phone: "+91 98••• ••412",
    source: "WhatsApp property ad",
    intent: "3BHK · Saturday site visit",
    incoming: "Hi, saw your Whitefield 3BHK listing. Are Saturday morning visits open?",
    reply: "Yes Rohan! Saturday 11 AM is reserved with Ananya. I will send the map pin Friday evening.",
    actionCardTitle: "Site visit reserved",
    actionCardMeta: "Whitefield 3BHK · Sat 11:00 AM · Host: Ananya",
    quickReplies: ["Brochure PDF shared", "4 PM slot is open too"],
    tags: ["Whitefield", "3BHK", "Site visit"],
    reminder: "Friday 6:00 PM · Share pin & brochure",
    stageLabel: "Visit booked",
    stageIndex: 2,
    dealValue: "₹1,45,00,000",
  },
  {
    id: "clinics",
    label: "Clinics",
    solutionSlug: "local-businesses",
    customer: "Suresh Iyer",
    initials: "SI",
    phone: "+91 99••• ••809",
    source: "Clinic booking link",
    intent: "Dental checkup · Morning OPD",
    incoming: "Hello, is Dr. Asha free for a dental checkup tomorrow morning?",
    reply: "Yes Suresh! Tomorrow 10:30 AM is confirmed under APT-7M2Q. Reply anytime to reschedule.",
    actionCardTitle: "Slot confirmed · APT-7M2Q",
    actionCardMeta: "Dr. Asha · Tomorrow 10:30 AM · 24h/1h alert set",
    quickReplies: ["Add to waitlist instead", "Clinic directions sent"],
    tags: ["OPD", "Morning", "Confirmed"],
    reminder: "24h & 1h before visit · WhatsApp alert",
    stageLabel: "Appointment confirmed",
    stageIndex: 3,
    dealValue: "₹1,500",
  },
  {
    id: "coaching",
    label: "Coaching",
    solutionSlug: "coaching",
    customer: "Meera Krishnan",
    initials: "MK",
    phone: "+91 97••• ••224",
    source: "Parent referral",
    intent: "Evening NEET batch + demo",
    incoming: "Please share evening NEET batch timings and book a demo seat.",
    reply: "Evening batches run 6–8 PM Mon–Fri. I have reserved a free demo seat this Wednesday at 6 PM.",
    actionCardTitle: "Demo seat saved",
    actionCardMeta: "Evening NEET Batch · Wed 6:00 PM · Free trial",
    quickReplies: ["Fee structure sent", "Call parent at 5 PM"],
    tags: ["NEET", "Demo seat", "Parent"],
    reminder: "Wednesday 4:00 PM · Demo reminder",
    stageLabel: "Demo reserved",
    stageIndex: 2,
    dealValue: "₹68,000",
  },
  {
    id: "ecommerce",
    label: "Online Stores",
    solutionSlug: "ecommerce",
    customer: "Neha Kapoor",
    initials: "NK",
    phone: "+91 96••• ••551",
    source: "Product enquiry",
    intent: "Size availability & dispatch",
    incoming: "Is the linen kurta available in Size M for express delivery?",
    reply: "Yes Neha! Size M is in stock and ships within 24 hours. Reply CONFIRM to hold your order note.",
    actionCardTitle: "Order note pinned",
    actionCardMeta: "Linen Kurta · Size M · Express 24h dispatch",
    quickReplies: ["Size chart shared", "COD verified"],
    tags: ["Size M", "Express", "Order note"],
    reminder: "Tomorrow 11:00 AM · Dispatch update",
    stageLabel: "Order confirmed",
    stageIndex: 3,
    dealValue: "₹2,499",
  },
  {
    id: "agencies",
    label: "Marketing Agencies",
    solutionSlug: "agencies",
    customer: "Karan Mehta",
    initials: "KM",
    phone: "+91 98••• ••730",
    source: "Retainer ad lead",
    intent: "6 client WhatsApp numbers",
    incoming: "We manage 6 clinic clients. Can we track each client's ad leads separately?",
    reply: "Yes Karan! Agency plan covers up to 10 numbers, 25 teammates, and ad-to-booking reports.",
    actionCardTitle: "Agency tracking summary",
    actionCardMeta: "6 client numbers · Separate ad ROI · 20% referral",
    quickReplies: ["Savings link sent", "Walkthrough booked"],
    tags: ["Agency", "6 clients", "Ad tracking"],
    reminder: "Thursday 3:00 PM · Live walkthrough",
    stageLabel: "Qualified lead",
    stageIndex: 2,
    dealValue: "₹3,999/mo",
  },
  {
    id: "home-services",
    label: "Home Services",
    solutionSlug: "service-businesses",
    customer: "Deepak Joshi",
    initials: "DJ",
    phone: "+91 95••• ••118",
    source: "Local search link",
    intent: "AC service · 2 split units",
    incoming: "Need deep cleaning for two split ACs in Indiranagar this weekend.",
    reply: "Saturday 2–4 PM is available for Indiranagar. Estimated quote is ₹1,200 for both units.",
    actionCardTitle: "Visit slot quoted",
    actionCardMeta: "2 split ACs · Sat 2–4 PM · Est. ₹1,200",
    quickReplies: ["Technician assigned", "Sunday morning open"],
    tags: ["Indiranagar", "AC service", "Weekend"],
    reminder: "Saturday 12:00 PM · Arrival alert",
    stageLabel: "Quote approved",
    stageIndex: 3,
    dealValue: "₹1,200",
  },
] as const;

export const BILLING_COMMITMENT_BY_SLUG: Record<CompareSlug, string> = {
  wati: "Quarterly commitment",
  interakt: "Quarterly for WhatsApp Starter",
  aisensy: "Monthly billing · extra add-ons",
  gallabox: "Quarterly or annual only",
  "respond-io": "Monthly or annual (USD)",
  kommo: "6-month minimum upfront (USD)",
};

export const COMPETITOR_NOTES_BY_SLUG: Record<
  CompareSlug,
  { note: string; needsVerification?: boolean }
> = {
  wati: {
    note: "Exact per-message rate card varies by tier — verify live rates on WATI's official page.",
    needsVerification: true,
  },
  interakt: {
    note: "Plan seats & migration terms vary by tier — verify live rates before switching.",
    needsVerification: true,
  },
  aisensy: {
    note: "Checked against published India summaries; confirm current promos directly.",
  },
  gallabox: {
    note: "Prepaid wallet & current promotional rates vary — confirm directly.",
  },
  "respond-io": {
    note: "Active-contact overage pricing depends on volume — verify on Respond.io.",
    needsVerification: true,
  },
  kommo: {
    note: "Multi-month discounts & regional promos vary — confirm on official page.",
  },
};

export const PLAN_HIGHLIGHTS_V2: Record<
  PlanId,
  { tagline: string; bullets: readonly string[] }
> = {
  starter: {
    tagline: "Small 2-person teams getting started cleanly.",
    bullets: [
      "1 WhatsApp number (0% markup)",
      "Up to 2 team members",
      "0–100 number safety check",
      "Free follow-up groups",
    ],
  },
  growth: {
    tagline: "Clinics, brokers & coaching teams.",
    bullets: [
      "1 WhatsApp number (0% markup)",
      "Up to 5 team members",
      "In-chat booking, waitlist & 8 AM report",
      "Ad-to-sale tracking + 24h/1h alerts",
    ],
  },
  business: {
    tagline: "Growing teams running up to 3 numbers.",
    bullets: [
      "Up to 3 WhatsApp numbers",
      "Up to 15 team members",
      "Everything in Growth included",
      "Unlimited sales boards & priority help",
    ],
  },
  agency: {
    tagline: "Agencies handling up to 10 client numbers.",
    bullets: [
      "Up to 10 WhatsApp numbers",
      "Up to 25 team members",
      "Shareable client savings links",
      "20% recurring referral commission",
    ],
  },
};
