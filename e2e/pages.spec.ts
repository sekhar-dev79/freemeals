import AxeBuilder from '@axe-core/playwright';
import { TOOLS, CATEGORIES, toolHref } from '../lib/tools/registry';
import { expect, test } from './helpers';

const paths = ['/', '/tools', ...CATEGORIES.map((category) => `/tools/${category}`), ...TOOLS.map(toolHref), '/resources', '/contact', '/privacy', '/terms', '/about', '/food/about', '/food/add'];
for (const path of paths)
  test(`${path} is accessible and fits the screen`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('h1')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([]);
  });
