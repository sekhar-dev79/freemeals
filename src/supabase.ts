import { createClient } from '@supabase/supabase-js';
import { Meal } from './types';
import { demoMeals } from './data';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined;
export const hasSupabase = Boolean(url && key);
export const supabase = hasSupabase ? createClient(url!, key!, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storage: window.localStorage, storageKey: 'freemeals-admin-session' } }) : null;

export async function loadApprovedMeals(): Promise<Meal[]> {
  if (!supabase) return demoMeals;
  const { data, error } = await supabase.from('meals').select('*').eq('status', 'approved').order('event_date').order('start_time');
  if (error) throw error;
  return (data ?? []) as Meal[];
}

export async function submitMeal(input: Partial<Meal>) {
  if (!supabase) throw new Error('Supabase is not configured');
  const payload = { ...input, status: 'pending', source_type: 'community', is_verified: false };
  if (!payload.end_time) delete payload.end_time;
  if (!payload.description) delete payload.description;
  if (!payload.organizer_name) delete payload.organizer_name;
  const { error } = await supabase.from('meals').insert(payload);
  if (error) throw error;
}

export async function submitMealReport(mealId: string, reason: string, description?: string) {
  if (!supabase) throw new Error('Supabase is not configured');
  const { error } = await supabase.from('meal_reports').insert({ meal_id: mealId, reason, description: description || null, status: 'pending' });
  if (error) throw error;
}
