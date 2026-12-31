import { unzipSync } from 'fflate';
import { PDFDocument } from 'pdf-lib';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { download, expect, inspect, pick, read, fixture, test } from './helpers';

/** The text on each page, which shows both the order and that text survived. */
async function pageTexts(bytes: Uint8Array): Promise<string[]> {
  const pdf = await getDocument({ data: bytes.slice(), verbosity: 0 }).promise;
  const texts = [];
  for (let i = 1; i <= pdf.numPages; i++) texts.push((await (await pdf.getPage(i)).getTextContent()).items.map((item) => ('str' in item ? item.str : '')).join(' '));
  return texts;
}
const numbers = async (bytes: Uint8Array) => (await pageTexts(bytes)).map((text) => Number(/Page number (\d)/.exec(text)?.[1] ?? 0));

test('merge joins files in the chosen order', async ({ page }) => {
  await page.goto('/tools/pdf/merge');
  await pick(page, 'notes.pdf', 'scan.pdf');
  await page.getByRole('button', { name: 'Move scan.pdf up' }).click();
  await page.getByRole('button', { name: 'Merge 2 PDFs' }).click();
  const { name, bytes } = await download(page);
  expect(name).toBe('merged.pdf');
  expect(await numbers(bytes)).toEqual([0, 0, 1, 2, 3, 4, 5]);
  await page.getByRole('button', { name: 'Start over' }).click();
  await expect(page.getByText('Choose PDF files')).toBeVisible();
});

test('split takes out ranges, and explains a wrong one', async ({ page }) => {
  await page.goto('/tools/pdf/split');
  await pick(page, 'notes.pdf');
  await page.getByLabel('Pages', { exact: true }).fill('2-9');
  await page.getByRole('button', { name: 'Split PDF' }).click();
  await expect(page.getByText('Page 9 doesn’t exist. This PDF has 5 pages.')).toBeVisible();
  await page.getByLabel('Pages', { exact: true }).fill('4-, 1');
  await page.getByRole('button', { name: 'Split PDF' }).click();
  expect(await numbers((await download(page)).bytes)).toEqual([4, 5, 1]);
  await page.getByLabel('Every page as its own file').check();
  await page.getByRole('button', { name: 'Split PDF' }).click();
  const zip = await download(page, 'Download all as ZIP');
  const files = unzipSync(zip.bytes);
  expect(Object.keys(files)).toEqual([1, 2, 3, 4, 5].map((n) => `notes-page-${n}.pdf`));
  expect(await numbers(files['notes-page-3.pdf']!)).toEqual([3]);
});

test('compress shrinks a scan and keeps every page', async ({ page }) => {
  await page.goto('/tools/pdf/compress');
  await pick(page, 'scan.pdf');
  await page.getByRole('button', { name: 'Compress PDF' }).click();
  const { bytes } = await download(page);
  expect(bytes.length).toBeLessThan((await read(fixture('scan.pdf'))).length * 0.7);
  const pdf = await PDFDocument.load(bytes);
  expect(pdf.getPageCount()).toBe(2);
});

test('compress says so when there is nothing to gain', async ({ page }) => {
  const compress = async () => {
    await page.getByLabel('Strong, smallest file').check();
    await page.getByRole('button', { name: 'Compress PDF' }).click();
  };
  await page.goto('/tools/pdf/compress');
  await pick(page, 'notes.pdf');
  await compress();
  const { name, bytes } = await download(page);
  expect(await numbers(bytes)).toEqual([1, 2, 3, 4, 5]);
  await page.getByRole('button', { name: 'Start over' }).click();
  await page.locator('main input[type=file]').setInputFiles({ name, mimeType: 'application/pdf', buffer: Buffer.from(bytes) });
  await compress();
  await expect(page.getByRole('heading', { name: 'This PDF is already small' })).toBeVisible();
});

test('PDF to images draws every page', async ({ page }) => {
  await page.goto('/tools/pdf/to-images');
  await pick(page, 'notes.pdf');
  await page.getByLabel('PNG').check();
  await page.getByRole('button', { name: 'Convert to pictures' }).click();
  const files = unzipSync((await download(page, 'Download all as ZIP')).bytes);
  expect(Object.keys(files)).toHaveLength(5);
  // The logo on page 2 is blue. A4 at 150 dpi is 1240 by 1754.
  const picture = await inspect(page, files['notes-2.png']!, 'image/png', [[5, 5]]);
  expect(Math.abs(picture.width - 1240)).toBeLessThanOrEqual(2);
  expect(picture.pixels[0]).toEqual([255, 255, 255, 255]);
});

test('images to PDF makes one page each, and turns sideways photos', async ({ page }) => {
  await page.goto('/tools/pdf/from-images');
  await pick(page, 'photo.jpg', 'logo.png', 'photo.webp');
  await page.getByLabel('Same as each picture').check();
  await page.getByLabel('Border').selectOption('None');
  await page.getByRole('button', { name: 'Create PDF' }).click();
  const pdf = await PDFDocument.load((await download(page)).bytes);
  const sizes = pdf.getPages().map((p) => [p.getWidth(), p.getHeight()]);
  expect(sizes[0]).toEqual([450, 600]); // 1200 by 900, stored sideways.
  expect(sizes[1]).toEqual([200, 150]);
  expect(sizes).toHaveLength(3);
});

test('rotate changes only the chosen pages', async ({ page }) => {
  await page.goto('/tools/pdf/rotate');
  await pick(page, 'notes.pdf');
  await page.getByRole('button', { name: 'Turn page 2 right' }).click();
  await page.getByRole('button', { name: 'Turn page 4 left' }).click();
  await page.getByRole('button', { name: 'Save PDF' }).click();
  const pdf = await PDFDocument.load((await download(page)).bytes);
  expect(pdf.getPages().map((p) => p.getRotation().angle)).toEqual([0, 90, 0, 270, 0]);
});

test('reorder moves and removes pages with the keyboard', async ({ page }) => {
  await page.goto('/tools/pdf/reorder');
  await pick(page, 'notes.pdf');
  await page.getByRole('button', { name: 'Move page 1 later' }).press('Enter');
  await page.getByRole('button', { name: 'Remove page 3' }).press('Enter');
  await page.getByRole('button', { name: 'Remove page 5' }).press('Enter');
  await page.getByRole('button', { name: 'Put back page 3' }).press('Enter');
  await page.getByRole('button', { name: 'Save PDF' }).click();
  expect(await numbers((await download(page)).bytes)).toEqual([2, 1, 4, 3]);
});

test('a file that isn’t a PDF gets a clear message', async ({ page }) => {
  await page.goto('/tools/pdf/merge');
  await pick(page, 'photo.jpg');
  await expect(page.getByText('“photo.jpg” isn’t a PDF file this tool can use.')).toBeVisible();
});

test('damaged and locked PDFs get a clear message', async ({ page }) => {
  const upload = (buffer: Buffer) => page.locator('main input[type=file]').setInputFiles({ name: 'odd.pdf', mimeType: 'application/pdf', buffer });
  await page.goto('/tools/pdf/compress');
  await upload(Buffer.from('%PDF-1.7 not really'));
  await page.getByRole('button', { name: 'Compress PDF' }).click();
  await expect(page.getByText('It may be damaged, or not a PDF.')).toBeVisible();
  await page.goto('/tools/pdf/split');
  await upload(Buffer.from(await read(fixture('locked.pdf'))));
  await expect(page.getByText('This PDF is locked with a password.')).toBeVisible();
});
