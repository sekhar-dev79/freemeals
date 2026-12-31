import { distanceKm, type Coordinates } from './distance';
import { addDays, istDate, nextOccurrence, occursOn, type Occurrence } from './schedule';
import { MEAL_KINDS, type Meal, type MealKind } from './types';

export interface MealFilters {
  q: string;
  kind: MealKind | '';
  /** '' = current and upcoming, 'now', 'today', 'tomorrow', 'past', or a YYYY-MM-DD date. */
  when: string;
  sort: 'soonest' | 'nearest' | 'newest';
  /** Kilometres. 0 means any distance. Only used once a location is known. */
  within: number;
}
export const DEFAULT_FILTERS: MealFilters = { q: '', kind: '', when: '', sort: 'soonest', within: 0 };

export function parseFilters(params: Record<string, string | string[] | undefined>): MealFilters {
  const get = (key: string) => (typeof params[key] === 'string' ? params[key] : '');
  const kind = get('type');
  const when = get('when');
  return {
    q: get('q').slice(0, 100),
    kind: Object.hasOwn(MEAL_KINDS, kind) ? (kind as MealKind) : '',
    when: /^(now|today|tomorrow|past|\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01]))$/.test(when) ? when : '',
    // "Nearest" needs a location, which is never kept, so it can't come from a link.
    sort: get('sort') === 'newest' ? 'newest' : 'soonest',
    within: 0,
  };
}

export function filtersToQuery({ q, kind, when, sort }: MealFilters): string {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (kind) params.set('type', kind);
  if (when) params.set('when', when);
  if (sort === 'newest') params.set('sort', sort);
  return params.size ? `?${params}` : '';
}

export interface MealResult {
  meal: Meal;
  occurrence: Occurrence;
  distance?: number;
}

export function filterMeals(meals: Meal[], filters: MealFilters, now: number, near?: Coordinates): MealResult[] {
  const words = filters.q.toLowerCase().split(/\s+/).filter(Boolean);
  const today = istDate(now);
  const date = filters.when === 'today' ? today : filters.when === 'tomorrow' ? addDays(today, 1) : filters.when;
  return meals
    .map((meal) => ({
      meal,
      occurrence: nextOccurrence(meal, now),
      distance: near ? distanceKm(near, meal) : undefined,
    }))
    .filter(({ meal, occurrence, distance }) => {
      if (filters.within && distance !== undefined && distance > filters.within) return false;
      if (filters.kind && meal.kind !== filters.kind) return false;
      if (filters.when === '' && occurrence.state === 'ended') return false;
      if (filters.when === 'now' && occurrence.state !== 'active') return false;
      if (filters.when === 'past' && occurrence.state !== 'ended') return false;
      if (/^\d/.test(date) && !occursOn(meal, date)) return false;
      const text = [meal.title, meal.description, meal.organizer, meal.address, meal.city, meal.pincode, MEAL_KINDS[meal.kind]]
        .join(' ')
        .toLowerCase();
      return words.every((word) => text.includes(word));
    })
    .sort((a, b) => {
      if (filters.sort === 'nearest' && near) return a.distance! - b.distance!;
      if (filters.sort === 'newest') return b.meal.createdAt.localeCompare(a.meal.createdAt);
      const order = a.occurrence.start - b.occurrence.start;
      return filters.when === 'past' ? -order : order;
    });
}
