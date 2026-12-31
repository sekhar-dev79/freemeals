import { describe, expect, it } from 'vitest';
import { FIXED, ON_ACCENT, THEMES } from '@/lib/themes';

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: string, b: string) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light! + 0.05) / (dark! + 0.05);
};
/** How different two colours look, in the OKLab colour space. */
const distance = (a: string, b: string) => {
  const lab = (hex: string) => {
    const [r, g, b_] = [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [number, number, number];
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459075 * b_);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b_);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b_);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  const [p, q] = [lab(a), lab(b)];
  return Math.hypot(...p.map((value, i) => value - q[i]!));
};

describe.each(Object.entries(THEMES))('%s', (name, theme) => {
  describe.each([['light', 0], ['dark', 1]] as const)('%s', (_mode, at) => {
    const backgrounds = [theme.bg[at], theme.surface[at], theme.sunken[at], theme['food-soft'][at], theme['tools-soft'][at], theme['resources-soft'][at]];
    const text = name === 'ink' ? 7 : 4.5;
    it('has readable text on every background', () => {
      for (const background of backgrounds) {
        expect([background, contrast(theme.ink[at], background)]).toEqual([background, expect.toSatisfy((ratio: number) => ratio >= 7)]);
        for (const colour of [theme.muted[at], FIXED.good[at], FIXED.bad[at]]) expect([colour, background, contrast(colour, background) >= 4.5]).toEqual([colour, background, true]);
      }
    });
    it.each(['food', 'tools', 'resources'] as const)('has a readable %s colour, as text and behind it', (section) => {
      const accent = theme[section][at];
      for (const background of [theme.bg[at], theme.surface[at], theme.sunken[at], theme[`${section}-soft`][at]]) expect([accent, background, contrast(accent, background) >= text]).toEqual([accent, background, true]);
      expect(contrast(ON_ACCENT[at], accent)).toBeGreaterThanOrEqual(text);
    });
    it('has visible control edges', () => {
      for (const background of [theme.bg[at], theme.surface[at]]) expect(contrast(theme['control-line'][at], background)).toBeGreaterThanOrEqual(3);
    });
    it('keeps the sections apart', () => {
      for (const [a, b] of [['food', 'tools'], ['tools', 'resources'], ['food', 'resources']] as const) expect([a, b, distance(theme[a][at], theme[b][at]) > 0.1]).toEqual([a, b, true]);
    });
  });
});
it('has clear error boxes', () => { for (const at of [0, 1] as const) expect(contrast(FIXED.bad[at], FIXED['bad-soft'][at])).toBeGreaterThanOrEqual(4.5); });
