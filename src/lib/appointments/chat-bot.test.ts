import { describe, expect, it } from 'vitest';
import {
  classifyClinicMessage,
  parseReasonAndDate,
} from './chat-bot';

describe('appointments/chat-bot', () => {
  it('classifies waitlist YES, button actions, and booking intents cleanly', () => {
    expect(classifyClinicMessage('YES', null, true)).toEqual({ type: 'waitlist_yes' });
    expect(classifyClinicMessage('YES', null, false)).toEqual({ type: 'text', text: 'YES' });
    expect(classifyClinicMessage('Hi, I want to book an appointment', null, false)).toEqual({
      type: 'start_booking',
    });
    expect(classifyClinicMessage('I need to change my appointment', null, false)).toEqual({
      type: 'start_reschedule',
    });
    expect(classifyClinicMessage('cancel my appointment', null, false)).toEqual({
      type: 'start_cancel',
    });
    expect(classifyClinicMessage('', 'apt_act:reschedule:apt-123', false)).toEqual({
      type: 'action_reschedule',
      appointmentId: 'apt-123',
    });
    expect(classifyClinicMessage('', 'apt_prov:doc-1', false)).toEqual({
      type: 'select_provider',
      providerId: 'doc-1',
    });
  });

  it('extracts natural dates (tomorrow, today, ISO, day+month) and reason', () => {
    const now = new Date('2026-12-29T06:00:00Z'); // 2026-12-29 IST
    expect(parseReasonAndDate('Fever since 2 days. Tomorrow works.', 'Asia/Kolkata', now)).toMatchObject({
      dateStr: '2026-12-30',
    });
    expect(parseReasonAndDate('Dental checkup 21 Oct', 'Asia/Kolkata', now)).toEqual({
      reason: 'Dental checkup 21 Oct',
      dateStr: '2027-10-21',
    });
    expect(parseReasonAndDate('Follow-up 2027-01-05', 'Asia/Kolkata', now)).toEqual({
      reason: 'Follow-up',
      dateStr: '2027-01-05',
    });
  });
});
