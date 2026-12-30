'use server';

import { updateTag } from 'next/cache';
import { senderCode } from '@/lib/sender';
import { RestError, serverRpc } from '@/lib/supabase/rest';
import { fieldErrors, parseMealForm, reportSchema, toColumns, type FieldErrors, type MealField } from './submission';

export type FormResult<K extends string> = { ok: true } | { ok: false; message: string; errors?: FieldErrors<K> };

const isBot = (form: FormData) => Boolean(form.get('website'));

function failure(name: string, error: unknown, message: string): { ok: false; message: string } {
  if (error instanceof RestError && error.code === 'PT429')
    return { ok: false, message: 'We have received a lot from your connection in the last hour. Please try again later.' };
  console.error(`${name} failed`, error);
  return { ok: false, message };
}

export async function submitMeal(form: FormData): Promise<FormResult<MealField>> {
  if (isBot(form)) return { ok: true };
  const parsed = parseMealForm(form);
  if (!parsed.success) return { ok: false, message: 'Check the highlighted fields.', errors: fieldErrors(parsed.error) };
  try {
    const columns = Object.entries(toColumns(parsed.data)).map(([name, value]) => [`p_${name}`, value]);
    await serverRpc('submit_meal', {
      ...Object.fromEntries(columns),
      p_contact: parsed.data.contact,
      p_contact_public: parsed.data.contactPublic,
      p_sender: await senderCode(),
    });
    return { ok: true };
  } catch (error) {
    return failure('submit_meal', error, 'We could not save this meal. Your details are still here, so please try again in a minute.');
  }
}

export async function reportMeal(form: FormData): Promise<FormResult<'reason' | 'description'>> {
  if (isBot(form)) return { ok: true };
  const parsed = reportSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: 'Check the highlighted fields.', errors: fieldErrors(parsed.error) };
  const { mealId, reason, description } = parsed.data;
  try {
    await serverRpc('report_meal', { p_meal_id: mealId, p_reason: reason, p_description: description, p_sender: await senderCode() });
    return { ok: true };
  } catch (error) {
    return failure('report_meal', error, 'We could not send this report. Please try again in a minute.');
  }
}

/** Makes an admin's change show on the public pages straight away. It reveals and changes nothing by itself. */
export async function refreshPublicMeals(): Promise<void> {
  updateTag('meals');
}
