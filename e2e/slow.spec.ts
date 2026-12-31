import { download, expect, pick, test } from './helpers';

test('a file chosen before the page has finished loading is not lost', async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => { release = resolve; });
  await page.route('**/*.js', async (route) => { await held; await route.continue(); });
  await page.goto('/tools/image/convert', { waitUntil: 'commit' });
  await pick(page, 'logo.png');
  release();
  await page.getByRole('button', { name: 'Convert picture' }).click();
  expect((await download(page)).name).toBe('logo.jpg');
});
