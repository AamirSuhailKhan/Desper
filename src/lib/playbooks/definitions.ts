export type PlaybookSlug =
  | "real-estate-closer"
  | "coaching-admissions"
  | "interior-b2b-closer"
  | "clinic-appointments"
  | "agency-client-leads"
  | "travel-tourism"
  | "restaurants-food"
  | "spas-salons"
  | "health-wellness"
  | "beauty-cosmetics"
  | "automotive-dealers"
  | "home-decor";

export interface PlaybookDefinition {
  slug: PlaybookSlug;
  name: string;
  vertical: string;
  summary: string;
  pipelineName: string;
  stages: readonly { name: string; color: string }[];
  tags: readonly { name: string; color: string }[];
  quickReplies: readonly { title: string; contentText: string }[];
  draftFlow: {
    name: string;
    description: string;
    triggerType: "keyword";
    keywords: readonly string[];
    entryNodeKey: string;
    nodes: readonly {
      node_key: string;
      node_type: string;
      config: Record<string, unknown>;
    }[];
  };
  sampleLeads: readonly {
    name: string;
    phone: string;
    company: string;
    dealTitle: string;
    dealValueInr: number;
  }[];
}

export const PLAYBOOK_DEFINITIONS: readonly PlaybookDefinition[] = [
  {
    slug: "real-estate-closer",
    name: "Real Estate Closer",
    vertical: "Real Estate Agency",
    summary:
      "Qualify BHK & budget in one bubble, book site visits, and track deals through booking without paying extra per-bubble Meta fees.",
    pipelineName: "Real Estate Sales",
    stages: [
      { name: "New Enquiry", color: "#38BDF8" },
      { name: "Qualified", color: "#0EA5E9" },
      { name: "Site Visit Scheduled", color: "#F59E0B" },
      { name: "Visited", color: "#EAB308" },
      { name: "Negotiation", color: "#8B5CF6" },
      { name: "Booked / Lost", color: "#10B981" },
    ],
    tags: [
      { name: "Hot", color: "#EF4444" },
      { name: "Warm", color: "#F59E0B" },
      { name: "2BHK", color: "#3B82F6" },
      { name: "3BHK", color: "#6366F1" },
      { name: "Investor", color: "#10B981" },
      { name: "CTWA-Ad", color: "#0EA5E9" },
    ],
    quickReplies: [
      {
        title: "Single-Bubble Brochure + Visit Ask",
        contentText:
          "Thanks for reaching out! Configurations start from 2BHK & 3BHK with flexible payment plans. Reply with your preferred config + budget and when you'd like to schedule a site visit this week.",
      },
      {
        title: "Site Visit Confirmation",
        contentText:
          "Your site visit is confirmed! Our advisor will share the location pin 2 hours before your slot. Reply RESCHEDULE if you need another time.",
      },
      {
        title: "Post-Visit Follow-up",
        contentText:
          "Great hosting you at the site today! Let us know if you'd like the floor plan PDF, cost sheet breakdown, or a second family visit this weekend.",
      },
      {
        title: "Booking Token Checklist",
        contentText:
          "To hold your preferred unit, reply CONFIRM and we'll share the official developer booking form and allotment steps.",
      },
    ],
    draftFlow: {
      name: "BHK & Budget Qualifier (Draft)",
      description: "Interactive BHK/Budget picker that tags leads and routes them to a rep.",
      triggerType: "keyword",
      keywords: ["flat", "2bhk", "3bhk", "price", "brochure"],
      entryNodeKey: "ask_bhk",
      nodes: [
        {
          node_key: "ask_bhk",
          node_type: "send_buttons",
          config: {
            kind: "buttons",
            body: "Welcome! Which configuration are you exploring today?",
            buttons: [
              { id: "bhk_2", title: "2BHK" },
              { id: "bhk_3", title: "3BHK" },
              { id: "bhk_inv", title: "Investor" },
            ],
          },
        },
      ],
    },
    sampleLeads: [
      { name: "Aarav Mehta (Sample)", phone: "+919820000101", company: "Whitefield Enquiry", dealTitle: "3BHK Skyrise Tower B", dealValueInr: 12_500_000 },
      { name: "Priya Nair (Sample)", phone: "+919820000102", company: "CTWA Ad Lead", dealTitle: "2BHK Garden Wing", dealValueInr: 7_800_000 },
      { name: "Rohan Kapoor (Sample)", phone: "+919820000103", company: "Investor Group", dealTitle: "2x 2BHK Rental Pool", dealValueInr: 15_200_000 },
      { name: "Sneha Kulkarni (Sample)", phone: "+919820000104", company: "Walk-in Referral", dealTitle: "3BHK Corner Unit", dealValueInr: 13_900_000 },
      { name: "Vikram Joshi (Sample)", phone: "+919820000105", company: "Portal Lead", dealTitle: "2BHK Ready-to-Move", dealValueInr: 8_400_000 },
    ],
  },
  {
    slug: "coaching-admissions",
    name: "Coaching Admissions",
    vertical: "Coaching Institute",
    summary:
      "Convert demo enquiries into paid enrollments with consolidated single-bubble fee/syllabus replies and missed-demo nudges.",
    pipelineName: "Admissions Funnel",
    stages: [
      { name: "New Lead", color: "#38BDF8" },
      { name: "Syllabus Sent", color: "#0EA5E9" },
      { name: "Demo Scheduled", color: "#F59E0B" },
      { name: "Demo Attended", color: "#EAB308" },
      { name: "Fee Follow-up", color: "#8B5CF6" },
      { name: "Enrolled / Lost", color: "#10B981" },
    ],
    tags: [
      { name: "Demo-Booked", color: "#3B82F6" },
      { name: "Scholarship", color: "#10B981" },
      { name: "Working-Pro", color: "#6366F1" },
      { name: "Student", color: "#F59E0B" },
      { name: "CTWA-Ad", color: "#0EA5E9" },
    ],
    quickReplies: [
      {
        title: "Syllabus + Fee Summary",
        contentText:
          "Here is our batch overview: weekend & weekday live cohorts with recorded backups and flexible installment options. Reply DEMO with your preferred batch time to reserve a free class seat.",
      },
      {
        title: "Demo Batch Confirmation",
        contentText:
          "Your demo seat is confirmed! Join link and prep checklist will arrive 30 minutes before class starts. Reply RESCHEDULE to switch batches.",
      },
      {
        title: "Missed Demo Follow-up",
        contentText:
          "Sorry we missed you in today's demo session! Reply REPLAY for the summary notes or tell us which day works better for a quick 10-minute counsellor call.",
      },
      {
        title: "Admission Seat Confirmation",
        contentText:
          "To lock your seat for the upcoming cohort, reply ENROLL and our admissions desk will share the registration link and fee receipt steps.",
      },
    ],
    draftFlow: {
      name: "Course & Demo Batch Picker (Draft)",
      description: "Qualifies student vs working professional and captures preferred demo batch.",
      triggerType: "keyword",
      keywords: ["course", "fees", "syllabus", "demo", "batch"],
      entryNodeKey: "ask_batch",
      nodes: [
        {
          node_key: "ask_batch",
          node_type: "send_buttons",
          config: {
            kind: "buttons",
            body: "Hi! Which demo batch would you like to reserve?",
            buttons: [
              { id: "batch_wkday", title: "Weekday Eve" },
              { id: "batch_wkend", title: "Weekend AM" },
              { id: "batch_call", title: "Counsellor Call" },
            ],
          },
        },
      ],
    },
    sampleLeads: [
      { name: "Ananya Verma (Sample)", phone: "+919820000201", company: "B.Tech Final Yr", dealTitle: "Full-Stack Cohort Q1", dealValueInr: 45_000 },
      { name: "Karan Gill (Sample)", phone: "+919820000202", company: "Working Pro", dealTitle: "Data Analytics Weekend", dealValueInr: 62_000 },
      { name: "Ishita Rao (Sample)", phone: "+919820000203", company: "Scholarship Lead", dealTitle: "NEET Foundation Batch", dealValueInr: 85_000 },
      { name: "Siddharth Das (Sample)", phone: "+919820000204", company: "CTWA Ad Lead", dealTitle: "IELTS Fast-Track", dealValueInr: 18_500 },
      { name: "Meera Iyer (Sample)", phone: "+919820000205", company: "Referral", dealTitle: "CAT Intensive Batch", dealValueInr: 54_000 },
    ],
  },
  {
    slug: "interior-b2b-closer",
    name: "Interior & High-Ticket B2B Closer",
    vertical: "Interior Design / High-Ticket B2B",
    summary:
      "Capture project scope, floor area, and budget tier fast, keeping quotes moving before 48-hour deal stalls.",
    pipelineName: "High-Ticket Proposals",
    stages: [
      { name: "New Inquiry", color: "#38BDF8" },
      { name: "Requirement Captured", color: "#0EA5E9" },
      { name: "Site/Call Scheduled", color: "#F59E0B" },
      { name: "Quote Sent", color: "#EAB308" },
      { name: "Negotiation", color: "#8B5CF6" },
      { name: "Won / Lost", color: "#10B981" },
    ],
    tags: [
      { name: "High-Budget", color: "#10B981" },
      { name: "Turnkey", color: "#6366F1" },
      { name: "Commercial", color: "#3B82F6" },
      { name: "CTWA-Ad", color: "#0EA5E9" },
    ],
    quickReplies: [
      {
        title: "Scope & Budget Intake",
        contentText:
          "Thanks for contacting our studio! Share your city, approximate carpet area (sq. ft.), possession timeline, and rough budget range so we can assign the right lead designer.",
      },
      {
        title: "Discovery Call Confirmation",
        contentText:
          "Your discovery consultation is booked! Feel free to send your floor plan PDF or inspiration photos right here ahead of our call.",
      },
      {
        title: "Quote Follow-up",
        contentText:
          "Checking in on the turnkey estimate we shared. Reply CALL if you'd like to review material options or phase-wise payment milestones.",
      },
      {
        title: "Retainer Kickoff",
        contentText:
          "Excited to kick off! Reply START and we'll send the design retainer schedule and site measurement checklist.",
      },
    ],
    draftFlow: {
      name: "Project Scope Picker (Draft)",
      description: "Qualifies residential turnkey vs commercial interiors in one step.",
      triggerType: "keyword",
      keywords: ["interior", "quote", "renovation", "office", "turnkey"],
      entryNodeKey: "ask_scope",
      nodes: [
        {
          node_key: "ask_scope",
          node_type: "send_buttons",
          config: {
            kind: "buttons",
            body: "Welcome! What kind of project are you planning?",
            buttons: [
              { id: "scope_home", title: "Home Turnkey" },
              { id: "scope_office", title: "Commercial Office" },
              { id: "scope_consult", title: "Design Consult" },
            ],
          },
        },
      ],
    },
    sampleLeads: [
      { name: "Devansh Malhotra (Sample)", phone: "+919820000301", company: "Indiranagar Villa", dealTitle: "Full Home Turnkey 2,400 sqft", dealValueInr: 2_800_000 },
      { name: "Neha Bansal (Sample)", phone: "+919820000302", company: "Vertex FinOps", dealTitle: "Office Fit-out 40 seats", dealValueInr: 4_500_000 },
      { name: "Arjun Shetty (Sample)", phone: "+919820000303", company: "CTWA Ad Lead", dealTitle: "3BHK Modular + Living", dealValueInr: 1_150_000 },
      { name: "Pooja Chawla (Sample)", phone: "+919820000304", company: "Architect Ref", dealTitle: "Boutique Cafe Fit-out", dealValueInr: 1_900_000 },
      { name: "Ritesh Agarwal (Sample)", phone: "+919820000305", company: "Repeat Client", dealTitle: "Penthouse Refresh", dealValueInr: 3_200_000 },
    ],
  },
  {
    slug: "clinic-appointments",
    name: "Hospital & Clinic Desk",
    vertical: "Hospital / Clinic",
    summary:
      "Handle patient appointment requests, share your self-service booking link, confirm OPD slots, and send reminders safely on WhatsApp.",
    pipelineName: "Patient Appointments",
    stages: [
      { name: "New Request", color: "#38BDF8" },
      { name: "Slot Offered", color: "#0EA5E9" },
      { name: "Appointment Confirmed", color: "#10B981" },
      { name: "Visited", color: "#22C55E" },
      { name: "Follow-up Due", color: "#F59E0B" },
      { name: "Closed / Cancelled", color: "#94A3B8" },
    ],
    tags: [
      { name: "OPD", color: "#0EA5E9" },
      { name: "Returning-Patient", color: "#10B981" },
      { name: "Follow-Up", color: "#F59E0B" },
      { name: "Non-Emergency-Warned", color: "#EF4444" },
    ],
    quickReplies: [
      {
        title: "OPD Booking Link + Disclaimer",
        contentText:
          "Thanks for contacting our front desk! You can pick your preferred doctor and live time slot directly on our booking link. Note: For medical emergencies, please call emergency services immediately.",
      },
      {
        title: "Appointment Confirmed",
        contentText:
          "Your consultation slot is confirmed. Please arrive 10 minutes early with any previous prescriptions. Reply RESCHEDULE if you need another time.",
      },
      {
        title: "Reschedule Helper",
        contentText:
          "Happy to move your appointment. Share your preferred day (morning or evening) and doctor name so reception can confirm a new open slot.",
      },
      {
        title: "Post-Visit Recall Reminder",
        contentText:
          "Hope you are feeling better! Reply BOOK if you'd like to reserve your follow-up consultation slot.",
      },
    ],
    draftFlow: {
      name: "Patient Appointment Intake (Draft)",
      description: "Greets patients with emergency notice and routes OPD vs follow-up requests.",
      triggerType: "keyword",
      keywords: ["appointment", "doctor", "opd", "book", "slot"],
      entryNodeKey: "ask_visit_type",
      nodes: [
        {
          node_key: "ask_visit_type",
          node_type: "send_buttons",
          config: {
            kind: "buttons",
            body: "Welcome! For emergencies call emergency services immediately. How can reception help?",
            buttons: [
              { id: "apt_new", title: "Book OPD Visit" },
              { id: "apt_resched", title: "Reschedule" },
              { id: "apt_hours", title: "Clinic Timings" },
            ],
          },
        },
      ],
    },
    sampleLeads: [
      { name: "Suresh Iyer (Sample)", phone: "+919820000401", company: "Dental OPD", dealTitle: "Dental Checkup", dealValueInr: 800 },
      { name: "Kavita Sharma (Sample)", phone: "+919820000402", company: "Cardiology", dealTitle: "Heart Consultation", dealValueInr: 1_500 },
      { name: "Mohit Verma (Sample)", phone: "+919820000403", company: "Orthopedics", dealTitle: "Knee Follow-up", dealValueInr: 1_000 },
      { name: "Farah Khan (Sample)", phone: "+919820000404", company: "Pediatrics", dealTitle: "Routine Checkup", dealValueInr: 900 },
      { name: "Deepak Rao (Sample)", phone: "+919820000405", company: "General OPD", dealTitle: "Morning Consultation", dealValueInr: 600 },
    ],
  },
  {
    slug: "agency-client-leads",
    name: "Agency Retainer & CTWA Desk",
    vertical: "Digital Marketing Agency",
    summary:
      "Qualify ad-retainer prospects fast, capture monthly ad spend & goals in one bubble, and manage CTWA campaign follow-ups cleanly.",
    pipelineName: "Agency Client Pipeline",
    stages: [
      { name: "Ad Lead / Inbound", color: "#38BDF8" },
      { name: "Qualified Spend", color: "#0EA5E9" },
      { name: "Audit Call Booked", color: "#F59E0B" },
      { name: "Proposal Sent", color: "#EAB308" },
      { name: "Retainer Signed", color: "#10B981" },
      { name: "Archived / Lost", color: "#94A3B8" },
    ],
    tags: [
      { name: "CTWA-Ad", color: "#0EA5E9" },
      { name: "Retainer", color: "#10B981" },
      { name: "High-Spend", color: "#8B5CF6" },
      { name: "Audit-Booked", color: "#F59E0B" },
    ],
    quickReplies: [
      {
        title: "Ad Spend & Goal Intake",
        contentText:
          "Thanks for reaching out! Share your business category, rough monthly ad spend, and main goal (leads vs sales) so we can prepare a quick 15-minute audit before our call.",
      },
      {
        title: "Discovery Audit Confirmed",
        contentText:
          "Your campaign audit call is confirmed! Reply with your website or Instagram link so our strategist can review it beforehand.",
      },
      {
        title: "Proposal Follow-up",
        contentText:
          "Checking in on the retainer proposal we shared. Reply CALL if you'd like to adjust deliverables, ad budgets, or launch dates.",
      },
      {
        title: "Client Onboarding Checklist",
        contentText:
          "Welcome aboard! Reply READY and we'll share the Meta Business Manager access checklist and kickoff call slot.",
      },
    ],
    draftFlow: {
      name: "Agency Lead Triage (Draft)",
      description: "Qualifies performance ads vs WhatsApp CRM setup enquiries.",
      triggerType: "keyword",
      keywords: ["ads", "agency", "marketing", "retainer", "audit"],
      entryNodeKey: "ask_service",
      nodes: [
        {
          node_key: "ask_service",
          node_type: "send_buttons",
          config: {
            kind: "buttons",
            body: "Hi! What would you like help growing first?",
            buttons: [
              { id: "ag_ads", title: "Meta / Google Ads" },
              { id: "ag_wa", title: "WhatsApp Setup" },
              { id: "ag_audit", title: "Free 15m Audit" },
            ],
          },
        },
      ],
    },
    sampleLeads: [
      { name: "Nikhil Arora (Sample)", phone: "+919820000501", company: "Dental Chain", dealTitle: "3-Clinic CTWA Retainer", dealValueInr: 75_000 },
      { name: "Ritika Sen (Sample)", phone: "+919820000502", company: "EdTech Startup", dealTitle: "Admission Season Ads", dealValueInr: 95_000 },
      { name: "Gaurav Bansal (Sample)", phone: "+919820000503", company: "Luxury Builder", dealTitle: "Launch Campaign + CRM", dealValueInr: 120_000 },
      { name: "Tanvi Deshpande (Sample)", phone: "+919820000504", company: "Skin Clinic", dealTitle: "Monthly Lead Gen", dealValueInr: 55_000 },
      { name: "Kunal Shah (Sample)", phone: "+919820000505", company: "B2B SaaS", dealTitle: "Performance Audit", dealValueInr: 60_000 },
    ],
  },
  {
    slug: "travel-tourism",
    name: "Travel & Tour Packages",
    vertical: "Travel and Tourism",
    summary:
      "Qualify destination, dates, and headcount in one reply, send custom itineraries, and track bookings through departure.",
    pipelineName: "Travel Bookings",
    stages: [
      { name: "Trip Enquiry", color: "#38BDF8" },
      { name: "Itinerary Sent", color: "#0EA5E9" },
      { name: "Custom Quote", color: "#F59E0B" },
      { name: "Advance Paid", color: "#8B5CF6" },
      { name: "Ticketed / Confirmed", color: "#10B981" },
      { name: "Post-Trip / Lost", color: "#94A3B8" },
    ],
    tags: [
      { name: "Domestic", color: "#0EA5E9" },
      { name: "International", color: "#6366F1" },
      { name: "Family", color: "#10B981" },
      { name: "Group-Tour", color: "#F59E0B" },
      { name: "CTWA-Ad", color: "#3B82F6" },
    ],
    quickReplies: [
      {
        title: "Trip Details Intake",
        contentText:
          "Thanks for planning your trip with us! Reply with destination, travel dates, number of adults/kids, departure city, and rough budget so our advisor can send a custom itinerary.",
      },
      {
        title: "Itinerary Shared Follow-up",
        contentText:
          "We have shared your draft itinerary above. Reply CHANGE to adjust hotel category or sightseeing days, or CALL for a quick 5-minute planning chat.",
      },
      {
        title: "Booking Advance Checklist",
        contentText:
          "To lock your hotel & flight rates, reply CONFIRM and our desk will share the booking summary and required traveller ID details.",
      },
      {
        title: "Pre-Departure Reminder",
        contentText:
          "Your trip is around the corner! Keep your government ID / passport copies handy and reply HELP anytime for transfer timings.",
      },
    ],
    draftFlow: {
      name: "Trip Planner Intake (Draft)",
      description: "Captures domestic, international, or group tour intent cleanly.",
      triggerType: "keyword",
      keywords: ["trip", "package", "tour", "holiday", "flight", "hotel"],
      entryNodeKey: "ask_trip_type",
      nodes: [
        {
          node_key: "ask_trip_type",
          node_type: "send_buttons",
          config: {
            kind: "buttons",
            body: "Welcome! What kind of trip are you planning?",
            buttons: [
              { id: "tr_dom", title: "Domestic Holiday" },
              { id: "tr_intl", title: "International" },
              { id: "tr_group", title: "Group / Corporate" },
            ],
          },
        },
      ],
    },
    sampleLeads: [
      { name: "Harsh Malhotra (Sample)", phone: "+919820000601", company: "Family Trip", dealTitle: "Goa 4N/5D Villa", dealValueInr: 68_000 },
      { name: "Sonia Bhatia (Sample)", phone: "+919820000602", company: "Honeymoon", dealTitle: "Bali 5N Package", dealValueInr: 145_000 },
      { name: "Vivek Jain (Sample)", phone: "+919820000603", company: "Corp Offsite", dealTitle: "Jim Corbett 30 Pax", dealValueInr: 420_000 },
      { name: "Renu Nair (Sample)", phone: "+919820000604", company: "CTWA Ad Lead", dealTitle: "Kerala Backwaters", dealValueInr: 54_000 },
      { name: "Aditya Rao (Sample)", phone: "+919820000605", company: "Referral", dealTitle: "Dubai 4N Tour", dealValueInr: 118_000 },
    ],
  },
  {
    slug: "restaurants-food",
    name: "Restaurants, Cloud Kitchens & Catering",
    vertical: "Restaurants & Food Business",
    summary:
      "Handle table reservations, takeaway/bulk catering quotes, menu links, and repeat diner reminders from one shared inbox.",
    pipelineName: "Reservations & Catering",
    stages: [
      { name: "New Enquiry", color: "#38BDF8" },
      { name: "Menu / Quote Sent", color: "#0EA5E9" },
      { name: "Table / Order Booked", color: "#F59E0B" },
      { name: "Served / Delivered", color: "#10B981" },
      { name: "Feedback Due", color: "#8B5CF6" },
      { name: "Cancelled / Closed", color: "#94A3B8" },
    ],
    tags: [
      { name: "Dine-In", color: "#0EA5E9" },
      { name: "Takeaway", color: "#F59E0B" },
      { name: "Catering", color: "#8B5CF6" },
      { name: "VIP-Regular", color: "#10B981" },
    ],
    quickReplies: [
      {
        title: "Menu + Table Booking Ask",
        contentText:
          "Welcome! Share whether you'd like to reserve a table (date, time & guest count), place a takeaway order, or request our catering menu.",
      },
      {
        title: "Table Reservation Confirmed",
        contentText:
          "Your table reservation is confirmed! We will hold your table for 15 minutes past the slot time. Reply CHANGE if your guest count updates.",
      },
      {
        title: "Catering Menu & Quote Intake",
        contentText:
          "We'd love to cater your event! Reply with event date, guest count, veg/non-veg preference, and area so our chef can send a custom quote.",
      },
      {
        title: "Thank You & Feedback",
        contentText:
          "Thanks for dining with us today! Reply 1–5 to let us know how we did or message anytime to book your next table.",
      },
    ],
    draftFlow: {
      name: "Dine-In & Catering Router (Draft)",
      description: "Separates table bookings, takeaway requests, and bulk catering quotes.",
      triggerType: "keyword",
      keywords: ["menu", "table", "reserve", "book", "catering", "order"],
      entryNodeKey: "ask_food_need",
      nodes: [
        {
          node_key: "ask_food_need",
          node_type: "send_buttons",
          config: {
            kind: "buttons",
            body: "Hi! How can our restaurant team help you today?",
            buttons: [
              { id: "fd_table", title: "Book a Table" },
              { id: "fd_menu", title: "See Menu" },
              { id: "fd_cater", title: "Catering Quote" },
            ],
          },
        },
      ],
    },
    sampleLeads: [
      { name: "Manish Kapoor (Sample)", phone: "+919820000701", company: "Birthday Dinner", dealTitle: "Table for 10 Guests", dealValueInr: 14_000 },
      { name: "Shruti Menon (Sample)", phone: "+919820000702", company: "Office Lunch", dealTitle: "Catering 60 Plates", dealValueInr: 36_000 },
      { name: "Karan Bedi (Sample)", phone: "+919820000703", company: "Weekend Dine-In", dealTitle: "Table for 4 Guests", dealValueInr: 4_800 },
      { name: "Preeti Verma (Sample)", phone: "+919820000704", company: "House Party", dealTitle: "Party Platter Order", dealValueInr: 18_500 },
      { name: "Raghav Kulkarni (Sample)", phone: "+919820000705", company: "Anniversary", dealTitle: "Rooftop Table (2)", dealValueInr: 5_200 },
    ],
  },
  {
    slug: "spas-salons",
    name: "Spas, Salons & Bridal Studios",
    vertical: "Spas and Salons",
    summary:
      "Share your live slot-booking link (/appointments), prevent double-booked stylists, and send reminders & membership renewals cleanly.",
    pipelineName: "Salon Bookings",
    stages: [
      { name: "Booking Request", color: "#38BDF8" },
      { name: "Slot Offered", color: "#0EA5E9" },
      { name: "Confirmed", color: "#10B981" },
      { name: "Visited", color: "#22C55E" },
      { name: "Rebook Recall", color: "#F59E0B" },
      { name: "Cancelled / No-Show", color: "#94A3B8" },
    ],
    tags: [
      { name: "Hair", color: "#0EA5E9" },
      { name: "Skin-Facial", color: "#8B5CF6" },
      { name: "Spa", color: "#10B981" },
      { name: "Bridal", color: "#EC4899" },
    ],
    quickReplies: [
      {
        title: "Service Menu + Slot Link",
        contentText:
          "Thanks for messaging our salon! Share your preferred service (hair, skin, spa, or bridal) and day, or pick a live time slot directly from our booking link.",
      },
      {
        title: "Stylist Appointment Confirmed",
        contentText:
          "Your appointment is confirmed! Please arrive 10 minutes early so we can start right on time. Reply RESCHEDULE if you need another slot.",
      },
      {
        title: "Bridal Consultation Intake",
        contentText:
          "Congratulations! Share your wedding date, venue city, and makeup/skin trial preference so our senior artist can share availability and package details.",
      },
      {
        title: "4-Week Refresh Reminder",
        contentText:
          "Time for your next refresh! Reply BOOK to view open weekday & weekend slots with your preferred stylist.",
      },
    ],
    draftFlow: {
      name: "Salon Slot Picker (Draft)",
      description: "Qualifies hair/skin, spa sessions, or bridal consultations.",
      triggerType: "keyword",
      keywords: ["salon", "spa", "haircut", "facial", "bridal", "appointment"],
      entryNodeKey: "ask_salon",
      nodes: [
        {
          node_key: "ask_salon",
          node_type: "send_buttons",
          config: {
            kind: "buttons",
            body: "Welcome! Which service would you like to book?",
            buttons: [
              { id: "sl_hair", title: "Hair & Skin" },
              { id: "sl_spa", title: "Spa Therapy" },
              { id: "sl_bridal", title: "Bridal Consult" },
            ],
          },
        },
      ],
    },
    sampleLeads: [
      { name: "Nisha Sharma (Sample)", phone: "+919820000801", company: "Bridal Inquiry", dealTitle: "Bridal Makeup Package", dealValueInr: 45_000 },
      { name: "Tarun Gill (Sample)", phone: "+919820000802", company: "Weekend Slot", dealTitle: "Deep Tissue Spa 60m", dealValueInr: 3_200 },
      { name: "Divya Nair (Sample)", phone: "+919820000803", company: "Returning", dealTitle: "Hair Color + Treatment", dealValueInr: 6_500 },
      { name: "Pallavi Joshi (Sample)", phone: "+919820000804", company: "CTWA Ad Lead", dealTitle: "Hydra Facial Session", dealValueInr: 4_500 },
      { name: "Aarti Rao (Sample)", phone: "+919820000805", company: "Membership", dealTitle: "Annual Glow Pass", dealValueInr: 18_000 },
    ],
  },
  {
    slug: "health-wellness",
    name: "Health, Fitness & Wellness Brands",
    vertical: "Health & Wellness Brands",
    summary:
      "Guide nutrition, fitness, and wellness buyers from first question to consultation, trial pack follow-up, and refill reminders.",
    pipelineName: "Wellness Consults",
    stages: [
      { name: "New Question", color: "#38BDF8" },
      { name: "Goal Captured", color: "#0EA5E9" },
      { name: "Plan Recommended", color: "#F59E0B" },
      { name: "Trial / Enrolled", color: "#10B981" },
      { name: "Renewal Due", color: "#8B5CF6" },
      { name: "Closed / Paused", color: "#94A3B8" },
    ],
    tags: [
      { name: "Consultation", color: "#0EA5E9" },
      { name: "Subscription", color: "#10B981" },
      { name: "Nutrition", color: "#F59E0B" },
      { name: "CTWA-Ad", color: "#3B82F6" },
    ],
    quickReplies: [
      {
        title: "Wellness Goal Intake",
        contentText:
          "Thanks for reaching out! Tell us your main goal (energy, weight care, sleep, or fitness) so our coach can suggest the right routine. Note: General wellness guidance only, not emergency medical advice.",
      },
      {
        title: "Consult Slot Confirmed",
        contentText:
          "Your wellness consultation is confirmed! Keep any recent goals or preferences handy so we can personalize your plan.",
      },
      {
        title: "7-Day Check-In",
        contentText:
          "Checking in on your first week! Reply GOOD if everything feels smooth or HELP if you want to adjust timing or routine.",
      },
      {
        title: "Monthly Refill Reminder",
        contentText:
          "Your monthly plan is due for renewal in a few days. Reply RENEW to reserve your next cycle with zero break in routine.",
      },
    ],
    draftFlow: {
      name: "Wellness Goal Picker (Draft)",
      description: "Routes consultation vs product plan vs refill requests.",
      triggerType: "keyword",
      keywords: ["wellness", "fitness", "diet", "plan", "coach", "refill"],
      entryNodeKey: "ask_well",
      nodes: [
        {
          node_key: "ask_well",
          node_type: "send_buttons",
          config: {
            kind: "buttons",
            body: "Hi! How can our wellness team support you today?",
            buttons: [
              { id: "wl_consult", title: "Book Consult" },
              { id: "wl_plan", title: "Find a Plan" },
              { id: "wl_refill", title: "Monthly Refill" },
            ],
          },
        },
      ],
    },
    sampleLeads: [
      { name: "Kirti Mehta (Sample)", phone: "+919820000901", company: "Nutrition Plan", dealTitle: "12-Week Coaching", dealValueInr: 15_000 },
      { name: "Varun Saxena (Sample)", phone: "+919820000902", company: "Fitness Studio", dealTitle: "Quarterly Membership", dealValueInr: 9_600 },
      { name: "Neelam Kaur (Sample)", phone: "+919820000903", company: "Refill Lead", dealTitle: "Monthly Supplement Pack", dealValueInr: 2_800 },
      { name: "Sagar Desai (Sample)", phone: "+919820000904", company: "CTWA Ad Lead", dealTitle: "Sleep & Stress Routine", dealValueInr: 4_200 },
      { name: "Bhavna Roy (Sample)", phone: "+919820000905", company: "Referral", dealTitle: "Personal Training 1:1", dealValueInr: 24_000 },
    ],
  },
  {
    slug: "beauty-cosmetics",
    name: "Beauty, Skincare & Cosmetics Desk",
    vertical: "Beauty & Cosmetics Brands",
    summary:
      "Answer shade-matching & skincare questions fast, confirm COD orders cleanly, and trigger reorder reminders without markup.",
    pipelineName: "Beauty Orders & Consults",
    stages: [
      { name: "Product Question", color: "#38BDF8" },
      { name: "Shade / Routine Sent", color: "#0EA5E9" },
      { name: "Order / COD Confirm", color: "#F59E0B" },
      { name: "Dispatched", color: "#10B981" },
      { name: "Reorder Recall", color: "#8B5CF6" },
      { name: "Closed / Returned", color: "#94A3B8" },
    ],
    tags: [
      { name: "Skincare", color: "#8B5CF6" },
      { name: "Shade-Match", color: "#EC4899" },
      { name: "COD-Verify", color: "#F59E0B" },
      { name: "VIP-Repeat", color: "#10B981" },
    ],
    quickReplies: [
      {
        title: "Shade & Skin-Type Intake",
        contentText:
          "Happy to help you pick the right match! Reply with your skin type (oily/dry/combo), top concern, or natural-light photo description so our beauty advisor can suggest exact shades.",
      },
      {
        title: "COD Order Confirmation",
        contentText:
          "Quick check before we dispatch your Cash-on-Delivery order! Reply YES to confirm delivery or CANCEL if you changed your mind.",
      },
      {
        title: "How-To Routine Tip",
        contentText:
          "Start slow—apply on clean skin twice a week and patch-test first. Reply QUESTION anytime if you need help pairing it with your current routine.",
      },
      {
        title: "Restock / Reorder Reminder",
        contentText:
          "Running low on your favourite essentials? Reply REORDER to get restock availability and shade options right here.",
      },
    ],
    draftFlow: {
      name: "Beauty Advisor Intake (Draft)",
      description: "Separates shade matching, skincare routines, and order tracking.",
      triggerType: "keyword",
      keywords: ["shade", "skincare", "serum", "lipstick", "order", "cod"],
      entryNodeKey: "ask_beauty",
      nodes: [
        {
          node_key: "ask_beauty",
          node_type: "send_buttons",
          config: {
            kind: "buttons",
            body: "Hi! What can our beauty desk help you find today?",
            buttons: [
              { id: "bt_shade", title: "Shade Match" },
              { id: "bt_skin", title: "Skin Routine" },
              { id: "bt_order", title: "Order Help" },
            ],
          },
        },
      ],
    },
    sampleLeads: [
      { name: "Mansi Gupta (Sample)", phone: "+919820001001", company: "Shade Match", dealTitle: "Foundation + Tint Kit", dealValueInr: 3_400 },
      { name: "Rhea Kapoor (Sample)", phone: "+919820001002", company: "COD Order", dealTitle: "Vitamin C Routine Set", dealValueInr: 2_950 },
      { name: "Isha Malhotra (Sample)", phone: "+919820001003", company: "VIP Repeat", dealTitle: "Quarterly Restock", dealValueInr: 6_200 },
      { name: "Payal Singh (Sample)", phone: "+919820001004", company: "CTWA Ad Lead", dealTitle: "Bridal Lip Trio", dealValueInr: 1_990 },
      { name: "Simran Gill (Sample)", phone: "+919820001005", company: "Skincare", dealTitle: "Acne Care Starter", dealValueInr: 2_450 },
    ],
  },
  {
    slug: "automotive-dealers",
    name: "Car & Bike Dealership Sales",
    vertical: "Automotive Industry",
    summary:
      "Capture model enquiries, book showroom or doorstep test drives (/appointments), track exchange quotes, and send service reminders.",
    pipelineName: "Showroom & Test Drives",
    stages: [
      { name: "Model Enquiry", color: "#38BDF8" },
      { name: "Brochure / Quote Sent", color: "#0EA5E9" },
      { name: "Test Drive Booked", color: "#F59E0B" },
      { name: "Exchange / Finance", color: "#8B5CF6" },
      { name: "Booking Done", color: "#10B981" },
      { name: "Delivered / Lost", color: "#94A3B8" },
    ],
    tags: [
      { name: "Test-Drive", color: "#0EA5E9" },
      { name: "New-Vehicle", color: "#10B981" },
      { name: "Exchange", color: "#F59E0B" },
      { name: "Service-Due", color: "#8B5CF6" },
    ],
    quickReplies: [
      {
        title: "Model & Test-Drive Ask",
        contentText:
          "Thanks for reaching out to our showroom! Share your preferred model/variant, fuel type, and whether you'd like a showroom or doorstep test drive this week.",
      },
      {
        title: "Test Drive Confirmed",
        contentText:
          "Your test-drive slot is confirmed! Please keep a valid driving license handy. Reply RESCHEDULE if you'd like to switch times.",
      },
      {
        title: "Exchange Valuation Intake",
        contentText:
          "Want to check exchange value? Reply with your current car/bike make, model year, odometer reading, and city for an initial estimate.",
      },
      {
        title: "Periodic Service Reminder",
        contentText:
          "Your periodic vehicle service is due soon! Reply SERVICE with your preferred day to lock a workshop drop-off slot.",
      },
    ],
    draftFlow: {
      name: "Showroom Lead Triage (Draft)",
      description: "Qualifies test drives, on-road quotes, and workshop service slots.",
      triggerType: "keyword",
      keywords: ["price", "test drive", "emi", "exchange", "service", "model"],
      entryNodeKey: "ask_auto",
      nodes: [
        {
          node_key: "ask_auto",
          node_type: "send_buttons",
          config: {
            kind: "buttons",
            body: "Welcome to our dealership! How can we assist you?",
            buttons: [
              { id: "au_td", title: "Book Test Drive" },
              { id: "au_quote", title: "On-Road Quote" },
              { id: "au_svc", title: "Service Booking" },
            ],
          },
        },
      ],
    },
    sampleLeads: [
      { name: "Rajesh Khanna (Sample)", phone: "+919820001101", company: "Test Drive", dealTitle: "SUV Top Variant AT", dealValueInr: 1_850_000 },
      { name: "Ankit Tiwari (Sample)", phone: "+919820001102", company: "Exchange", dealTitle: "Hatchback Upgrade", dealValueInr: 920_000 },
      { name: "Sandeep Yadav (Sample)", phone: "+919820001103", company: "CTWA Ad Lead", dealTitle: "EV City Scooter", dealValueInr: 145_000 },
      { name: "Mohan Lal (Sample)", phone: "+919820001104", company: "Service Due", dealTitle: "Annual Paid Service", dealValueInr: 12_500 },
      { name: "Priyanka Roy (Sample)", phone: "+919820001105", company: "Finance Quote", dealTitle: "Compact SUV Loan", dealValueInr: 1_240_000 },
    ],
  },
  {
    slug: "home-decor",
    name: "Home Decor & Furnishing Studio",
    vertical: "Home Decor & Furnishing",
    summary:
      "Turn showroom and ad enquiries for furniture, curtains, lighting, and decor into scheduled measurements and closed orders.",
    pipelineName: "Furnishing Orders",
    stages: [
      { name: "Product Enquiry", color: "#38BDF8" },
      { name: "Catalog / Options Sent", color: "#0EA5E9" },
      { name: "Visit / Measure Booked", color: "#F59E0B" },
      { name: "Custom Quote Sent", color: "#8B5CF6" },
      { name: "Order Confirmed", color: "#10B981" },
      { name: "Delivered / Closed", color: "#94A3B8" },
    ],
    tags: [
      { name: "Living-Room", color: "#0EA5E9" },
      { name: "Curtains", color: "#8B5CF6" },
      { name: "Lighting", color: "#F59E0B" },
      { name: "Bulk-Order", color: "#10B981" },
    ],
    quickReplies: [
      {
        title: "Room Size & Style Intake",
        contentText:
          "Thanks for exploring our collection! Share your room type, rough dimensions, preferred colours/material, and city so our stylist can shortlist matching pieces.",
      },
      {
        title: "Showroom / Measurement Visit",
        contentText:
          "Your showroom visit / home measurement slot is confirmed! Feel free to share reference photos here ahead of your appointment.",
      },
      {
        title: "Custom Estimate Follow-up",
        contentText:
          "Checking in on the furnishing quote we shared. Reply SWATCH to review fabric/wood finishes or CALL to refine delivery timelines.",
      },
      {
        title: "Delivery Ready Update",
        contentText:
          "Good news—your custom pieces are ready for dispatch! Reply with your preferred delivery window so our team can schedule installation.",
      },
    ],
    draftFlow: {
      name: "Decor & Furnishing Intake (Draft)",
      description: "Qualifies furniture, curtains/soft furnishings, or lighting enquiries.",
      triggerType: "keyword",
      keywords: ["sofa", "decor", "curtain", "lamp", "furniture", "catalog"],
      entryNodeKey: "ask_decor",
      nodes: [
        {
          node_key: "ask_decor",
          node_type: "send_buttons",
          config: {
            kind: "buttons",
            body: "Hi! What space are you styling today?",
            buttons: [
              { id: "hd_furn", title: "Furniture" },
              { id: "hd_curt", title: "Curtains & Rugs" },
              { id: "hd_visit", title: "Showroom Visit" },
            ],
          },
        },
      ],
    },
    sampleLeads: [
      { name: "Shilpa Agarwal (Sample)", phone: "+919820001201", company: "New Flat", dealTitle: "L-Shape Sofa + Rug", dealValueInr: 165_000 },
      { name: "Nitin Grover (Sample)", phone: "+919820001202", company: "Curtain Measure", dealTitle: "3BHK Sheer & Blackout", dealValueInr: 95_000 },
      { name: "Meghna Das (Sample)", phone: "+919820001203", company: "Lighting", dealTitle: "Dining Chandelier Set", dealValueInr: 42_000 },
      { name: "Sameer Jain (Sample)", phone: "+919820001204", company: "Bulk Hotel", dealTitle: "Lobby Accent Pieces", dealValueInr: 310_000 },
      { name: "Anuradha Rao (Sample)", phone: "+919820001205", company: "CTWA Ad Lead", dealTitle: "Bedroom Wardrobe Decor", dealValueInr: 120_000 },
    ],
  },
] as const;

export function getPlaybookBySlug(slug: string): PlaybookDefinition | undefined {
  return PLAYBOOK_DEFINITIONS.find((p) => p.slug === slug);
}
