import { describe, expect, it } from 'vitest';
import { mealCalendar } from '@/lib/meals/calendar';
import type { Meal } from '@/lib/meals/types';

const meal: Meal = { id: 'm1', title: 'Lunch; free, for all', kind: 'other', address: 'Main Road', city: 'Guntur', latitude: 16.3, longitude: 80.4, eventDate: '2027-01-01', startTime: '12:00', endTime: '14:00', createdAt: '' };
const lines = (over: Partial<Meal> = {}) => mealCalendar({ ...meal, ...over }, 'https://example.org', 0).split('\r\n');

describe('calendar files', () => {
  it('describes a single meal', () => {
    expect(lines()).toEqual(expect.arrayContaining(['DTSTART;TZID=Asia/Kolkata:20270101T120000', 'DTEND;TZID=Asia/Kolkata:20270101T140000', 'SUMMARY:Lunch\\; free\\, for all', 'DTSTAMP:19700101T000000Z']));
    expect(lines().some((line) => line.startsWith('RRULE'))).toBe(false);
  });
  it('starts a repeating meal on a day it runs', () => {
    // 1 January 2027 is a Friday, so a weekend meal first runs on Saturday the 2nd.
    expect(lines({ days: [0, 6] })).toEqual(expect.arrayContaining(['DTSTART;TZID=Asia/Kolkata:20270102T120000', 'RRULE:FREQ=WEEKLY;BYDAY=SU,SA']));
  });
  it('handles meals past midnight, and those with no end', () => {
    expect(lines({ startTime: '22:00', endTime: '01:00' })).toContain('DTEND;TZID=Asia/Kolkata:20270102T010000');
    expect(lines({ startTime: '23:30', endTime: undefined })).toContain('DTEND;TZID=Asia/Kolkata:20270102T013000');
  });
  it('folds long lines without splitting a letter', () => {
    const title = 'అన్నదానం '.repeat(20).trim();
    const text = mealCalendar({ ...meal, title }, 'https://example.org', 0);
    for (const line of text.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    expect(text.replace(/\r\n /g, '')).toContain(`SUMMARY:${title}`);
  });
});
