import { expect, read, test } from './helpers';

test('search opens from anywhere and finds tools, resources and pages', async ({ page }) => {
  await page.goto('/about', { waitUntil: 'networkidle' });
  await page.keyboard.press('Control+k');
  const box = page.getByRole('combobox', { name: /Search tools/ });
  await box.fill('comprss imge');
  await expect(page.getByRole('option').first()).toHaveText(/Compress image/);
  await box.fill('openstax');
  await expect(page.getByRole('option').first()).toHaveText(/OpenStax/);
  await box.fill('guntur');
  await expect(page.getByRole('option', { name: /Look for meals in “guntur”/ })).toHaveAttribute('aria-selected', 'true');
  await box.fill('merge pdf');
  await expect(page.getByRole('option').first()).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/tools/pdf/merge');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.locator('h1').click();
  await page.keyboard.press('/');
  await expect(box).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(box).toBeHidden();
});

test('colours and brightness are remembered', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Colours and dark mode' }).click();
  await page.getByText('Peacock').click();
  await page.getByText('Light', { exact: true }).click();
  await expect(html).toHaveAttribute('data-palette', 'peacock');
  await expect(html).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(html).toHaveAttribute('data-palette', 'peacock');
  await expect(html).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Colours and dark mode' }).click();
  await expect(page.getByRole('radio', { name: 'Peacock' })).toBeChecked();
  await page.getByText('Device', { exact: true }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(html).toHaveAttribute('data-theme', 'light');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('radio', { name: 'Peacock' })).toBeHidden();
});

test('favourite tools are kept at the top of the list', async ({ page }) => {
  await page.goto('/tools/text/counter');
  const star = page.getByRole('button', { name: 'Favourite' });
  await star.click();
  await expect(star).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/tools/pdf/merge', { waitUntil: 'networkidle' });
  await page.goto('/tools');
  await expect(page.getByRole('region', { name: 'Your tools' }).getByRole('listitem')).toHaveText([/Word counter/, /Merge PDF/]);
});

test('a result can be carried into the next tool, and files can be pasted', async ({ page }) => {
  await page.goto('/tools/image/convert', { waitUntil: 'networkidle' });
  const data = (await read('e2e/fixtures/logo.png')).toString();
  await page.evaluate((bytes) => {
    const transfer = new DataTransfer();
    transfer.items.add(new File([new Uint8Array(bytes.split(',').map(Number))], 'pasted.png', { type: 'image/png' }));
    document.dispatchEvent(new ClipboardEvent('paste', { clipboardData: transfer, bubbles: true }));
  }, data);
  await expect(page.getByText('pasted.png')).toBeVisible();
  await page.getByRole('button', { name: 'Convert picture' }).click();
  await page.getByRole('group', { name: 'Carry on with this file' }).getByRole('button', { name: 'Make a PDF' }).click();
  await expect(page).toHaveURL('/tools/pdf/from-images');
  await expect(page.getByText('pasted.jpg')).toBeVisible();
  await page.getByRole('button', { name: 'Create PDF' }).click();
  await page.getByRole('button', { name: 'Compress', exact: true }).click();
  await expect(page).toHaveURL('/tools/pdf/compress');
  await expect(page.getByText('pictures.pdf')).toBeVisible();
  await page.goBack();
  await expect(page.getByText('Choose picture files')).toBeVisible(); // Handed over once only.
});

test('the index finds tools and explains when there are none', async ({ page }) => {
  await page.goto('/tools');
  await page.getByLabel('What do you need to do?').fill('exif');
  await expect(page.getByRole('main').getByRole('link', { name: /Remove photo metadata/ })).toBeVisible();
  await page.getByLabel('What do you need to do?').fill('zzzz');
  await expect(page.getByText('No tool matches “zzzz”.')).toBeVisible();
});
