import { describe, expect, it, vi } from 'vitest';
import { describeAction, describeChanges } from '@/lib/meals/admin';
import { parseMealForm, toColumns } from '@/lib/meals/submission';

vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({ headers: vi.fn() }));
const { networkOf } = await import('@/lib/sender');

describe('networkOf', () => {
  it.each([
    ['203.0.113.9', '203.0.113.9'],
    ['::ffff:203.0.113.9', '203.0.113.9'],
    ['2001:db8:12:34:aaaa::1', '2001:db8:12:34'],
    ['2001:0db8:0012:0034:ffff:1:2:3', '2001:db8:12:34'],
    ['2001:db8::1', '2001:db8:0:0'],
  ])('%s belongs to %s', (ip, network) => expect(networkOf(ip)).toBe(network));
});

describe('audit log text', () => {
  it('names the action', () => expect(describeAction('listing_returned_to_pending')).toBe('Listing returned to pending'));
  it('lists changed fields only', () =>
    expect(describeChanges({ start_time: { from: '12:00:00', to: '13:00:00' }, end_time: { from: null, to: '14:00:00' }, listing: { title: 'x' }, reason: 'other' }))
      .toEqual(['Start: 12:00:00 → 13:00:00', 'End: empty → 14:00:00']));
});

describe('editing a listing', () => {
  const old = { title: 'Old meal', kind: 'other', address: 'Beach Road', city: 'Vizag', latitude: '17.7', longitude: '83.3', repeats: 'weekly', date: '2020-01-01', start: '12:00' };
  const form = new FormData();
  for (const [key, value] of Object.entries(old)) form.set(key, value);
  form.append('days', '6');
  form.append('days', '0');
  it('accepts a past date and a missing contact, organiser and confirmation', () => {
    const parsed = parseMealForm(form, { editing: true });
    expect(parsed.success && toColumns(parsed.data)).toMatchObject({ event_date: '2020-01-01', organizer_name: null, end_time: null, days_of_week: [0, 6] });
  });
  it('still refuses them on the public form', () => expect(parseMealForm(form).success).toBe(false));
});
