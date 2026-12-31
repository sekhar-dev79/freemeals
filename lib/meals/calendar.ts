import { mapUrl } from './distance';
import { addDays, formatHours, occursOn } from './schedule';
import type { Meal } from './types';

const DAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const escape = (text: string) => text.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
/** Lines may hold 75 bytes, so longer ones continue after a line break and a space. */
function fold(line: string): string {
  const encoder = new TextEncoder();
  const parts = [''];
  let size = 0;
  for (const character of line) {
    const bytes = encoder.encode(character).length;
    if (size + bytes > (parts.length > 1 ? 74 : 75)) {
      parts.push('');
      size = 0;
    }
    parts[parts.length - 1] += character;
    size += bytes;
  }
  return parts.join('\r\n ');
}

/** A calendar file for a meal. Repeating meals become one repeating event, with a reminder an hour before. */
export function mealCalendar(meal: Meal, url: string, now: number): string {
  // The first day it really runs, because the start date may fall on another weekday.
  let first = meal.eventDate;
  if (meal.days?.length) for (let i = 0; i < 7 && !occursOn(meal, first); i++) first = addDays(meal.eventDate, i + 1);
  const stamp = (date: string, time: string) => `${date.replaceAll('-', '')}T${time.replace(':', '')}00`;
  const [hour = 0, minute = 0] = meal.startTime.split(':').map(Number);
  const fallback = hour + 2;
  const endTime = meal.endTime ?? `${String(fallback % 24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  const endDate = endTime <= meal.startTime ? addDays(first, 1) : first;
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FreeMeals//Meals//EN', 'CALSCALE:GREGORIAN',
    'BEGIN:VTIMEZONE', 'TZID:Asia/Kolkata', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:+0530', 'TZOFFSETTO:+0530', 'TZNAME:IST', 'END:STANDARD', 'END:VTIMEZONE',
    'BEGIN:VEVENT', `UID:${meal.id}@freemeals.site`, `DTSTAMP:${new Date(now).toISOString().replace(/[-:]|\.\d+/g, '')}`,
    `DTSTART;TZID=Asia/Kolkata:${stamp(first, meal.startTime)}`, `DTEND;TZID=Asia/Kolkata:${stamp(endDate, endTime)}`,
    ...(meal.days?.length ? [`RRULE:FREQ=WEEKLY;BYDAY=${[...meal.days].sort().map((day) => DAYS[day]).join(',')}`] : []),
    `SUMMARY:${escape(meal.title)}`, `LOCATION:${escape(`${meal.address}, ${meal.city}${meal.pincode ? ` ${meal.pincode}` : ''}`)}`, `GEO:${meal.latitude};${meal.longitude}`,
    `DESCRIPTION:${escape(`Free meal, ${formatHours(meal)}. Confirm timings with the organiser before you go.\n${mapUrl(meal)}`)}`, `URL:${url}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-PT1H', `DESCRIPTION:${escape(meal.title)}`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].map(fold).join('\r\n') + '\r\n';
}
