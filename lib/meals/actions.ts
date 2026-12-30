'use server';

import { rest } from '@/lib/supabase/rest';
import { fieldErrors, parseMealForm, reportSchema, type FieldErrors, type MealField } from './submission';

export type FormResult<K extends string> = { ok: true } | { ok: false; message: string; errors?: FieldErrors<K> };

export async function submitMeal(form: FormData): Promise<FormResult<MealField>> {
  const parsed = parseMealForm(form);
  if (!parsed.success) return { ok: false, message: 'Check the highlighted fields.', errors: fieldErrors(parsed.error) };
  const meal = parsed.data;
  try {
    await rest('rpc/submit_meal', {
      method: 'POST',
      body: JSON.stringify({
        p_title: meal.title, p_kind: meal.kind, p_organizer_name: meal.organizer, p_description: meal.description,
        p_address: meal.address, p_city: meal.city, p_pincode: meal.pincode,
        p_latitude: meal.latitude, p_longitude: meal.longitude,
        p_event_date: meal.date, p_start_time: meal.start, p_end_time: meal.end || null,
        p_days_of_week: meal.repeats === 'once' ? null : meal.repeats === 'daily' ? [0, 1, 2, 3, 4, 5, 6] : [...new Set(meal.days)].sort(),
        p_contact: meal.contact, p_contact_public: meal.contactPublic,
      }),
    });
    return { ok: true };
  } catch (error) {
    console.error('submit_meal failed', error);
    return { ok: false, message: 'We could not save this meal. Your details are still here, so please try again in a minute.' };
  }
}

export async function reportMeal(form: FormData): Promise<FormResult<'reason' | 'description'>> {
  const parsed = reportSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: 'Check the highlighted fields.', errors: fieldErrors(parsed.error) };
  const { mealId, reason, description } = parsed.data;
  try {
    await rest('meal_reports', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ meal_id: mealId, reason, description: description || null }),
    });
    return { ok: true };
  } catch (error) {
    console.error('meal report failed', error);
    return { ok: false, message: 'We could not send this report. Please try again in a minute.' };
  }
}
