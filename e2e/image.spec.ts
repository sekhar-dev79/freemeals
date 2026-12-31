import { unzipSync } from 'fflate';
import { removeMetadata } from '../lib/processing/metadata';
import { download, expect, inspect, pick, test } from './helpers';

test('compress fits a size limit', async ({ page }) => {
  await page.goto('/tools/image/compress');
  await pick(page, 'photo.jpg');
  await page.getByLabel('Fit a size limit').check();
  await page.getByLabel('Largest size').fill('40');
  await expect(page.getByRole('region', { name: 'Result' }).getByText(/^(3\d|40) KB$/)).toBeVisible();
  const { name, bytes } = await download(page);
  expect(name).toBe('photo-smaller.jpg');
  expect(bytes.length).toBeLessThanOrEqual(40_000);
  const picture = await inspect(page, bytes, 'image/jpeg');
  expect(picture.width).toBeLessThan(picture.height); // Turned the right way up.
});

test('compress follows the quality slider and format', async ({ page }) => {
  await page.goto('/tools/image/compress');
  await pick(page, 'photo.jpg');
  await page.getByLabel(/^Quality/).fill('30');
  await page.getByLabel('Save as').selectOption('webp');
  await expect(page.getByRole('button', { name: /photo-smaller\.webp/ })).toBeVisible();
  const { bytes } = await download(page);
  expect(new TextDecoder().decode(bytes.slice(8, 12))).toBe('WEBP');
});

test('resize gives the exact size and keeps transparency', async ({ page }) => {
  await page.goto('/tools/image/resize');
  await pick(page, 'logo.png');
  await page.getByLabel(/^Width/).fill('200');
  await expect(page.getByLabel(/^Height/)).toHaveValue('150');
  await page.getByRole('button', { name: 'Resize' }).click();
  const { name, bytes } = await download(page);
  expect(name).toBe('logo-200x150.png');
  const picture = await inspect(page, bytes, 'image/png', [[2, 2], [100, 75]]);
  expect([picture.width, picture.height]).toEqual([200, 150]);
  expect(picture.pixels[0]![3]).toBe(0);
  expect(picture.pixels[1]).toEqual([31, 85, 201, 255]);
});

test('crop keeps the chosen part, moved by keyboard and by dragging', async ({ page }) => {
  await page.goto('/tools/image/crop');
  await pick(page, 'logo.png');
  await page.getByLabel('Shape').selectOption('Square (1:1)');
  await page.getByLabel('Width').fill('100');
  await expect(page.getByLabel('Height')).toHaveValue('100');
  const left = Number(await page.getByLabel('From left').inputValue());
  await page.getByRole('group', { name: /Area to keep/ }).press('ArrowRight');
  await expect(page.getByLabel('From left')).toHaveValue(String(left + 10));
  const box = (await page.getByRole('group', { name: /Area to keep/ }).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - 1000, box.y + box.height / 2 - 1000);
  await page.mouse.up();
  await expect(page.getByLabel('From left')).toHaveValue('0');
  await page.getByLabel('From left').fill('150');
  await page.getByLabel('From top').fill('100');
  await page.getByRole('button', { name: 'Crop picture' }).click();
  const picture = await inspect(page, (await download(page)).bytes, 'image/png', [[0, 0], [99, 99]]);
  expect([picture.width, picture.height]).toEqual([100, 100]);
  expect(picture.pixels).toEqual([[31, 85, 201, 255], [31, 85, 201, 255]]);
});

for (const [label, type, extension] of [['JPG', 'image/jpeg', 'jpg'], ['PNG', 'image/png', 'png'], ['WebP', 'image/webp', 'webp'], ['AVIF', 'image/avif', 'avif']] as const)
  test(`convert writes real ${label} files`, async ({ page }) => {
    await page.goto('/tools/image/convert');
    await pick(page, 'logo.png', 'photo.webp');
    await page.getByLabel(label, { exact: true }).check();
    await page.getByRole('button', { name: 'Convert 2 pictures' }).click();
    const files = unzipSync((await download(page, 'Download all as ZIP')).bytes);
    expect(Object.keys(files)).toEqual([`logo.${extension}`, `photo.${extension}`]);
    const start = String.fromCharCode(...files[`logo.${extension}`]!.slice(0, 16));
    expect(start).toContain({ jpg: '\xff\xd8\xff', png: 'PNG', webp: 'WEBP', avif: 'ftypavif' }[extension]);
    const picture = await inspect(page, files[`logo.${extension}`]!, type, [[2, 2]]);
    expect([picture.width, picture.height]).toEqual([400, 300]);
    if (extension === 'jpg') expect(picture.pixels[0]).toEqual([255, 255, 255, 255]);
    else expect(picture.pixels[0]![3]).toBeLessThan(10);
  });

test('metadata removal reports what it found and leaves nothing behind', async ({ page }) => {
  await page.goto('/tools/image/remove-metadata');
  await pick(page, 'photo.jpg', 'logo.png', 'photo.webp');
  await expect(page.getByText(/photo-clean\.jpg.*removed.*GPS location/)).toBeVisible();
  await expect(page.getByText(/logo-clean\.png.*removed text notes/)).toBeVisible();
  const files = unzipSync((await download(page, 'Download all as ZIP')).bytes);
  for (const bytes of Object.values(files)) {
    expect(removeMetadata(bytes).found).toEqual([]);
    expect(Buffer.from(bytes).toString('latin1')).not.toMatch(/TestCam|secret comment|Someone Private/);
  }
  const picture = await inspect(page, files['photo-clean.jpg']!, 'image/jpeg');
  expect([picture.width, picture.height]).toEqual([900, 1200]); // Still the right way up.
});
