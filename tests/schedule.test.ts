import { describe, expect, it } from 'vitest';
import { formatDays, formatHours, formatTime, istDate, nextOccurrence, occursOn } from '@/lib/meals/schedule';

const ist = (local: string) => Date.parse(`${local}:00+05:30`);
const once = { eventDate: '2027-01-15', startTime: '12:00', endTime: '15:00' };
const sundays = { ...once, eventDate: '2027-01-01', days: [0] }; // 3 Jan 2027 is a Sunday.

describe('single-date meals', () => {
  it.each([
    ['2027-01-15T11:59', 'upcoming'], ['2027-01-15T12:00', 'active'], ['2027-01-15T15:00', 'active'], ['2027-01-15T15:01', 'ended'],
    ['2027-01-14T13:00', 'upcoming'], ['2027-01-16T13:00', 'ended'],
  ])('at %s is %s', (now, state) => expect(nextOccurrence(once, ist(now)).state).toBe(state));
  it('lasts two hours when no end is given', () => {
    const open = { ...once, endTime: undefined };
    expect(nextOccurrence(open, ist('2027-01-15T13:59')).state).toBe('active');
    expect(nextOccurrence(open, ist('2027-01-15T14:01')).state).toBe('ended');
  });
  it('can run past midnight', () => {
    const late = { ...once, startTime: '22:00', endTime: '01:00' };
    expect(nextOccurrence(late, ist('2027-01-16T00:30')).state).toBe('active');
    expect(nextOccurrence(late, ist('2027-01-16T01:30')).state).toBe('ended');
  });
});

describe('repeating meals', () => {
  it('finds the next serving', () => expect(nextOccurrence(sundays, ist('2027-01-04T09:00'))).toMatchObject({ date: '2027-01-10', state: 'upcoming' }));
  it('moves on once today’s serving is over', () => expect(nextOccurrence(sundays, ist('2027-01-03T16:00')).date).toBe('2027-01-10'));
  it('is active during a serving', () => expect(nextOccurrence(sundays, ist('2027-01-10T13:00'))).toMatchObject({ date: '2027-01-10', state: 'active' }));
  it('waits for the start date', () => expect(nextOccurrence({ ...sundays, eventDate: '2027-02-01' }, ist('2027-01-04T09:00')).date).toBe('2027-02-07'));
  it('still counts last night’s serving after midnight', () => {
    const late = { ...sundays, startTime: '22:00', endTime: '02:00' };
    expect(nextOccurrence(late, ist('2027-01-04T01:00'))).toMatchObject({ date: '2027-01-03', state: 'active' });
  });
  it('matches only its own days', () => {
    expect(occursOn(sundays, '2027-01-10')).toBe(true);
    expect(occursOn(sundays, '2027-01-11')).toBe(false);
    expect(occursOn(sundays, '2026-12-27')).toBe(false);
  });
});

describe('formatting', () => {
  it('uses the Indian date near midnight UTC', () => expect(istDate(Date.parse('2027-01-14T18:31:00Z'))).toBe('2027-01-15'));
  it.each([['00:00', '12 am'], ['12:00', '12 pm'], ['08:05', '8:05 am'], ['23:30', '11:30 pm']])('%s reads %s', (time, text) => expect(formatTime(time)).toBe(text));
  it('describes hours', () => expect(formatHours({ ...once, endTime: undefined })).toBe('From 12 pm'));
  it('describes days, Monday first', () => {
    expect(formatDays([0, 1, 5])).toBe('Every Monday, Friday and Sunday');
    expect(formatDays([0, 1, 2, 3, 4, 5, 6])).toBe('Every day');
    expect(formatDays()).toBeUndefined();
  });
});
