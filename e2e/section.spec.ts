import { expect, test } from './helpers';

test('the command palette opens with the keyboard and goes to a tool', async ({ page }) => {
  await page.goto('/tools');
  await page.keyboard.press('Control+k');
  await page.getByRole('combobox', { name: 'Search tools' }).fill('jpg pdf');
  await expect(page.getByRole('option').first()).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/tools\/pdf\/(from-images|to-images)$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('the index finds tools and explains when there are none', async ({ page }) => {
  await page.goto('/tools');
  await page.getByLabel('What do you need to do?').fill('exif');
  await expect(page.getByRole('main').getByRole('link', { name: /Remove photo metadata/ })).toBeVisible();
  await page.getByLabel('What do you need to do?').fill('zzzz');
  await expect(page.getByText('No tool matches “zzzz”.')).toBeVisible();
});
