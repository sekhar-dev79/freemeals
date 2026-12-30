import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { ListingCard, ListingSkeletons } from '@/components/ListingCard';
import { Mark } from '@/components/Mark';
import { listMeals } from '@/lib/meals/data';
import { DEFAULT_FILTERS, filterMeals } from '@/lib/meals/filter';
import type { Meal } from '@/lib/meals/types';
import { JsonLd, siteData } from '@/lib/seo/json-ld';
import { pageMetadata } from '@/lib/seo/metadata';
import { SITE } from '@/lib/site';
import { requestTime } from '@/lib/request-time';
import { ToolCard } from '@/components/tools/ToolCard';
import { popularTools, toolHref } from '@/lib/tools/registry';

export const metadata: Metadata = { ...pageMetadata({ title: 'Free meals, free tools and free help', description: 'Find free meals near you in India, and use free tools for students that run in your browser.', path: '/' }), title: { absolute: `${SITE.name}: free meals, free tools and free help` } };

async function MealsNow() {
  const now = await requestTime();
  let meals: Meal[];
  try {
    meals = await listMeals();
  } catch (error) {
    console.error('Could not load meals', error);
    return (
      <div className="notice">
        <h3>We can’t load meals right now</h3>
        <p>This is a problem on our side. Please try again in a few minutes.</p>
      </div>
    );
  }
  const active = filterMeals(meals, { ...DEFAULT_FILTERS, when: 'now' }, now).slice(0, 3);
  if (!active.length)
    return (
      <div className="notice">
        <h3>No meals are being served right now</h3>
        <p>See what is coming up, or tell people about a meal you know of.</p>
        <div className="button-row">
          <Link className="button" href="/food">See upcoming meals</Link>
          <Link className="button quiet" href="/food/add">Add a meal</Link>
        </div>
      </div>
    );
  return <ul className="listing-grid">{active.map((result) => <li key={result.meal.id}><ListingCard {...result} now={now} /></li>)}</ul>;
}

export default function HomePage() {
  return (
    <>
      <JsonLd data={siteData()} />
      <div className="hub-hero">
        <div className="wrap">
          <h1>Free meals, free tools, and free help, all in one place.</h1>
          <Mark className="plate" size={320} />
        </div>
      </div>
      <div className="wrap doors">
        <Link href="/food" className="door" data-accent="food">
          <h2>Find free meals near you</h2>
          <p>Annadhanams, community kitchens and food distributions that anyone can join.</p>
          <span className="door-go">Browse meals <ArrowRight aria-hidden="true" /></span>
        </Link>
        <Link href="/tools" className="door" data-accent="tools">
          <h2>Free tools for students</h2>
          <p>PDF, image, study and maths tools that run on your own device, with no sign-up.</p>
          <span className="door-go">See the tools <ArrowRight aria-hidden="true" /></span>
        </Link>
        <Link href="/resources" className="door slim" data-accent="resources">
          <h2>Free resources</h2>
          <p>Courses, textbooks, software and scholarships from official sites, picked and checked.</p>
          <span className="door-go">Browse resources <ArrowRight aria-hidden="true" /></span>
        </Link>
      </div>
      <section className="wrap section" data-accent="food" aria-labelledby="now">
        <div className="section-head">
          <h2 id="now">Meals happening now</h2>
          <Link className="text-link" href="/food">All meals</Link>
        </div>
        <Suspense fallback={<ListingSkeletons />}><MealsNow /></Suspense>
      </section>
      <section className="wrap section" data-accent="tools" aria-labelledby="tools" style={{ paddingTop: 0 }}>
        <div className="section-head">
          <h2 id="tools">Popular tools</h2>
          <Link className="text-link" href="/tools">All tools</Link>
        </div>
        <ul className="tool-cards">
          {popularTools().map((tool) => <li key={tool.id}><ToolCard tool={tool} href={toolHref(tool)} /></li>)}
        </ul>
      </section>
      <section className="wrap section" aria-labelledby="what" style={{ paddingTop: 0 }}>
        <div className="prose">
          <h2 id="what">What is FreeMeals?</h2>
          <p>
            A public site for things that should be easy to find and cost nothing. People share meals that are open to
            everyone, and an admin checks each one before it appears. You don’t need an account to use any of it.
          </p>
          <p><Link className="text-link" href="/about">More about the site</Link></p>
        </div>
      </section>
    </>
  );
}
