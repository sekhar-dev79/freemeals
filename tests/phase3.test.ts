import { describe, expect, it } from 'vitest';
import { cleanCsv, csvToJson, jsonToCsv, readCsv, writeCsv } from '@/lib/processing/csv';
import { explainFailure, formatOf, formatTime, noteName, parseTime, peaks, planLoudness, readLoudness } from '@/lib/processing/media';

describe('times', () => {
  it.each([['3.5', 3.5], ['1:05', 65], ['1:02:03.5', 3723.5], ['90', 90], ['1:75', undefined], ['', undefined], ['a', undefined]])('%s', (text, seconds) => expect(parseTime(text)).toBe(seconds));
  it.each([[0, '0:00'], [65.04, '1:05'], [59.96, '1:00'], [3723.5, '1:02:03.5'], [9.3, '0:09.3']])('%d', (seconds, text) => expect(formatTime(seconds)).toBe(text));
});

describe('media helpers', () => {
  it('names notes', () => {
    expect(noteName(440)).toBe('A4');
    expect(noteName(261.6256)).toBe('C4');
    expect(noteName(450)).toBe('A4 +39 cents');
    expect(noteName(20)).toBe('D♯0 +49 cents');
  });
  it('keeps the format where it can', () => expect(['a.MP3', 'b.opus', 'c.wav', 'd'].map(formatOf)).toEqual(['mp3', 'mp3', 'wav', 'mp3']));
  it('finds the loudest point of each slice', () => expect(peaks(new Float32Array([0, -0.5, 0.25, 0, 0, 1]), 3)).toEqual([0.5, 0.25, 1]));
  it('explains failures', () => {
    expect(explainFailure(['Stream map 0:a:0 matches no streams.']).message).toBe('There is no sound in this file.');
    expect(explainFailure(['Invalid data found when processing input']).message).toContain('couldn’t be read');
  });
});

describe('CSV', () => {
  it('becomes JSON without losing information', () =>
    expect(JSON.parse(csvToJson('\uFEFFname,code,marks,ok,name\r\n"Rao, Asha",007,88.5,true,x\r\n\r\nLee,12345678901234567890,,false,y\r\n', { convert: true }))).toEqual([
      { name: 'Rao, Asha', code: '007', marks: 88.5, ok: true, 'name (2)': 'x' }, { name: 'Lee', code: '12345678901234567890', marks: null, ok: false, 'name (2)': 'y' },
    ]));
  it('can keep everything as text', () => expect(JSON.parse(csvToJson('a;b\n1;2', { convert: false }))).toEqual([{ a: '1', b: '2' }]));
  it('comes back from nested JSON', () => {
    expect(jsonToCsv('{"items":[{"a":1,"b":{"c":"x,y"}},{"a":2,"d":["p","q"]}]}')).toBe('a,b.c,d\r\n1,"x,y",\r\n2,,p; q');
    expect(() => jsonToCsv('[]')).toThrow('CSV needs a list');
    expect(() => jsonToCsv('{')).toThrow('isn’t valid JSON');
  });
  it('explains a quote that is never closed', () => expect(() => readCsv('a,b\n"x,1')).toThrow('quotation mark'));
  it('is cleaned by the chosen rules', () => {
    const { rows } = readCsv('First Name, City ,,First Name\n Asha ,Guntur,,1\nAsha,Guntur,,1\n,,,\nLee,Vizag\n');
    const all = cleanCsv(rows, { trim: true, emptyRows: true, emptyColumns: true, duplicates: true, tidyHeadings: true });
    expect(all.rows).toEqual([['first_name', 'city', 'first_name_2'], ['Asha', 'Guntur', '1'], ['Lee', 'Vizag', '']]);
    expect(all.notes).toEqual(['1 short row filled in', '2 cells with extra spaces tidied', '1 empty row removed', '1 repeated row removed', '1 empty column removed', 'headings tidied']);
    const none = cleanCsv([['a'], ['1']], { trim: false, emptyRows: false, emptyColumns: false, duplicates: false, tidyHeadings: false });
    expect([writeCsv(none.rows), none.notes]).toEqual(['a\r\n1', []]);
  });
});

describe('loudness', () => {
  it('reads the meter', () => {
    expect(readLoudness(['Summary:', '', '  Integrated loudness:', '    I:         -23.4 LUFS', '    Threshold: -33.9 LUFS'])).toBe(-23.4);
    expect(readLoudness(['nothing'])).toBeNaN();
  });
  it('corrects itself until it is on target', async () => {
    // A recording whose limiter swallows part of any gain above 5 dB.
    const measure = async (filter = '') => {
      const gain = Number([...filter.matchAll(/volume=(-?[\d.]+)dB/g)].slice(1).at(-1)?.[1] ?? NaN);
      return !filter ? -30 : Number.isNaN(gain) ? -24 : -24 + Math.min(gain, 5) + Math.max(0, gain - 5) * 0.7;
    };
    const plan = await planLoudness(-14, measure, 6);
    expect(plan.before).toBe(-30);
    expect(Math.abs(plan.after + 14)).toBeLessThan(0.3);
  });
  it('explains silence', async () => { await expect(planLoudness(-16, async () => -Infinity)).rejects.toThrow('silent'); });
});
