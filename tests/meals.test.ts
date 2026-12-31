import { describe, expect, it } from 'vitest';
import { DEFAULT_FILTERS, filterMeals, filtersToQuery, parseFilters } from '@/lib/meals/filter';
import { kindForCategory, toMeal, type MealRow } from '@/lib/meals/row';
import { fieldErrors, parseMealForm } from '@/lib/meals/submission';
import type { Meal } from '@/lib/meals/types';

const now = Date.parse('2027-01-15T12:30:00+05:30'); // A Friday.
const meal = (id: string, over: Partial<Meal> = {}): Meal => ({
  id, title: `Meal ${id}`, kind: 'annadhanam', address: 'Main Road', city: 'Hyderabad', latitude: 17.4, longitude: 78.4,
  eventDate: '2027-01-15', startTime: '12:00', endTime: '14:00', createdAt: `2027-01-0${id}T00:00:00Z`, ...over,
});
const meals = [
  meal('1'),
  meal('2', { eventDate: '2027-01-10' }),
  meal('3', { kind: 'distribution', city: 'Guntur', pincode: '522001', latitude: 16.3, longitude: 80.4, eventDate: '2027-01-16' }),
  meal('4', { eventDate: '2027-01-01', days: [6], startTime: '08:00', endTime: '09:00' }),
];
const ids = (filters: Partial<typeof DEFAULT_FILTERS>, near?: { latitude: number; longitude: number }) =>
  filterMeals(meals, { ...DEFAULT_FILTERS, ...filters }, now, near).map((r) => r.meal.id);

describe('filterMeals', () => {
  it('hides finished meals and sorts by the next serving', () => expect(ids({})).toEqual(['1', '4', '3']));
  it('filters by time', () => {
    expect(ids({ when: 'now' })).toEqual(['1']);
    expect(ids({ when: 'past' })).toEqual(['2']);
    expect(ids({ when: 'tomorrow' })).toEqual(['4', '3']);
    expect(ids({ when: '2027-01-23' })).toEqual(['4']);
  });
  it('filters by type and text', () => {
    expect(ids({ kind: 'distribution' })).toEqual(['3']);
    expect(ids({ q: '  GUNTUR 522001 ' })).toEqual(['3']);
  });
  it('limits by distance, once a location is known', () => {
    expect(ids({ within: 50 }, { latitude: 16.3, longitude: 80.4 })).toEqual(['3']);
    expect(ids({ within: 50 })).toHaveLength(3);
  });
  it('sorts by distance', () => expect(ids({ sort: 'nearest' }, { latitude: 16.3, longitude: 80.4 })[0]).toBe('3'));
});

describe('filter links', () => {
  it('round-trips', () => {
    const filters = { q: 'a&b', kind: 'other', when: 'today', sort: 'newest', within: 0 } as const;
    expect(parseFilters(Object.fromEntries(new URLSearchParams(filtersToQuery(filters))))).toEqual(filters);
  });
  it('ignores bad values and never carries a location sort', () => {
    expect(parseFilters({ type: 'constructor', when: '2027-13-99', sort: 'nearest', q: ['x'] })).toEqual(DEFAULT_FILTERS);
    expect(filtersToQuery({ ...DEFAULT_FILTERS, sort: 'nearest' })).toBe('');
  });
});

describe('toMeal', () => {
  const row: MealRow = {
    id: 'x', title: 'T', category: 'temple_annadhanam', description: null, organizer_name: null, address: 'A', city: 'C', pincode: null,
    latitude: 1, longitude: 2, event_date: '2027-01-15', start_time: '12:00:00', end_time: null, approved_at: '2027-01-01T00:00:00Z', created_at: '2027-01-01T00:00:00Z', status: 'approved',
  };
  it('reads a listing saved before the migration', () => expect(toMeal(row)).toMatchObject({ kind: 'annadhanam', startTime: '12:00', lastVerifiedAt: '2027-01-01T00:00:00Z', days: undefined }));
  it('never passes on private columns', () => expect(JSON.stringify(toMeal({ ...row, approved_by_email: 'secret', contact_phone: 'secret' } as MealRow))).not.toContain('secret'));
  it('maps every original category', () =>
    expect(['vinayaka_chavithi', 'temple_annadhanam', 'community_meal', 'ngo_distribution', 'charity_meal', 'festival_meal', 'other'].map(kindForCategory))
      .toEqual(['annadhanam', 'annadhanam', 'community_kitchen', 'distribution', 'distribution', 'other', 'other']));
});

describe('parseMealForm', () => {
  const valid = { title: 'Sunday lunch', kind: 'annadhanam', organizer: 'Temple', address: 'Main Road', city: 'Guntur', latitude: '16.3', longitude: '80.4', repeats: 'once', date: '2099-01-01', start: '12:00', contact: '98765 43210', confirmed: 'on' };
  const parse = (over: Record<string, string> = {}) => {
    const form = new FormData();
    for (const [key, value] of Object.entries({ ...valid, ...over })) form.set(key, value);
    return parseMealForm(form);
  };
  it('accepts a complete form', () => expect(parse()).toMatchObject({ success: true, data: { contactPublic: false, end: '' } }));
  it('explains each missing field', () => {
    const result = parseMealForm(new FormData());
    expect(Object.keys(fieldErrors(result.error!)).sort()).toEqual(['address', 'city', 'confirmed', 'contact', 'date', 'kind', 'location', 'organizer', 'repeats', 'start', 'title']);
  });
  it.each([[{ latitude: '' }, 'location'], [{ date: '2020-01-01' }, 'date'], [{ repeats: 'weekly' }, 'days'], [{ pincode: '012345' }, 'pincode'], [{ end: '12:00' }, 'end'], [{ title: 'x'.repeat(141) }, 'title']])('rejects %o', (over, field) =>
    expect(Object.keys(fieldErrors(parse(over).error!))).toEqual([field]));
});
