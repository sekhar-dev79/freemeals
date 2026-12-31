import 'server-only';
import { hasSupabase } from '@/lib/supabase/env';
import { RestError, rest } from '@/lib/supabase/rest';
import { toMeal, type MealRow } from './row';
import { sampleMeals } from './sample';
import type { Meal } from './types';

// Named columns, never "*": visitors aren't allowed to read the rest.
const BASE =
  'id,title,category,description,organizer_name,address,city,pincode,latitude,longitude,event_date,start_time,end_time,status,approved_at,created_at';
const FULL = `${BASE},kind,days_of_week,last_verified_at`;
const PAGE = 1000;
const CACHE = { next: { revalidate: 60, tags: ['meals'] } };

const samplesOnly = !hasSupabase && process.env.NODE_ENV === 'development';

/** Reads with the current columns, or the original ones if migration 009 has not been run yet. */
async function select(query: string, columns: string): Promise<MealRow[]> {
  const run = (cols: string) => rest<MealRow[]>(`meals?select=${cols}&${query}`, CACHE);
  try {
    return await run(columns);
  } catch (error) {
    // 42703: unknown column. PGRST200: unknown related table.
    if (error instanceof RestError && (error.code === '42703' || error.code === 'PGRST200')) return run(BASE);
    throw error;
  }
}

export async function listMeals(): Promise<Meal[]> {
  if (samplesOnly) return sampleMeals();
  const rows: MealRow[] = [];
  for (let offset = 0; ; offset += PAGE) {
    const page = await select(`status=eq.approved&order=event_date.desc,id&limit=${PAGE}&offset=${offset}`, FULL);
    rows.push(...page);
    if (page.length < PAGE) return rows.map(toMeal);
  }
}

/** One listing. Closed ones are included, so their page can say so. */
export async function getMeal(id: string): Promise<Meal | undefined> {
  if (samplesOnly) return sampleMeals().find((meal) => meal.id === id);
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return undefined;
  const [row] = await select(`id=eq.${id}&status=in.(approved,expired)`, `${FULL},meal_contacts(contact)`);
  return row && toMeal(row);
}
