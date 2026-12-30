export const SITE = {
  name: 'FreeMeals',
  url: 'https://www.freemeals.site',
  tagline: 'Free meals, free tools, and free help, all in one place.',
};

/** Top navigation, the mobile menu and the footer all read from this list. */
export const NAV = [
  { href: '/food', label: 'Free Meals', accent: 'food' },
  { href: '/tools', label: 'Free Tools', accent: 'tools' },
  { href: '/resources', label: 'Free Resources', accent: 'resources' },
  { href: '/about', label: 'About', accent: 'brand' },
] as const;
