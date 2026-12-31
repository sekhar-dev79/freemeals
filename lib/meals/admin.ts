import type { MealDraft } from '@/components/MealFields';
import { toMeal, type MealRow } from './row';

export type ListingStatus = 'pending' | 'approved' | 'rejected' | 'expired';
/** The names admins see. The stored values are the original ones, so older listings need no change. */
export const STATUS_LABELS: Record<ListingStatus, string> = { pending: 'Pending', approved: 'Verified', expired: 'Closed', rejected: 'Rejected' };

export interface AdminMeal extends Omit<MealRow, 'meal_contacts' | 'status'> {
  status: ListingStatus;
  approved_by_email: string | null;
  meal_contacts: { contact: string; show_publicly: boolean } | null;
  meal_reports: { status: string }[];
}
export const ADMIN_COLUMNS = '*,meal_contacts(contact,show_publicly),meal_reports(status)';
export const openReports = (meal: AdminMeal) => meal.meal_reports.filter((report) => report.status === 'pending' || report.status === 'reviewed').length;

export const toDraft = (meal: AdminMeal): MealDraft => ({ ...toMeal(meal), contactPublic: meal.meal_contacts?.show_publicly });

export interface AuditEntry {
  id: string;
  action: string;
  meal_id: string | null;
  meal_title: string | null;
  changes: Record<string, unknown> | null;
  admin_email: string;
  created_at: string;
}
const FIELDS: Record<string, string> = {
  title: 'Name', kind: 'Type', organizer_name: 'Organiser', description: 'Description', address: 'Address', city: 'City', pincode: 'Pincode',
  latitude: 'Latitude', longitude: 'Longitude', event_date: 'Date', start_time: 'Start', end_time: 'End', days_of_week: 'Days', show_publicly: 'Contact is public',
};
const show = (value: unknown) => (value === null || value === undefined ? 'empty' : Array.isArray(value) ? value.join(', ') : String(value));

/** "listing_approved" reads "Listing approved". */
export const describeAction = (action: string) => {
  const words = action.replaceAll('_', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};
/** One line per changed field. Other details, such as the copy kept of a deleted listing, are left out. */
export const describeChanges = (changes: AuditEntry['changes']): string[] =>
  Object.entries(changes ?? {}).flatMap(([field, change]) =>
    change && typeof change === 'object' && 'from' in change && 'to' in change ? [`${FIELDS[field] ?? field}: ${show(change.from)} → ${show(change.to)}`] : []);
