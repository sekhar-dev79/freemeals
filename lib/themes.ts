/**
 * The colour themes. Each colour is [light mode, dark mode]. Every theme keeps the three
 * sections apart, and tests/themes.test.ts checks that each pair of colours is easy to read.
 */
type Pair = readonly [light: string, dark: string];

interface Theme {
  name: string;
  bg: Pair;
  surface: Pair;
  sunken: Pair;
  ink: Pair;
  muted: Pair;
  line: Pair;
  /** Edges of inputs and buttons, which need 3:1 contrast. */
  'control-line': Pair;
  food: Pair;
  'food-soft': Pair;
  tools: Pair;
  'tools-soft': Pair;
  resources: Pair;
  'resources-soft': Pair;
}

export const THEMES = {
  thali: {
    name: 'Thali',
    bg: ['#f7f9fb', '#10151d'], surface: ['#ffffff', '#19202b'], sunken: ['#ecf0f5', '#0b0f15'], ink: ['#17202e', '#eef1f6'], muted: ['#515c6e', '#a9b3c4'], line: ['#d9e0e9', '#2d3748'], 'control-line': ['#748096', '#6f7c93'],
    food: ['#b4400a', '#ffa06a'], 'food-soft': ['#fdeee4', '#34231b'], tools: ['#1e53c6', '#95b8ff'], 'tools-soft': ['#e6edfc', '#1b2842'], resources: ['#136d47', '#71d3a4'], 'resources-soft': ['#e2f3ea', '#173029'],
  },
  peacock: {
    name: 'Peacock',
    bg: ['#f4f9f9', '#0b1719'], surface: ['#ffffff', '#132326'], sunken: ['#e4eff0', '#071012'], ink: ['#0f2529', '#e8f3f4'], muted: ['#48605f', '#9fb8ba'], line: ['#cfe0e1', '#254044'], 'control-line': ['#688385', '#648587'],
    food: ['#98500a', '#f3b562'], 'food-soft': ['#fbf0df', '#322817'], tools: ['#0a6472', '#5fd0de'], 'tools-soft': ['#ddf1f3', '#10343a'], resources: ['#4b4ab0', '#b3b4ff'], 'resources-soft': ['#ebebfb', '#232749'],
  },
  marigold: {
    name: 'Marigold',
    bg: ['#fbfaf5', '#17140d'], surface: ['#ffffff', '#221e15'], sunken: ['#f2efe3', '#0f0d08'], ink: ['#2a2413', '#f5f1e6'], muted: ['#655d47', '#bdb39b'], line: ['#e4dfcd', '#3c3626'], 'control-line': ['#867d62', '#857b60'],
    food: ['#94570a', '#fbbf45'], 'food-soft': ['#fdf1d5', '#372a10'], tools: ['#8a2f4b', '#ff9fb8'], 'tools-soft': ['#fae8ed', '#3a1d27'], resources: ['#4a660f', '#b4d466'], 'resources-soft': ['#eef4dc', '#272f14'],
  },
  lotus: {
    name: 'Lotus',
    bg: ['#fbf8fc', '#150f1a'], surface: ['#ffffff', '#211828'], sunken: ['#f2ebf5', '#0d0911'], ink: ['#271a30', '#f5eef8'], muted: ['#64566d', '#bbabc4'], line: ['#e5d9ea', '#3a2c44'], 'control-line': ['#87778f', '#83718c'],
    food: ['#ab2a5c', '#ff9cc0'], 'food-soft': ['#fce7ef', '#3b1b2a'], tools: ['#6239b4', '#c4a8ff'], 'tools-soft': ['#efe8fc', '#2c2148'], resources: ['#17666f', '#74d0d8'], 'resources-soft': ['#dff2f3', '#15323a'],
  },
  ink: {
    name: 'High contrast',
    bg: ['#ffffff', '#000000'], surface: ['#ffffff', '#0d0d0d'], sunken: ['#f0f0f0', '#1a1a1a'], ink: ['#000000', '#ffffff'], muted: ['#3a3a3a', '#d4d4d4'], line: ['#8a8a8a', '#6e6e6e'], 'control-line': ['#3a3a3a', '#c4c4c4'],
    food: ['#7a2400', '#ffc29e'], 'food-soft': ['#f6eee9', '#241812'], tools: ['#0b2f8a', '#bfd4ff'], 'tools-soft': ['#ebeff8', '#121b2e'], resources: ['#0a4a2c', '#a4ecc7'], 'resources-soft': ['#e9f3ee', '#10221a'],
  },
} as const satisfies Record<string, Theme>;

export type ThemeName = keyof typeof THEMES;
export const DEFAULT_THEME: ThemeName = 'thali';

/** The same in every theme: what "good" and "bad" look like shouldn't depend on taste. */
export const FIXED = {
  good: ['#136d47', '#71d3a4'],
  bad: ['#b0241c', '#ff9f96'],
  'bad-soft': ['#fcebea', '#3a1f1e'],
} as const satisfies Record<string, Pair>;
/** Text on top of a solid accent colour. */
export const ON_ACCENT = ['#ffffff', '#0c1118'] as const satisfies Pair;

const declare = (colours: Record<string, Pair | string>) =>
  Object.entries(colours).filter(([, value]) => typeof value !== 'string').map(([name, [light, dark]]) => `--${name}:light-dark(${light},${dark})`).join(';');

/** The stylesheet for every theme. Added to the page head by the layout. */
export const themeCss = () =>
  `:root{${declare({ ...FIXED, 'on-accent': ON_ACCENT, ...THEMES[DEFAULT_THEME] })}}` +
  Object.entries(THEMES).map(([name, theme]) => `[data-palette=${name}]{${declare(theme)}}`).join('');

/** Runs before the first paint so the page never flashes the wrong colours. */
export const themeScript = `(function(){var d=document.documentElement,t,p;try{t=localStorage.getItem('theme');p=localStorage.getItem('palette')}catch(e){}d.dataset.theme=t==='dark'||t==='light'?t:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.dataset.palette=${JSON.stringify(Object.keys(THEMES))}.indexOf(p)<0?'${DEFAULT_THEME}':p})()`;
