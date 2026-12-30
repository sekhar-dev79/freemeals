import { ToolError } from './errors';

export interface TextCounts {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  /** At 200 words a minute. */
  readingSeconds: number;
}

/** Counts by Unicode rules, so Telugu, Hindi and emoji are counted the way a reader would. */
export function countText(text: string): TextCounts {
  const segment = (granularity: 'word' | 'sentence' | 'grapheme') => [...new Intl.Segmenter('en', { granularity }).segment(text)];
  // A word here is anything between spaces that contains a letter or number, as word processors count.
  const words = text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
  const characters = segment('grapheme');
  return {
    words,
    characters: characters.filter(({ segment: c }) => !/^[\r\n]+$/.test(c)).length,
    charactersNoSpaces: characters.filter(({ segment: c }) => /\S/.test(c)).length,
    sentences: segment('sentence').filter(({ segment: s }) => /[\p{L}\p{N}]/u.test(s)).length,
    paragraphs: text.split(/\n\s*\n|\r\n\s*\r\n/).filter((p) => p.trim()).length,
    readingSeconds: Math.ceil((words / 200) * 60),
  };
}

const SMALL_WORDS = new Set('a an and as at but by for from in into nor of on or over the to up via with'.split(' '));
const wordsOf = (text: string) => text.replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, '$1 $2').match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
const capital = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

export const CASES = {
  upper: { label: 'UPPER CASE', convert: (text: string) => text.toUpperCase() },
  lower: { label: 'lower case', convert: (text: string) => text.toLowerCase() },
  sentence: {
    label: 'Sentence case',
    convert: (text: string) => text.toLowerCase().replace(/(^|[.!?।]\s+|\n\s*)(\p{L})/gu, (_, before: string, letter: string) => before + letter.toUpperCase()).replace(/\bi\b/g, 'I'),
  },
  title: {
    label: 'Title Case',
    convert: (text: string) =>
      text.split('\n').map((line) => {
        const words = line.toLowerCase().split(/(\s+)/);
        const last = words.findLastIndex((word) => word.trim());
        const first = words.findIndex((word) => word.trim());
        return words.map((word, i) => (SMALL_WORDS.has(word) && i !== first && i !== last ? word : word.replace(/\p{L}/u, (c) => c.toUpperCase()))).join('');
      }).join('\n'),
  },
  camel: { label: 'camelCase', convert: (text: string) => wordsOf(text).map((w, i) => (i ? capital(w.toLowerCase()) : w.toLowerCase())).join('') },
  snake: { label: 'snake_case', convert: (text: string) => wordsOf(text).join('_').toLowerCase() },
  kebab: { label: 'kebab-case', convert: (text: string) => wordsOf(text).join('-').toLowerCase() },
} as const;
export type CaseName = keyof typeof CASES;

export interface DedupeOptions {
  ignoreCase: boolean;
  trim: boolean;
  removeEmpty: boolean;
  sort: boolean;
}
export function removeDuplicateLines(text: string, { ignoreCase, trim, removeEmpty, sort }: DedupeOptions): { text: string; removed: number } {
  const seen = new Set<string>();
  const lines = text.split(/\r?\n/);
  const kept = lines.map((line) => (trim ? line.trim() : line)).filter((line) => {
    if (!line.trim()) return !removeEmpty; // Blank lines separate things, so they aren't duplicates.
    const key = ignoreCase ? line.toLowerCase() : line;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  if (sort) kept.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  return { text: kept.join('\n'), removed: lines.length - kept.length };
}

export interface ReplaceOptions {
  find: string;
  replace: string;
  regex: boolean;
  ignoreCase: boolean;
  wholeWord: boolean;
}
export function buildPattern({ find, regex, ignoreCase, wholeWord }: Omit<ReplaceOptions, 'replace'>): RegExp {
  const source = regex ? find : find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  try {
    return new RegExp(wholeWord ? `(?<![\\p{L}\\p{N}_])(?:${source})(?![\\p{L}\\p{N}_])` : source, `gmu${ignoreCase ? 'i' : ''}`);
  } catch (error) {
    throw new ToolError(`That pattern isn’t valid: ${(error as Error).message.replace(/^Invalid regular expression: /, '')}`);
  }
}
export function findAndReplace(text: string, options: ReplaceOptions): { text: string; count: number } {
  if (!options.find) return { text, count: 0 };
  const pattern = buildPattern(options);
  const count = [...text.matchAll(pattern)].length;
  // In plain mode "$1" means those two characters. In pattern mode, \n and \t can be typed too.
  const result = options.regex
    ? text.replace(pattern, options.replace.replace(/\\n/g, '\n').replace(/\\t/g, '\t'))
    : text.replace(pattern, () => options.replace);
  return { text: result, count };
}

export interface PatternMatch {
  index: number;
  text: string;
  groups: (string | undefined)[];
}
export function findMatches(text: string, source: string, flags: string): PatternMatch[] {
  let pattern: RegExp;
  try {
    pattern = new RegExp(source, flags.includes('g') ? flags : `${flags}g`);
  } catch (error) {
    throw new ToolError(`That pattern isn’t valid: ${(error as Error).message.replace(/^Invalid regular expression: /, '')}`);
  }
  const matches = [];
  for (const match of text.matchAll(pattern)) {
    matches.push({ index: match.index, text: match[0], groups: match.slice(1) });
    if (!flags.includes('g') || matches.length === 1000) break;
  }
  return matches;
}

const LOREM = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum'.split(' ');

export function loremIpsum(unit: 'paragraphs' | 'sentences' | 'words', count: number, random: () => number = Math.random): string {
  const between = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));
  let first = true;
  const words = (n: number) => {
    const out = Array.from({ length: n }, () => LOREM[between(0, LOREM.length - 1)]!);
    if (first) out.splice(0, Math.min(5, n), ...LOREM.slice(0, Math.min(5, n)));
    first = false;
    return out;
  };
  const sentence = () => {
    const out = words(between(7, 14));
    out[between(3, 5)] += ',';
    return `${capital(out.join(' '))}.`;
  };
  if (unit === 'words') return capital(words(count).join(' '));
  if (unit === 'sentences') return Array.from({ length: count }, sentence).join(' ');
  return Array.from({ length: count }, () => Array.from({ length: between(4, 7) }, sentence).join(' ')).join('\n\n');
}
