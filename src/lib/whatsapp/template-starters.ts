import type { MessageTemplate, TemplateButton } from '@/types';

/**
 * Original, single-bubble Utility starter templates crafted for Desper's
 * core verticals. Every starter avoids promotional phrasing so Meta keeps
 * it in the lower-cost Utility category (₹0.115 vs ₹0.8631 Marketing).
 * Selecting a starter only fills the draft form — it never auto-submits.
 */
export interface TemplateStarter {
  id: string;
  vertical: string;
  label: string;
  summary: string;
  name: string;
  category: MessageTemplate['category'];
  language: string;
  header_text?: string;
  body_text: string;
  body_samples: string[];
  footer_text: string;
  buttons: TemplateButton[];
}

export const TEMPLATE_STARTERS: readonly TemplateStarter[] = [
  {
    id: 'appointment-reminder',
    vertical: 'Clinics & Salons',
    label: 'Appointment reminder',
    summary: 'Confirm or reschedule an upcoming visit in one bubble.',
    name: 'appointment_slot_reminder',
    category: 'Utility',
    language: 'en_US',
    header_text: 'Appointment reminder',
    body_text:
      'Hi {{1}}, your appointment with {{2}} is confirmed for {{3}}. Please reply below if you need to adjust the time.',
    body_samples: ['Priya', 'Dr. Mehta', 'Tomorrow at 11:00 AM'],
    footer_text: 'Reply STOP to opt out',
    buttons: [
      { type: 'QUICK_REPLY', text: 'Confirm slot' },
      { type: 'QUICK_REPLY', text: 'Reschedule' },
    ],
  },
  {
    id: 'site-visit-confirm',
    vertical: 'Real Estate',
    label: 'Site visit confirmation',
    summary: 'Share time and location pin before a scheduled walkthrough.',
    name: 'site_visit_confirmation',
    category: 'Utility',
    language: 'en_US',
    header_text: 'Site visit details',
    body_text:
      'Hi {{1}}, your visit for {{2}} is scheduled for {{3}}. Location: {{4}}. Reply below if you are running late.',
    body_samples: ['Rohan', 'Skyline Residences', 'Saturday, 10:30 AM', 'Gate 2, Sector 45'],
    footer_text: 'Reply STOP to opt out',
    buttons: [
      { type: 'QUICK_REPLY', text: 'On my way' },
      { type: 'QUICK_REPLY', text: 'Change time' },
    ],
  },
  {
    id: 'demo-class-slot',
    vertical: 'Coaching Institutes',
    label: 'Demo session reminder',
    summary: 'Boost attendance for booked admission demos and counselling.',
    name: 'demo_session_reminder',
    category: 'Utility',
    language: 'en_US',
    header_text: 'Upcoming demo session',
    body_text:
      'Hi {{1}}, your {{2}} demo session starts on {{3}}. Please reply below to confirm your seat or request another slot.',
    body_samples: ['Ananya', 'JEE Foundation', 'Friday at 5:00 PM'],
    footer_text: 'Reply STOP to opt out',
    buttons: [
      { type: 'QUICK_REPLY', text: 'Confirm seat' },
      { type: 'QUICK_REPLY', text: 'Pick new slot' },
    ],
  },
  {
    id: 'order-cod-confirm',
    vertical: 'Beauty & D2C',
    label: 'Order & COD confirmation',
    summary: 'Verify Cash-on-Delivery orders before packing and dispatch.',
    name: 'order_cod_verification',
    category: 'Utility',
    language: 'en_US',
    header_text: 'Order verification',
    body_text:
      'Hi {{1}}, we received your order #{{2}} for {{3}}. Please confirm below so our team can dispatch it right away.',
    body_samples: ['Meera', '4082', '₹1,450 (Cash on Delivery)'],
    footer_text: 'Reply STOP to opt out',
    buttons: [
      { type: 'QUICK_REPLY', text: 'Confirm order' },
      { type: 'QUICK_REPLY', text: 'Cancel order' },
    ],
  },
  {
    id: 'test-drive-confirm',
    vertical: 'Automotive',
    label: 'Test drive confirmation',
    summary: 'Confirm vehicle model and slot for showroom or doorstep drives.',
    name: 'test_drive_confirmation',
    category: 'Utility',
    language: 'en_US',
    header_text: 'Test drive scheduled',
    body_text:
      'Hi {{1}}, your test drive for {{2}} is scheduled on {{3}} at {{4}}. Please keep your driving licence handy.',
    body_samples: ['Vikram', 'SUV Hybrid', 'Sunday at 4:00 PM', 'MG Road Showroom'],
    footer_text: 'Reply STOP to opt out',
    buttons: [
      { type: 'QUICK_REPLY', text: 'Confirm drive' },
      { type: 'QUICK_REPLY', text: 'Reschedule' },
    ],
  },
  {
    id: 'quote-followup',
    vertical: 'Interior & B2B',
    label: 'Quote status check',
    summary: 'Re-open quiet threads after sending a proposal or estimate.',
    name: 'proposal_status_update',
    category: 'Utility',
    language: 'en_US',
    body_text:
      'Hi {{1}}, checking in on the estimate we shared for {{2}} on {{3}}. Let us know if you have any questions or updates.',
    body_samples: ['Siddharth', '3BHK modular kitchen', '14 October'],
    footer_text: 'Reply STOP to opt out',
    buttons: [
      { type: 'QUICK_REPLY', text: 'Need changes' },
      { type: 'QUICK_REPLY', text: 'Call me back' },
    ],
  },
  {
    id: 'service-recall',
    vertical: 'Clinics & Auto',
    label: 'Routine check-up recall',
    summary: 'Remind past customers when a scheduled follow-up or service is due.',
    name: 'routine_service_due',
    category: 'Utility',
    language: 'en_US',
    header_text: 'Scheduled follow-up due',
    body_text:
      'Hi {{1}}, your next routine {{2}} is due around {{3}}. Reply below to request a convenient time slot with our desk.',
    body_samples: ['Kavita', 'dental check-up', 'next week'],
    footer_text: 'Reply STOP to opt out',
    buttons: [
      { type: 'QUICK_REPLY', text: 'Request slot' },
      { type: 'QUICK_REPLY', text: 'Already done' },
    ],
  },
  {
    id: 'table-reservation-confirm',
    vertical: 'Restaurants',
    label: 'Table reservation confirm',
    summary: 'Confirm guest count and arrival time for dine-in bookings.',
    name: 'table_booking_confirmation',
    category: 'Utility',
    language: 'en_US',
    header_text: 'Reservation confirmed',
    body_text:
      'Hi {{1}}, your table for {{2}} guests is held for {{3}}. We hold reservations for 15 minutes past the booked time.',
    body_samples: ['Arjun', '4', 'Tonight at 8:00 PM'],
    footer_text: 'Reply STOP to opt out',
    buttons: [
      { type: 'QUICK_REPLY', text: 'Confirm table' },
      { type: 'QUICK_REPLY', text: 'Modify booking' },
    ],
  },
] as const;
