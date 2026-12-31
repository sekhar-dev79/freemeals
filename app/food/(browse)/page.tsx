import { pageMetadata } from '@/lib/seo/metadata';
import Link from 'next/link';
import { SectionHero } from '@/components/SectionHero';
import { listMeals } from '@/lib/meals/data';
import { parseFilters } from '@/lib/meals/filter';
import { requestTime } from '@/lib/request-time';
import { FoodBrowser } from './FoodBrowser';

export const metadata = pageMetadata({
  title: 'Free meals near you',
  description: 'Browse annadhanams, community kitchens and free food distributions in India by place, date and type.',
  path: '/food',
  image: '/og/food',
});

export default async function FoodPage({ searchParams }: PageProps<'/food'>) {
  const [params, now] = await Promise.all([searchParams, requestTime()]);
  const meals = await listMeals();
  return (
    <>
      <SectionHero section="food" title="Free meals" intro="Annadhanams, community kitchens and food distributions that are open to everyone.">
        <div className="button-row">
          <Link className="button" href="/food/add">Add a meal</Link>
          <Link className="button quiet" href="/food/about">How listings are checked</Link>
        </div>
      </SectionHero>
      {/* Ad slot: "food-below-hero". Reserved and empty. Add nothing here without the owner's approval. */}
      <div className="wrap section"><FoodBrowser meals={meals} initial={parseFilters(params)} renderedAt={now} /></div>
    </>
  );
}
