import { Navigation as Directions } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { getMeal } from '@/lib/meals/data';
import { directionsUrl, mapUrl } from '@/lib/meals/distance';
import { formatDate, formatDay, formatDays, formatHours, formatTimestamp, nextOccurrence } from '@/lib/meals/schedule';
import { MEAL_KINDS } from '@/lib/meals/types';
import { JsonLd, mealData } from '@/lib/seo/json-ld';
import { pageMetadata } from '@/lib/seo/metadata';
import { requestTime } from '@/lib/request-time';
import { MealActions } from './MealActions';

const loadMeal = cache(async (id: string) => (await getMeal(id)) ?? notFound());

export async function generateMetadata({ params }: PageProps<'/food/[id]'>): Promise<Metadata> {
  const { id } = await params;
  const meal = await loadMeal(id);
  return {
    ...pageMetadata({
    title: `${meal.title}, ${meal.city}`,
    description: `Free meal in ${meal.city}: ${formatDays(meal.days) ?? formatDate(meal.eventDate)}, ${formatHours(meal)}. ${meal.address}.`,
    path: `/food/${id}`,
    image: '/og/food',
    }),
    robots: meal.closed ? { index: false } : undefined,
  };
}

export default async function MealPage({ params }: PageProps<'/food/[id]'>) {
  const meal = await loadMeal((await params).id);
  const now = await requestTime();
  const occurrence = nextOccurrence(meal, now);
  const { state, date } = occurrence;
  return (
    <article className="wrap narrow section detail">
      {!meal.closed && !meal.sample && <JsonLd data={mealData(meal, occurrence)} />}
      <div className="stack">
        <Link className="text-link" href="/food">All meals</Link>
        <h1>{meal.title}</h1>
        {meal.sample && <p className="sample">Sample, not a real meal</p>}
        {!meal.closed && state === 'active' && <p className="live">On now</p>}
        {meal.closed ? <p className="alert">This meal is no longer running.</p> : state === 'ended' && <p className="alert">This meal has finished.</p>}
        {meal.description && <p>{meal.description}</p>}
      </div>
      <dl className="facts">
        <div><dt>Type</dt><dd>{MEAL_KINDS[meal.kind]}</dd></div>
        <div>
          <dt>When</dt>
          <dd>
            {formatDays(meal.days) ?? formatDay(meal.eventDate, now)}, {formatHours(meal)}
            {!meal.closed && meal.days && state === 'upcoming' && <div className="muted">Next: {formatDay(date, now)}</div>}
          </dd>
        </div>
        <div><dt>Where</dt><dd>{meal.address}, {meal.city} {meal.pincode}<div><a className="text-link" href={mapUrl(meal)} target="_blank" rel="noreferrer">See it on a map</a></div></dd></div>
        <div><dt>Organiser</dt><dd>{meal.organizer ?? 'Not given'}</dd></div>
        {meal.contact && <div><dt>Contact</dt><dd>{meal.contact}</dd></div>}
        <div><dt>Last verified</dt><dd>{meal.lastVerifiedAt ? `Verified on ${formatTimestamp(meal.lastVerifiedAt)}` : 'Not recently verified'}</dd></div>
      </dl>
      {!meal.closed && <p className="notice"><strong>Confirm timings with the organiser before you go.</strong></p>}
      {meal.closed ? <Link className="button" href="/food" style={{ justifySelf: 'start' }}>Find another meal</Link> : <div className="button-row">
        <a className="button" href={directionsUrl(meal)} target="_blank" rel="noreferrer"><Directions size={20} aria-hidden="true" />Get directions</a>
        <MealActions meal={meal} ended={state === 'ended'} />
      </div>}
    </article>
  );
}
