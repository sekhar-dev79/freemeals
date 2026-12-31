import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { ListingCard, ListingSkeletons } from '@/components/ListingCard';
import { HeroSearch } from '@/components/HeroSearch';
import { Mark, type Section } from '@/components/Mark';
import { RESOURCES } from '@/lib/resources/list';
import { listMeals } from '@/lib/meals/data';
import { DEFAULT_FILTERS, filterMeals } from '@/lib/meals/filter';
import type { Meal } from '@/lib/meals/types';
import { JsonLd, siteData } from '@/lib/seo/json-ld';
import { pageMetadata } from '@/lib/seo/metadata';
import { SITE } from '@/lib/site';
import { requestTime } from '@/lib/request-time';
import { ToolCard } from '@/components/tools/ToolCard';
import { TOOLS, popularTools, toolHref } from '@/lib/tools/registry';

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

const SECTIONS: { section: Section; href: string; title: string; text: string; action: string; links: [label: string, href: string][] }[] = [
  { section: 'food', href: '/food', title: 'Find free meals near you', text: 'Annadhanams, community kitchens and food distributions that anyone can join.', action: 'Browse meals', links: [['Meals today', '/food?when=today'], ['Add a meal', '/food/add'], ['How we check', '/food/about']] },
  { section: 'tools', href: '/tools', title: 'Free tools for students', text: `${TOOLS.length} tools that run on your own device. No sign-up, no uploads.`, action: 'See the tools', links: [['PDF', '/tools/pdf'], ['Images', '/tools/image'], ['Calculators', '/tools/calculators'], ['Study', '/tools/study']] },
  { section: 'resources', href: '/resources', title: 'Free resources', text: `${RESOURCES.length} official sites for courses, books, software and scholarships.`, action: 'Browse resources', links: [['Books', '/resources#books'], ['Courses', '/resources#courses'], ['Scholarships', '/resources#support']] },
];

export default function HomePage() {
  return (
    <div className="hub">
      <JsonLd data={siteData()} />
      <div className="hub-hero">
        <div className="wrap">
          <div>
            <h1>Free meals, free tools, and free help, all in one place.</h1>
            <HeroSearch />
            <ul className="quick" aria-label="Popular">
              {([['Compress a photo', '/tools/image/compress'], ['Merge PDFs', '/tools/pdf/merge'], ['Meals today', '/food?when=today'], ['Work out CGPA', '/tools/calculators/gpa']] as const).map(([label, href]) => <li key={href}><Link className="chip" href={href}>{label}</Link></li>)}
            </ul>
          </div>
          <Mark className="plate" size={340} />
        </div>
      </div>
      <div className="wrap doors">
        {SECTIONS.map(({ section, href, title, text, action, links }) => (
          <section key={section} className={`door door-${section}`} data-accent={section}>
            <div className="door-main">
              <h2><Link href={href}>{title}</Link></h2>
              <p>{text}</p>
              <span className="door-go" aria-hidden="true">{action} <ArrowRight /></span>
            </div>
            <ul>{links.map(([label, to]) => <li key={to}><Link href={to}>{label}</Link></li>)}</ul>
          </section>
        ))}
      </div>
      <section className="wrap section" data-accent="food" aria-labelledby="now">
        <div className="section-head">
          <h2 id="now">Meals happening now</h2>
          <Link className="text-link" href="/food">All meals</Link>
        </div>
        <Suspense fallback={<ListingSkeletons />}><MealsNow /></Suspense>
      </section>
      <section className="wrap section" data-accent="tools" aria-labelledby="tools">
        <div className="section-head">
          <h2 id="tools">Popular tools</h2>
          <Link className="text-link" href="/tools">All tools</Link>
        </div>
        <ul className="tool-cards">
          {popularTools().map((tool) => <li key={tool.id}><ToolCard tool={tool} href={toolHref(tool)} /></li>)}
        </ul>
      </section>
      <section className="about-band" aria-labelledby="what">
        <div className="wrap">
          <div>
            <h2 id="what">What is FreeMeals?</h2>
            <p>A public site for things that should be easy to find and cost nothing. <Link className="text-link" href="/about">More about the site</Link></p>
          </div>
          <dl>
            <div><dt>Meals are checked</dt><dd>People suggest meals that are open to everyone. An admin reviews each one before it appears.</dd></div>
            <div><dt>Files stay with you</dt><dd>The tools work inside your browser, so nothing you open is uploaded.</dd></div>
            <div><dt>Nothing to join</dt><dd>There are no accounts, adverts or tracking.</dd></div>
          </dl>
        </div>
      </section>
    </div>
  );
}
