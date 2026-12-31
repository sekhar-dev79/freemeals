import { strFromU8 } from 'fflate';
import type { Page } from '@playwright/test';
import { download, expect, pick, read, test } from './helpers';

test.use({ launchOptions: { args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] } });

/** Decodes audio and measures its length, pitch and loudness in each half. */
const listen = (page: Page, bytes: Uint8Array) =>
  page.evaluate(async (data) => {
    const audio = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(new Uint8Array(data).buffer);
    const samples = audio.getChannelData(0);
    const loudness = (from: number, to: number) => {
      const part = samples.subarray(Math.floor(samples.length * from), Math.floor(samples.length * to));
      return Math.sqrt(part.reduce((sum, value) => sum + value * value, 0) / part.length);
    };
    let crossings = 0;
    const middle = samples.subarray(Math.floor(samples.length * 0.6), Math.floor(samples.length * 0.9));
    for (let i = 1; i < middle.length; i++) if (middle[i - 1]! < 0 && middle[i]! >= 0) crossings++;
    return { duration: audio.duration, pitch: crossings / (middle.length / 44100), quiet: loudness(0.1, 0.4), loud: loudness(0.6, 0.9) };
  }, [...bytes]);

const videoLength = (page: Page, bytes: Uint8Array) =>
  page.evaluate(async (data) => {
    const video = document.createElement('video');
    video.src = URL.createObjectURL(new Blob([new Uint8Array(data)]));
    await new Promise((resolve, reject) => { video.onloadedmetadata = resolve; video.onerror = reject; });
    return video.duration;
  }, [...bytes]);

test('audio converter writes real files in each format', async ({ page }) => {
  await page.goto('/tools/audio/convert');
  await pick(page, 'tone.mp3');
  for (const [label, signature] of [['WAV', 'RIFF'], ['OGG', 'OggS'], ['M4A', 'ftyp'], ['MP3', 'ID3']] as const) {
    await page.getByLabel(label, { exact: true }).check();
    await page.getByRole('button', { name: 'Convert file' }).click();
    const { name, bytes } = await download(page);
    expect(name).toBe(`tone.${label.toLowerCase()}`);
    expect(strFromU8(bytes.slice(0, 12), true)).toContain(signature);
    if (label === 'WAV') {
      const sound = await listen(page, bytes);
      expect(sound.duration).toBeCloseTo(6, 0);
      expect(Math.abs(sound.pitch - 440)).toBeLessThan(5);
    }
  }
});

test('audio trimmer keeps only the chosen part', async ({ page }) => {
  await page.goto('/tools/audio/trim');
  await pick(page, 'tone.mp3');
  await page.getByLabel('Start at').fill('0:01.5');
  await page.getByLabel('End at').fill('9:99');
  await expect(page.getByText(/Write it like 1:05, up to 0:06/)).toBeVisible();
  await page.getByLabel('End at').fill('4');
  await expect(page.getByText('Keeping 0:02.5')).toBeVisible();
  await page.getByRole('button', { name: 'Trim audio' }).click();
  const { name, bytes } = await download(page);
  expect(name).toBe('tone-trimmed.mp3');
  expect(Math.abs((await listen(page, bytes)).duration - 2.5)).toBeLessThan(0.15);
});

test('volume normaliser narrows the gap between quiet and loud', async ({ page }) => {
  await page.goto('/tools/audio/normalise');
  await pick(page, 'tone.mp3');
  await page.getByRole('button', { name: 'Even out the volume' }).click();
  const before = await listen(page, await read('e2e/fixtures/tone.mp3'));
  const after = await listen(page, (await download(page)).bytes);
  expect(before.loud / before.quiet).toBeGreaterThan(8);
  expect(after.loud / after.quiet).toBeLessThan(before.loud / before.quiet / 2);
});

test('speed changer keeps the pitch', async ({ page }) => {
  await page.goto('/tools/audio/speed');
  await pick(page, 'tone.mp3');
  await page.getByLabel(/^Speed/).fill('1.5');
  await page.getByRole('button', { name: 'Change the speed' }).click();
  const { name, bytes } = await download(page);
  expect(name).toBe('tone-1.5x.mp3');
  const sound = await listen(page, bytes);
  expect(Math.abs(sound.duration - 4)).toBeLessThan(0.15);
  expect(Math.abs(sound.pitch - 440)).toBeLessThan(6);
});

test('recorder records, pauses and makes an MP3', async ({ page }) => {
  await page.goto('/tools/audio/recorder');
  await page.getByRole('button', { name: 'Record' }).click();
  await expect(page.getByRole('timer')).toHaveText('0:02');
  await page.getByRole('button', { name: 'Pause' }).click();
  await expect(page.getByText('Paused')).toBeVisible();
  await page.getByRole('button', { name: 'Carry on' }).click();
  await page.getByRole('button', { name: 'Stop' }).click();
  await expect(page.getByLabel('Your recording')).toBeVisible();
  await page.getByRole('button', { name: 'Make it an MP3' }).click();
  await expect(page.getByRole('button', { name: /recording\.mp3/ })).toBeVisible();
  const sound = await listen(page, (await download(page)).bytes);
  expect(sound.duration).toBeGreaterThan(1.5);
  expect(sound.duration).toBeLessThan(5);
});

