import { ToolError } from './errors';

const sortKeys = (value: unknown): unknown =>
  Array.isArray(value) ? value.map(sortKeys)
  : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, inner]) => [key, sortKeys(inner)]))
  : value;

/** Finds where a JSON text first goes wrong. Browsers word this differently, so it is worked out here. */
export function jsonErrorAt(text: string): number {
  let at = 0;
  const fail = () => { throw at; };
  const space = () => { while (/[ \t\r\n]/.test(text[at] ?? '')) at++; };
  const literal = (pattern: RegExp) => {
    pattern.lastIndex = at;
    const match = pattern.exec(text);
    if (!match) fail();
    at += match![0].length;
  };
  const string = () => {
    if (text[at] !== '"') fail();
    at++;
    while (text[at] !== '"') {
      if (at >= text.length || text[at]! < ' ') fail();
      if (text[at] === '\\') { at++; literal(/["\\/bfnrt]|u[\da-f]{4}/iy); } else at++;
    }
    at++;
  };
  const group = (close: string, item: () => void) => {
    at++;
    space();
    if (text[at] === close) return at++;
    for (;;) {
      item();
      space();
      if (text[at] === close) return at++;
      if (text[at] !== ',') fail();
      at++;
      space();
    }
  };
  const value = (): unknown => {
    space();
    if (text[at] === '{') return group('}', () => { space(); string(); space(); if (text[at] !== ':') fail(); at++; value(); });
    if (text[at] === '[') return group(']', value);
    if (text[at] === '"') return string();
    return literal(/-?(0|[1-9]\d*)(\.\d+)?(e[+-]?\d+)?|true|false|null/iy);
  };
  try {
    value();
    space();
    return at;
  } catch (position) {
    return typeof position === 'number' ? position : 0;
  }
}

export function formatJson(text: string, { indent, sort }: { indent: number | '\t'; sort: boolean }): string {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    const at = jsonErrorAt(text);
    const before = text.slice(0, at).split('\n');
    const found = text[at];
    const hint = found === undefined ? 'The text ends too soon. A bracket or quote may not be closed.'
      : found === "'" ? 'JSON needs double quotes, not single ones.'
      : /[}\]]/.test(found) && /,\s*$/.test(text.slice(0, at)) ? 'Remove the comma before this bracket.'
      : `“${found}” isn’t expected here.`;
    throw new ToolError(`Line ${before.length}, column ${before.at(-1)!.length + 1}: ${hint}`);
  }
  return JSON.stringify(sort ? sortKeys(data) : data, null, indent);
}

export function encodeBase64(bytes: Uint8Array, urlSafe = false): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  const text = btoa(binary);
  return urlSafe ? text.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : text;
}
export function decodeBase64(text: string): Uint8Array<ArrayBuffer> {
  const clean = text.replace(/^data:[^,]*,/, '').replace(/\s/g, '').replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '');
  try {
    return Uint8Array.from(atob(clean), (character) => character.charCodeAt(0));
  } catch {
    throw new ToolError('That isn’t valid Base64. It should only have letters, numbers, +, / and =.');
  }
}
export function bytesToText(bytes: Uint8Array): string | undefined {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return undefined;
  }
}

/** A fair random whole number below `limit`, from the browser's secure source. */
export function randomBelow(limit: number, source: (array: Uint32Array<ArrayBuffer>) => unknown = (array) => crypto.getRandomValues(array)): number {
  // Two 32-bit draws give 53 usable bits. Values past the last whole multiple are drawn again, so none is favoured.
  const range = 2 ** 53;
  const cutoff = range - (range % limit);
  const draw = new Uint32Array(2);
  for (;;) {
    source(draw);
    const value = (draw[0]! & 0x1fffff) * 2 ** 32 + draw[1]!;
    if (value < cutoff) return value % limit;
  }
}
const pickFrom = <T,>(items: ArrayLike<T>): T => items[randomBelow(items.length)]!;
function shuffle<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = randomBelow(i + 1);
    [items[i], items[j]] = [items[j]!, items[i]!];
  }
  return items;
}

export const CHARACTERS = { lower: 'abcdefghijklmnopqrstuvwxyz', upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', digits: '0123456789', symbols: '!@#$%^&*()-_=+[]{};:,.?/' } as const;
export type CharacterSet = keyof typeof CHARACTERS;
export function createPassword(length: number, sets: CharacterSet[], skipSimilar: boolean): { password: string; bits: number } {
  const pools = sets.map((set) => [...CHARACTERS[set]].filter((c) => !skipSimilar || !'Il1O0o'.includes(c)));
  const all = pools.flat();
  // One from each set, so sites that insist on a digit or symbol accept it.
  const characters = [...pools.map((pool) => pickFrom(pool)), ...Array.from({ length: length - pools.length }, () => pickFrom(all))];
  return { password: shuffle(characters).join(''), bits: Math.floor(length * Math.log2(all.length)) };
}
export function randomNumbers(min: number, max: number, count: number, unique: boolean): number[] {
  const size = max - min + 1;
  if (!unique) return Array.from({ length: count }, () => min + randomBelow(size));
  if (count > size) throw new ToolError(`There are only ${size.toLocaleString('en-IN')} different numbers in that range.`);
  const chosen = new Set<number>();
  // Picks without repeats, and without building a huge list (Floyd's method).
  for (let top = size - count; top < size; top++) {
    const value = randomBelow(top + 1);
    chosen.add(chosen.has(value) ? top : value);
  }
  return shuffle([...chosen]).map((value) => value + min);
}
