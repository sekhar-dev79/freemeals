import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { fitArea, resizeArea } from '@/lib/processing/crop';
import { formatBytes, uniqueNames } from '@/lib/processing/files';
import { parsePageRanges } from '@/lib/processing/page-ranges';
import { arrangePdf, undoPngPrediction } from '@/lib/processing/pdf';
import { CASES, countText, findAndReplace, findMatches, loremIpsum, removeDuplicateLines } from '@/lib/processing/text';

describe('page ranges', () => {
  it('reads pages, ranges and open ends', () => {
    expect(parsePageRanges('1-3, 5; 8-', 9)).toEqual([[0, 1, 2], [4], [7, 8]]);
    expect(parsePageRanges('-2', 9)).toEqual([[0, 1]]);
    expect(parsePageRanges('3-1', 9)).toEqual([[2, 1, 0]]);
  });
  it.each([['', 'Enter the pages'], ['two', 'isn’t a page'], ['0', 'Page 0 doesn’t exist'], ['4-12', 'Page 12 doesn’t exist'], ['-', 'isn’t a page']])('explains “%s”', (text, message) =>
    expect(() => parsePageRanges(text, 9)).toThrow(message));
});

describe('files', () => {
  it.each([[0, '0 bytes'], [999, '999 bytes'], [1000, '1.0 KB'], [49_600, '50 KB'], [999_900, '1.0 MB'], [2_340_000_000, '2.3 GB']])('%d is %s', (bytes, text) => expect(formatBytes(bytes)).toBe(text));
  it('keeps files that share a name', () => expect(uniqueNames(['a.jpg', 'A.jpg', 'a (2).jpg', 'b'])).toEqual(['a.jpg', 'A (2).jpg', 'a (2) (2).jpg', 'b']));
});

describe('crop areas', () => {
  const image = { width: 400, height: 300 };
  it('fits a shape in the middle', () => expect(fitArea(image, 1)).toEqual({ x: 50, y: 0, width: 300, height: 300 }));
  it('keeps the opposite corner still', () => expect(resizeArea({ x: 100, y: 100, width: 100, height: 100 }, 'nw', 20, 30, image)).toEqual({ x: 120, y: 130, width: 80, height: 70 }));
  it('never leaves the picture or turns inside out', () => {
    for (const corner of ['nw', 'ne', 'sw', 'se'] as const)
      for (const by of [-9999, 9999])
        for (const ratio of [undefined, 1, 16 / 9]) {
          const area = resizeArea({ x: 100, y: 100, width: 100, height: 100 }, corner, by, by, image, ratio);
          expect(area.x).toBeGreaterThanOrEqual(0);
          expect(area.y).toBeGreaterThanOrEqual(0);
          expect(area.x + area.width).toBeLessThanOrEqual(400);
          expect(area.y + area.height).toBeLessThanOrEqual(300);
          expect(Math.min(area.width, area.height)).toBeGreaterThan(0);
        }
  });
});

describe('PDF', () => {
  it('undoes each PNG row filter', () => {
    // One-channel rows of 3: none, sub, up, average, Paeth.
    const encoded = new Uint8Array([0, 10, 20, 30, 1, 5, 5, 5, 2, 1, 1, 1, 3, 1, 1, 1, 4, 1, 1, 1]);
    expect([...undoPngPrediction(encoded, 3, 1)]).toEqual([10, 20, 30, 5, 10, 15, 6, 11, 16, 4, 8, 13, 5, 9, 14]);
  });
  it('can repeat and drop pages', async () => {
    const pdf = await PDFDocument.create();
    for (const width of [100, 200, 300]) pdf.addPage([width, 100]);
    const out = await PDFDocument.load(await arrangePdf(await pdf.save(), [2, 0, 0]));
    expect(out.getPages().map((page) => page.getWidth())).toEqual([300, 100, 100]);
  });
});

describe('text', () => {
  it('counts like a reader', () => {
    expect(countText('')).toEqual({ words: 0, characters: 0, charactersNoSpaces: 0, sentences: 0, paragraphs: 0, readingSeconds: 0 });
    expect(countText('Hi there!\nBye 👨‍👩‍👧 - ok.')).toMatchObject({ words: 4, characters: 20, sentences: 2, paragraphs: 1 });
    expect(countText('నమస్తే').characters).toBeLessThanOrEqual(4);
  });
  it.each([
    ['sentence', 'HELLO WORLD. how ARE you? i am ok', 'Hello world. How are you? I am ok'],
    ['title', 'a tale of two cities\nTHE END', 'A Tale of Two Cities\nThe End'],
    ['camel', 'Hello big-world Again', 'helloBigWorldAgain'], ['snake', 'helloBigWorld 2', 'hello_big_world_2'], ['kebab', 'Hello, World!', 'hello-world'],
  ] as const)('%s case', (name, text, result) => expect(CASES[name].convert(text)).toBe(result));
  it('removes duplicates by the chosen rules', () => {
    const base = { ignoreCase: false, trim: false, removeEmpty: false, sort: false };
    expect(removeDuplicateLines('a\nA\n\n\na', base)).toEqual({ text: 'a\nA\n\n', removed: 1 });
    expect(removeDuplicateLines('b10\nb2\n\nB2', { ignoreCase: true, trim: true, removeEmpty: true, sort: true }).text).toBe('b2\nb10');
  });
  it('replaces plain text literally', () => {
    const base = { regex: false, ignoreCase: false, wholeWord: false };
    expect(findAndReplace('a.b a.b axb', { ...base, find: 'a.b', replace: '$&' })).toEqual({ text: '$& $& axb', count: 2 });
    expect(findAndReplace('cat concat Cat', { ...base, find: 'cat', replace: 'dog', wholeWord: true, ignoreCase: true })).toEqual({ text: 'dog concat dog', count: 2 });
    expect(findAndReplace('అన్నం', { ...base, find: 'అన్నం', replace: 'x', wholeWord: true }).text).toBe('x');
  });
  it('finds matches and groups', () => {
    expect(findMatches('a1 b2', '([a-z])(\\d)', 'g')).toEqual([{ index: 0, text: 'a1', groups: ['a', '1'] }, { index: 3, text: 'b2', groups: ['b', '2'] }]);
    expect(findMatches('a1 b2', '\\d', '')).toHaveLength(1);
    expect(findMatches('ab', '', 'g')).toHaveLength(3);
  });
  it('makes the amount of filler text asked for', () => {
    expect(loremIpsum('words', 3)).toBe('Lorem ipsum dolor');
    expect(loremIpsum('paragraphs', 4).split('\n\n')).toHaveLength(4);
    expect(loremIpsum('sentences', 6).match(/\./g)).toHaveLength(6);
  });
});
