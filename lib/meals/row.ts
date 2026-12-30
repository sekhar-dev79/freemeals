import type { Meal, MealKind } from './types';

export interface MealRow {
  id: string;
  title: string;
  category: string;
  kind?: MealKind | null;
  description: string | null;
  organizer_name: string | null;
  address: string;
  city: string;
  pincode: string | null;
  latitude: number;
  longitude: number;
  event_date: string;
  start_time: string;
  end_time: string | null;
  days_of_week?: number[] | null;
  last_verified_at?: string | null;
  approved_at: string | null;
  created_at: string;
  status: string;
  meal_contacts?: { contact: string } | null;
}

/** Mirrors meal_kind_for() in the database, for listings read before migration 009 has run. */
export function kindForCategory(category: string): MealKind {
  if (category === 'vinayaka_chavithi' || category === 'temple_annadhanam') return 'annadhanam';
  if (category === 'community_meal') return 'community_kitchen';
  if (category === 'ngo_distribution' || category === 'charity_meal') return 'distribution';
  return 'other';
}

export const toMeal = (row: MealRow): Meal => ({
  id: row.id,
  title: row.title,
  kind: row.kind ?? kindForCategory(row.category),
  description: row.description ?? undefined,
  organizer: row.organizer_name ?? undefined,
  address: row.address,
  city: row.city,
  pincode: row.pincode ?? undefined,
  latitude: row.latitude,
  longitude: row.longitude,
  eventDate: row.event_date,
  startTime: row.start_time.slice(0, 5),
  endTime: row.end_time?.slice(0, 5),
  days: row.days_of_week ?? undefined,
  lastVerifiedAt: row.last_verified_at ?? row.approved_at ?? undefined,
  createdAt: row.created_at,
  closed: row.status === 'expired' || undefined,
  contact: row.meal_contacts?.contact,
});
