import { expect, test } from './helpers';

test('word counter', async ({ page }) => {
  await page.goto('/tools/text/counter');
  await page.getByLabel('Your text').fill('Hello well-known world. How are you?\n\nఅన్నదానం today!');
  const stat = (name: string) => page.locator('.stats > div', { has: page.getByText(name, { exact: true }) }).locator('dd');
  await expect(stat('Words')).toHaveText('8');
  await expect(stat('Sentences')).toHaveText('3');
  await expect(stat('Paragraphs')).toHaveText('2');
  await page.getByLabel('Word limit').fill('5');
  await expect(page.getByText('3 words over the limit.')).toBeVisible();
});

test('case converter', async ({ page }) => {
  await page.goto('/tools/text/case');
  await page.getByLabel('Your text').fill('the lord of the rings');
  await page.getByLabel('Title Case').check();
  await expect(page.getByLabel('Result')).toHaveValue('The Lord of the Rings');
});

test('duplicate lines', async ({ page }) => {
  await page.goto('/tools/text/duplicate-lines');
  await page.getByLabel('Your list').fill('apple\nBanana\n apple \nbanana\ncherry');
  await expect(page.getByLabel('Clean list')).toHaveValue('apple\nBanana\ncherry');
  await expect(page.getByText('2 lines removed.')).toBeVisible();
});

test('find and replace, with patterns and a runaway pattern', async ({ page }) => {
  await page.goto('/tools/text/find-replace');
  await page.getByLabel('Your text').fill('Call 98765 or 12345. Cost: $1');
  await page.getByLabel('Find', { exact: true }).fill('$1');
  await page.getByLabel('Replace with').fill('$2');
  await expect(page.getByLabel('Result')).toHaveValue('Call 98765 or 12345. Cost: $2');
  await page.getByLabel(/Use pattern matching/).check();
  await page.getByLabel('Find this pattern').fill('(\\d{2})\\d{3}');
  await page.getByLabel('Replace with').fill('$1xxx');
  await expect(page.getByLabel('Result')).toHaveValue('Call 98xxx or 12xxx. Cost: $1');
  await page.getByLabel('Your text').fill('a'.repeat(40) + '!');
  await page.getByLabel('Find this pattern').fill('(a+)+$');
  await expect(page.getByText('This took too long, so we stopped it.')).toBeVisible();
  await page.getByLabel('Find this pattern').fill('(');
  await expect(page.getByText(/That pattern isn’t valid/)).toBeVisible();
});

test('lorem ipsum', async ({ page }) => {
  await page.goto('/tools/text/lorem-ipsum');
  await page.getByLabel('Words').check();
  await page.getByLabel('How many?').fill('25');
  await page.getByRole('button', { name: 'Create text' }).click();
  const text = await page.getByLabel('Filler text').inputValue();
  expect(text.split(' ')).toHaveLength(25);
  expect(text).toMatch(/^Lorem ipsum dolor sit amet/);
});
