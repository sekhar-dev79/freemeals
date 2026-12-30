import type { Meal } from '@/lib/meals/types';
import type { Occurrence } from '@/lib/meals/schedule';
import { SITE } from '@/lib/site';
import { toolHref } from '@/lib/tools/registry';
import { TOOL_CATEGORIES, type Tool } from '@/lib/tools/types';

/** Structured data for search engines. "<" is escaped so that text from a listing can't end the script early. */
export const JsonLd = ({ data }: { data: object }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c') }} />
);

const trail = (items: [name: string, path: string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE.url + path })),
});

export const siteData = () => ({
  '@graph': [
    { '@type': 'WebSite', '@id': `${SITE.url}/#site`, name: SITE.name, url: SITE.url, description: SITE.tagline, inLanguage: 'en-IN' },
    { '@type': 'Organization', '@id': `${SITE.url}/#org`, name: SITE.name, url: SITE.url, logo: `${SITE.url}/icon-512.png` },
  ],
});

export const toolData = (tool: Tool) => ({
  '@graph': [
    {
      '@type': 'WebApplication', name: tool.name, description: tool.description, url: SITE.url + toolHref(tool), applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any', browserRequirements: 'Needs JavaScript', isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'INR' },
    },
    { '@type': 'FAQPage', mainEntity: tool.faq.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) },
    trail([['Free tools', '/tools'], [TOOL_CATEGORIES[tool.category].name, `/tools/${tool.category}`], [tool.name, toolHref(tool)]]),
  ],
});

/** Meals are described as free events. The dates are those of the next serving. */
export const mealData = (meal: Meal, { start, end }: Occurrence) => ({
  '@graph': [
    {
      '@type': 'FoodEvent', name: meal.title, description: meal.description ?? `A free meal in ${meal.city}, open to everyone.`, url: `${SITE.url}/food/${meal.id}`,
      startDate: new Date(start).toISOString(), endDate: new Date(end).toISOString(), isAccessibleForFree: true,
      eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      location: {
        '@type': 'Place', name: meal.address, geo: { '@type': 'GeoCoordinates', latitude: meal.latitude, longitude: meal.longitude },
        address: { '@type': 'PostalAddress', streetAddress: meal.address, addressLocality: meal.city, postalCode: meal.pincode, addressCountry: 'IN' },
      },
      ...(meal.organizer && { organizer: { '@type': 'Organization', name: meal.organizer } }),
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'INR', availability: 'https://schema.org/InStock', url: `${SITE.url}/food/${meal.id}` },
    },
    trail([['Free meals', '/food'], [meal.title, `/food/${meal.id}`]]),
  ],
});
