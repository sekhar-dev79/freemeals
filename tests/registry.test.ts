import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TOOLS, popularTools, relatedTools, toolLinks } from '@/lib/tools/registry';
import { nearlySame, search } from '@/lib/search';
import { RESOURCES } from '@/lib/resources/list';

describe('tool registry', () => {
  it('has a screen for every tool, and no extra ones', () => {
    const screens = [...readFileSync('components/tools/ToolRunner.tsx', 'utf8').matchAll(/^ {2}'([\w-]+)': dynamic/gm)].map((match) => match[1]);
    expect(screens.sort()).toEqual(TOOLS.map(({ id }) => id).sort());
  });
  it('gives every tool complete, unique content', () => {
    for (const key of ['id', 'name', 'description'] as const) expect(new Set(TOOLS.map((tool) => tool[key])).size).toBe(TOOLS.length);
    for (const { id, steps, faq, description } of TOOLS) {
      expect([id, steps.length >= 3 && steps.length <= 5, faq.length >= 3 && faq.length <= 5, description.length <= 160]).toEqual([id, true, true, true]);
    }
  });
  it('suggests three other tools', () => {
    for (const tool of TOOLS) {
      const related = relatedTools(tool);
      expect(new Set(related.map(({ id }) => id)).size).toBe(3);
      expect(related).not.toContain(tool);
    }
    expect(popularTools().every(Boolean)).toBe(true);
  });
  it('forgives one wrong letter and no more', () => {
    for (const [a, b] of [['merge', 'merg'], ['merge', 'mrege'], ['merge', 'marge'], ['merge', 'mergee'], ['a', 'a']] as const) expect([a, b, nearlySame(a, b)]).toEqual([a, b, true]);
    for (const [a, b] of [['merge', 'mr'], ['merge', 'mxrgx'], ['abc', 'cba']] as const) expect([a, b, nearlySame(a, b)]).toEqual([a, b, false]);
    expect(search(toolLinks(), 'qwerty')).toEqual([]);
  });
  it.each([['shrink photo', 'Compress image'], ['cgpa', 'CGPA to percentage'], ['wifi', 'QR code generator'], ['exif', 'Remove photo metadata'], ['merge', 'Merge PDF'], ['comprss imgae', 'Compress image'], ['calclator', 'Scientific calculator'], ['atendance', 'Attendance calculator']])('finds “%s”', (query, name) => expect(search(toolLinks(), query)[0]?.name).toBe(name));
});

it('resources are unique and use https', () => {
  expect(new Set(RESOURCES.map(({ url }) => url)).size).toBe(RESOURCES.length);
  for (const { url } of RESOURCES) expect(new URL(url).protocol).toBe('https:');
});
