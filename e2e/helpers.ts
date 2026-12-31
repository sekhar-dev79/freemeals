import { readFile } from 'node:fs/promises';
import { test as base, expect, type Page } from '@playwright/test';

export const fixture = (name: string) => `e2e/fixtures/${name}`;
export const read = async (path: string) => new Uint8Array(await readFile(path));

/** Every test fails if the page logs an error or sends anything out: tools must not upload files. */
export const test = base.extend<{ guard: void }>({
  guard: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on('request', (request) => {
        const url = new URL(request.url());
        if (url.protocol.startsWith('http') && (request.method() !== 'GET' || url.hostname !== 'localhost')) problems.push(`Sent ${request.method()} ${request.url()}`);
      });
      page.on('pageerror', (error) => problems.push(error.message));
      page.on('console', (message) => {
        // The Markdown preview refuses scripts, including the accessibility checker's own.
        if (message.type() === 'error' && !message.text().startsWith("Blocked script execution in 'about:srcdoc'")) problems.push(message.text());
      });
      await use();
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

export const pick = (page: Page, ...names: string[]) => page.locator('main input[type=file]').setInputFiles(names.map(fixture));

/** Presses the download button in the result and returns the file. */
export async function download(page: Page, button: string | RegExp = /^Download /): Promise<{ name: string; bytes: Uint8Array }> {
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('region', { name: 'Result' }).getByRole('button', { name: button }).first().click()]);
  return { name: file.suggestedFilename(), bytes: await read(await file.path()) };
}

/** Decodes a picture in the browser and reads some of its pixels. */
export const inspect = (page: Page, bytes: Uint8Array, type: string, points: [number, number][] = []) =>
  page.evaluate(
    async ({ data, type, points }) => {
      const image = await createImageBitmap(new Blob([new Uint8Array(data)], { type }));
      const canvas = new OffscreenCanvas(image.width, image.height);
      const context = canvas.getContext('2d')!;
      context.drawImage(image, 0, 0);
      return { width: image.width, height: image.height, pixels: points.map(([x, y]) => [...context.getImageData(x, y, 1, 1).data]) };
    },
    { data: [...bytes], type, points },
  );
