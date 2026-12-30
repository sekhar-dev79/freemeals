import Link from 'next/link';
import { formatDistance } from '@/lib/meals/distance';
import type { MealResult } from '@/lib/meals/filter';
import { formatDay, formatHours, formatTimestamp } from '@/lib/meals/schedule';
import { MEAL_KINDS } from '@/lib/meals/types';

export function ListingCard({ meal, occurrence, distance, now }: MealResult & { now: number }) {
  return (
    <article className="listing" data-accent="food">
      <h3><Link href={`/food/${meal.id}`}>{meal.title}</Link></h3>
      <div className="listing-when">
        <span className="listing-hours">{formatHours(meal)}</span>
        {occurrence.state === 'active' ? <span className="live">On now</span> : <span>{occurrence.state === 'ended' && 'Ended '}{formatDay(occurrence.date, now)}</span>}
      </div>
      <p className="listing-place">{meal.address}, {meal.city}{distance !== undefined && <strong> · {formatDistance(distance)}</strong>}</p>
      <p className="listing-foot">
        <span>{MEAL_KINDS[meal.kind]}</span>
        <span>{meal.lastVerifiedAt ? `Verified on ${formatTimestamp(meal.lastVerifiedAt)}` : 'Not recently verified'}</span>
        {meal.sample && <span className="sample">Sample, not a real meal</span>}
      </p>
    </article>
  );
}

export const ListingSkeletons = () => (
  <div role="status">
    <span className="visually-hidden">Loading meals</span>
    <div className="listing-grid" aria-hidden="true"><div className="skeleton" /><div className="skeleton" /><div className="skeleton" /></div>
  </div>
);
