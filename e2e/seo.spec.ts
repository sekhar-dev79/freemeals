import { TOOLS, toolHref } from '../lib/tools/registry';
import { expect, inspect, test } from './helpers';

test('every page in the sitemap has its own title, description, address and sharing picture', async ({ page, request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const paths = [...sitemap.matchAll(/<loc>https:\/\/www\.freemeals\.site([^<]*)<\/loc>/g)].map((match) => match[1] || '/').filter((path) => !/^\/food\/[\da-f]{8}-/.test(path));
  expect(paths.length).toBeGreaterThan(TOOLS.length + 15);
  const seen = { title: new Set<string>(), description: new Set<string>() };
  for (const path of paths) {
    const response = await request.get(path);
    expect([path, response.status()]).toEqual([path, 200]);
    const html = await response.text();
    const find = (pattern: RegExp) => pattern.exec(html)?.[1] ?? '';
    const title = find(/<title>([^<]+)<\/title>/);
    const description = find(/<meta name="description" content="([^"]+)"/);
    expect([path, seen.title.has(title), seen.description.has(description), title.length > 5, description.length > 20]).toEqual([path, false, false, true, true]);
    seen.title.add(title);
    seen.description.add(description);
    expect(find(/<link rel="canonical" href="https:\/\/www\.freemeals\.site([^"]*)"/) || '/').toBe(path);
    expect(find(/<meta property="og:image" content="([^"]+)"/)).toMatch(/^https:\/\/www\.freemeals\.site\/og/);
  }
  const og = await request.get('/og/tools/pdf/merge');
  await page.goto('/about');
  const picture = await inspect(page, new Uint8Array(await og.body()), 'image/png', [[10, 10]]);
  expect(picture).toEqual({ width: 1200, height: 630, pixels: [[31, 85, 201, 255]] });
});

test('structured data is valid, and robots are kept out of admin', async ({ page, request }) => {
  await page.goto(toolHref(TOOLS[0]!));
  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(data['@graph'].map((item: { '@type': string }) => item['@type'])).toEqual(['WebApplication', 'FAQPage', 'BreadcrumbList']);
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Disallow: /admin');
  expect(robots).toContain('Sitemap: https://www.freemeals.site/sitemap.xml');
});
