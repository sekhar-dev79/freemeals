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

test('a quick Enter in the search waits for the list instead of going to the wrong place', async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => { release = resolve; });
  await page.route('**/search-index.json', async (route) => { await held; await route.continue(); });
  await page.goto('/about', { waitUntil: 'networkidle' });
  await page.keyboard.press('Control+k');
  await page.getByRole('combobox').fill('merge pdf');
  await expect(page.getByText('Loading…')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/about');
  release();
  await expect(page.getByRole('option').first()).toHaveText(/Merge PDF/);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/tools/pdf/merge');
});
