import type { MetadataRoute } from 'next';
import { listMeals } from '@/lib/meals/data';
import { nextOccurrence } from '@/lib/meals/schedule';
import type { Meal } from '@/lib/meals/types';
import { requestTime } from '@/lib/request-time';
import { SITE } from '@/lib/site';
import { CATEGORIES, TOOLS, toolHref } from '@/lib/tools/registry';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = await requestTime();
  let meals: Meal[] = [];
  try {
    meals = await listMeals();
  } catch (error) {
    console.error('The sitemap has no meals, because they could not be loaded', error);
  }
  const page = (path: string, priority: number) => ({ url: SITE.url + path, priority });
  return [
    page('/', 1),
    page('/food', 0.9),
    page('/tools', 0.9),
    page('/resources', 0.8),
    ...CATEGORIES.map((category) => page(`/tools/${category}`, 0.6)),
    ...TOOLS.map((tool) => page(toolHref(tool), 0.7)),
    // Finished meals are left out.
    ...meals.filter((meal) => nextOccurrence(meal, now).state !== 'ended').map((meal) => ({ ...page(`/food/${meal.id}`, 0.7), lastModified: meal.lastVerifiedAt ?? meal.createdAt })),
    ...['/food/add', '/food/about', '/about', '/contact', '/privacy', '/terms'].map((path) => page(path, 0.4)),
  ];
}
