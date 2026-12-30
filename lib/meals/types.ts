export const MEAL_KINDS = {
  annadhanam: 'Annadhanam',
  community_kitchen: 'Community kitchen',
  distribution: 'Food distribution',
  other: 'Other free meal',
} as const;
export type MealKind = keyof typeof MEAL_KINDS;

/** A listing as the public sees it. Private fields never reach this type. */
export interface Meal {
  id: string;
  title: string;
  kind: MealKind;
  description?: string;
  organizer?: string;
  address: string;
  city: string;
  pincode?: string;
  latitude: number;
  longitude: number;
  /** YYYY-MM-DD. For a repeating meal, the first day it runs. */
  eventDate: string;
  /** HH:MM */
  startTime: string;
  endTime?: string;
  /** 0 = Sunday … 6 = Saturday. Missing for a single date. */
  days?: number[];
  lastVerifiedAt?: string;
  createdAt: string;
  /** An admin has marked this meal as no longer running. */
  closed?: boolean;
  /** Only set when the organiser asked for it to be public. */
  contact?: string;
  /** Made-up listing used in local development. */
  sample?: boolean;
}

export const REPORT_REASONS = {
  wrong_location: 'Wrong location',
  wrong_time: 'Wrong date or time',
  not_happening: 'No longer happening',
  does_not_exist: 'Does not exist',
  duplicate: 'Duplicate listing',
  misleading: 'Misleading or spam',
  other: 'Something else',
} as const;
export type ReportReason = keyof typeof REPORT_REASONS;
