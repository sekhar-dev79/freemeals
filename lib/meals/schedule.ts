import type { Meal } from './types';

// Meals are listed for India, so every date and time is Indian Standard Time, whatever
// time zone the server or the visitor's device is in. India has no daylight saving.
const IST_OFFSET_MS = 330 * 60_000;
const DAY_MS = 86_400_000;
const DEFAULT_LENGTH_MS = 2 * 3_600_000;

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export type MealState = 'active' | 'upcoming' | 'ended';
export interface Occurrence {
  date: string;
  start: number;
  end: number;
  state: MealState;
}
type Schedule = Pick<Meal, 'eventDate' | 'startTime' | 'endTime' | 'days'>;

export const istDate = (at: number | Date) => new Date(Number(at) + IST_OFFSET_MS).toISOString().slice(0, 10);
export const addDays = (date: string, days: number) => new Date(Date.parse(date) + days * DAY_MS).toISOString().slice(0, 10);
const weekday = (date: string) => new Date(date).getUTCDay();

function occurrenceOn(meal: Schedule, date: string, now: number): Occurrence {
  const at = (time: string) => Date.parse(`${date}T${time.slice(0, 5)}:00Z`) - IST_OFFSET_MS;
  const start = at(meal.startTime);
  let end = meal.endTime ? at(meal.endTime) : start + DEFAULT_LENGTH_MS;
  if (end <= start) end += DAY_MS; // Runs past midnight.
  return { date, start, end, state: now < start ? 'upcoming' : now <= end ? 'active' : 'ended' };
}

export function occursOn(meal: Schedule, date: string): boolean {
  if (!meal.days?.length) return meal.eventDate === date;
  return date >= meal.eventDate && meal.days.includes(weekday(date));
}

/** The serving that is on now, or the next one. A finished single-date meal returns its only date. */
export function nextOccurrence(meal: Schedule, now: number): Occurrence {
  if (!meal.days?.length) return occurrenceOn(meal, meal.eventDate, now);
  const yesterday = addDays(istDate(now), -1);
  const from = meal.eventDate > yesterday ? meal.eventDate : yesterday;
  for (let i = 0; i <= 8; i++) {
    const date = addDays(from, i);
    if (!occursOn(meal, date)) continue;
    const occurrence = occurrenceOn(meal, date, now);
    if (occurrence.state !== 'ended') return occurrence;
  }
  return occurrenceOn(meal, meal.eventDate, now);
}

// Written by hand rather than with Intl, whose output differs between Node and browsers.
export function formatTime(time: string): string {
  const [h = 0, m = 0] = time.split(':').map(Number);
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''} ${h < 12 ? 'am' : 'pm'}`;
}
export const formatHours = (meal: Schedule) =>
  meal.endTime ? `${formatTime(meal.startTime)} – ${formatTime(meal.endTime)}` : `From ${formatTime(meal.startTime)}`;

export function formatDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  return `${DAYS[weekday(date)]!.slice(0, 3)} ${d} ${MONTHS[m! - 1]} ${y}`;
}
export function formatDay(date: string, now: number): string {
  const today = istDate(now);
  if (date === today) return 'Today';
  if (date === addDays(today, 1)) return 'Tomorrow';
  return formatDate(date);
}
export function formatDays(days?: number[]): string | undefined {
  if (!days?.length) return undefined;
  if (days.length === 7) return 'Every day';
  const names = [...days].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((d) => DAYS[d]!);
  return `Every ${names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`}`;
}
/** The date part of a timestamp, as it reads in India. */
export const formatTimestamp = (iso: string) => formatDate(istDate(new Date(iso)));