test('metronome and tone generator', async ({ page }) => {
  await page.goto('/tools/audio/metronome');
  await page.getByLabel('Exact tempo').fill('240');
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.locator('.beats [data-on=true]')).toBeVisible();
  await page.getByRole('button', { name: 'Stop' }).click();
  await expect(page.locator('.beats [data-on=true]')).toHaveCount(0);
  await page.goto('/tools/audio/tone-generator');
  await page.getByLabel(/^Frequency/).fill('261.6');
  await expect(page.getByText('Nearest note: C4')).toBeVisible();
  await page.getByRole('button', { name: 'Play' }).click();
  await page.getByRole('button', { name: 'Stop' }).click();
  await page.getByLabel(/^Frequency/).fill('5');
  await expect(page.getByRole('button', { name: 'Play' })).toBeDisabled();
});

test('video to MP3, and a video with no sound', async ({ page }) => {
  await page.goto('/tools/video/extract-audio');
  await pick(page, 'clip.webm');
  await page.getByRole('button', { name: 'Get the audio' }).click();
  const sound = await listen(page, (await download(page)).bytes);
  expect(sound.duration).toBeCloseTo(6, 0);
  expect(Math.abs(sound.pitch - 330)).toBeLessThan(5);
  await page.getByRole('button', { name: 'Start over' }).click();
  await pick(page, 'silent.webm');
  await page.getByRole('button', { name: 'Get the audio' }).click();
  await expect(page.getByText('There is no sound in this file.')).toBeVisible();
});

test('video trimmer, fast and exact', async ({ page }) => {
  await page.goto('/tools/video/trim');
  await pick(page, 'clip.webm');
  await page.getByLabel('Start at').fill('2');
  await page.getByLabel('End at').fill('4');
  await page.getByRole('button', { name: 'Trim video' }).click();
  const fast = await download(page);
  expect(fast.name).toBe('clip-trimmed.webm');
  const length = await videoLength(page, fast.bytes);
  expect(length).toBeGreaterThan(1.8);
  expect(length).toBeLessThan(3.3);
  await page.getByLabel('Exact, slower').check();
  await page.getByRole('button', { name: 'Trim video' }).click();
  const exact = await download(page);
  expect(exact.name).toBe('clip-trimmed.mp4');
  expect(strFromU8(exact.bytes.slice(4, 8), true)).toBe('ftyp');
  await test.info().attach('exact.mp4', { body: Buffer.from(exact.bytes), contentType: 'video/mp4' });
});

test('video to GIF', async ({ page }) => {
  await page.goto('/tools/video/gif');
  await pick(page, 'clip.webm');
  await page.getByLabel('End at').fill('1');
  await page.getByLabel('Width').selectOption('240');
  await page.getByRole('button', { name: 'Create GIF' }).click();
  const { bytes } = await download(page);
  expect(strFromU8(bytes.slice(0, 6), true)).toBe('GIF89a');
  expect([bytes[6]! + bytes[7]! * 256, bytes[8]! + bytes[9]! * 256]).toEqual([240, 180]);
  expect(strFromU8(bytes, true).split('\x00\x21\xf9\x04').length).toBeGreaterThan(8); // About 12 frames.
});

test('Markdown is laid out, made safe and printed', async ({ page }) => {
  await page.goto('/tools/documents/markdown-to-pdf');
  await page.getByLabel('Markdown', { exact: true }).fill('# నివేదిక\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\n<script>parent.hacked = 1</script><b onclick="x()">bold</b>\n\n[bad link](javascript:alert(1)) <img src="data:," onerror="parent.hacked = 1"> <a href="JaVaScript:alert(1)">worse</a>');
  const paper = page.frameLocator('iframe');
  await expect(paper.getByRole('heading', { name: 'నివేదిక' })).toBeVisible();
  await expect(paper.getByRole('cell', { name: '2' })).toBeVisible();
  await expect(paper.getByText('worse')).toBeVisible();
  const unsafe = await paper.locator('body').evaluate((body) => [...body.querySelectorAll('*')].filter((element) => element.tagName === 'SCRIPT' || [...element.attributes].some(({ name, value }) => name.startsWith('on') || /^\s*javascript:/i.test(value))).length);
  expect(unsafe).toBe(0);
  expect(await page.evaluate(() => 'hacked' in window)).toBe(false);
  await page.evaluate(() => { const inner = document.querySelector('iframe')!.contentWindow!; inner.print = () => { document.body.dataset.printed = 'yes'; }; });
  await page.getByRole('button', { name: 'Save as PDF' }).click();
  await expect(page.locator('body[data-printed=yes]')).toBeAttached();
});

test('CSV and JSON', async ({ page }) => {
  await page.goto('/tools/documents/csv-json');
  await page.getByLabel(/^CSV, with headings/).fill('name,code\nఆశ,007');
  await expect(page.getByLabel('Result')).toHaveValue(JSON.stringify([{ name: 'ఆశ', code: '007' }], null, 2));
  await page.getByLabel('JSON to CSV').check();
  await page.getByRole('textbox', { name: 'JSON', exact: true }).fill('[{"name":"ఆశ","at":{"city":"Guntur"}}]');
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download CSV' }).click()]);
  expect(Buffer.from(await read(await file.path())).toString()).toBe('\uFEFFname,at.city\r\nఆశ,Guntur');
});

test('CSV cleaner', async ({ page }) => {
  await page.goto('/tools/documents/csv-cleaner');
  await page.locator('main input[type=file]').setInputFiles({ name: 'list.csv', mimeType: 'text/csv', buffer: Buffer.from('Name,City\n Asha ,Guntur\n,\nAsha,Guntur\n') });
  await expect(page.getByText('Changes: 1 cell with extra spaces tidied, 1 empty row removed, 1 repeated row removed.')).toBeVisible();
  const { name, bytes } = await download(page);
  expect(name).toBe('list-clean.csv');
  expect(Buffer.from(bytes).toString()).toBe('\uFEFFName,City\r\nAsha,Guntur');
});
