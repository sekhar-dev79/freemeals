import { RESOURCES, RESOURCE_GROUPS } from '@/lib/resources/list';
import type { SearchItem } from '@/lib/search';
import { toolLinks } from '@/lib/tools/registry';

export const dynamic = 'force-static';

const PAGES: SearchItem[] = [
  { href: '/food', name: 'Free meals', kind: 'Page', text: 'food annadhanam kitchen distribution eat near me map' },
  { href: '/food?when=today', name: 'Meals today', kind: 'Page', text: 'food now lunch dinner' },
  { href: '/food/add', name: 'Add a meal', kind: 'Page', text: 'share submit list organiser' },
  { href: '/food/about', name: 'How meal listings are checked', kind: 'Page', text: 'verified trust safety' },
  { href: '/tools', name: 'All free tools', kind: 'Page', text: 'list' },
  { href: '/resources', name: 'Free resources', kind: 'Page', text: 'courses books scholarships' },
  { href: '/about', name: 'About', kind: 'Page', text: 'who why' },
  { href: '/contact', name: 'Contact', kind: 'Page', text: 'message help feedback problem' },
  { href: '/privacy', name: 'Privacy', kind: 'Page', text: 'data location cookies' },
  { href: '/terms', name: 'Terms', kind: 'Page', text: 'rules licence' },
];

/** Everything the site-wide search can find. Fetched the first time someone opens the search. */
export const GET = () =>
  Response.json([
    ...PAGES,
    ...toolLinks(),
    ...RESOURCES.map(({ name, url, group, description, note }) => ({ href: url, name, kind: RESOURCE_GROUPS[group].name, text: `${description} ${note ?? ''}`, external: true })),
  ] satisfies SearchItem[]);
