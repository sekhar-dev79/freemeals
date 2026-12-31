import { z } from 'zod';
import { istDate } from './schedule';
import { MEAL_KINDS, REPORT_REASONS, type MealKind, type ReportReason } from './types';

const keys = <K extends string>(record: Record<K, string>) => Object.keys(record) as [K, ...K[]];
const text = (min: number, max: number, message: string) => z.string().trim().min(min, message).max(max, `Keep this under ${max} characters.`);
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** The public form asks for everything. Editing accepts older listings that never had a contact or organiser. */
const mealSchema = (editing: boolean) =>
  z
    .object({
      title: text(3, 140, 'Enter a name for the meal.'),
      kind: z.enum(keys<MealKind>(MEAL_KINDS), 'Choose the type of meal.'),
      organizer: text(editing ? 0 : 2, 140, 'Enter who is running the meal.'),
      description: z.string().trim().max(1000, 'Keep this under 1000 characters.'),
      address: text(5, 500, 'Enter the full address.'),
      city: text(2, 100, 'Enter the city, town or village.'),
      pincode: z.string().trim().regex(/^([1-9]\d{5})?$/, 'A pincode has 6 digits.'),
      latitude: z.coerce.number().min(-90).max(90),
      longitude: z.coerce.number().min(-180).max(180),
      location: z.literal('set', 'Set the map location: find the address, or use your current location if you are there.'),
      repeats: z.enum(['once', 'daily', 'weekly']),
      days: z.array(z.coerce.number().int().min(0).max(6)),
      date: z.iso.date('Choose a date.').refine((date) => editing || date >= istDate(Date.now()), 'Choose today or a later date.'),
      start: z.string().regex(TIME, 'Choose a start time.'),
      end: z.string().regex(TIME, 'Choose a valid end time.').or(z.literal('')),
      contact: z.string().trim().max(200, 'Keep this under 200 characters.')
        .refine((contact) => contact.length >= 5 || (editing && !contact), 'Enter a phone number or email so we can check the details.'),
      contactPublic: z.boolean(),
      confirmed: z.boolean().refine((confirmed) => editing || confirmed, 'Tick this box to confirm the details.'),
    })
    .refine((meal) => meal.repeats !== 'weekly' || meal.days.length > 0, { path: ['days'], message: 'Choose at least one day.' })
    .refine((meal) => !meal.end || meal.end !== meal.start, { path: ['end'], message: 'The end time is the same as the start time.' });

type MealDetails = z.output<ReturnType<typeof mealSchema>>;
export type MealField = keyof MealDetails;
export type FieldErrors<K extends string> = Partial<Record<K, string>>;

export const parseMealForm = (form: FormData, { editing = false } = {}) => {
  const get = (name: string) => String(form.get(name) ?? '');
  return mealSchema(editing).safeParse({
    title: get('title'), kind: get('kind'), organizer: get('organizer'), description: get('description'),
    address: get('address'), city: get('city'), pincode: get('pincode'),
    latitude: get('latitude'), longitude: get('longitude'), location: get('latitude') && get('longitude') ? 'set' : '',
    repeats: get('repeats'), days: form.getAll('days'), date: get('date'), start: get('start'), end: get('end'),
    contact: get('contact'), contactPublic: form.has('contactPublic'), confirmed: form.has('confirmed'),
  });
};

/** The listing's columns in the database. The contact is stored separately. */
export const toColumns = (meal: MealDetails) => ({
  title: meal.title, kind: meal.kind, organizer_name: meal.organizer || null, description: meal.description || null,
  address: meal.address, city: meal.city, pincode: meal.pincode || null, latitude: meal.latitude, longitude: meal.longitude,
  event_date: meal.date, start_time: meal.start, end_time: meal.end || null,
  days_of_week: meal.repeats === 'once' ? null : meal.repeats === 'daily' ? [0, 1, 2, 3, 4, 5, 6] : [...new Set(meal.days)].sort(),
});

export const reportSchema = z.object({
  mealId: z.uuid(),
  reason: z.enum(keys<ReportReason>(REPORT_REASONS), 'Choose what is wrong.'),
  description: z.string().trim().max(1000, 'Keep this under 1000 characters.'),
});

/** The first message for each field. */
export function fieldErrors<K extends string>(error: z.ZodError): FieldErrors<K> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) errors[String(issue.path[0])] ??= issue.message;
  return errors as FieldErrors<K>;
}
