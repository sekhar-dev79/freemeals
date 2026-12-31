import { describe, expect, it } from 'vitest';
import * as calc from '@/lib/processing/calculators';
import { cite, plainCitation, type CitationStyle, type Source } from '@/lib/processing/citations';
import * as dev from '@/lib/processing/developer';
import * as cards from '@/lib/processing/flashcards';
import { calculate, compile, formatNumber } from '@/lib/processing/math';

describe('calculator', () => {
  it.each([
    ['1 + 2 * 3', 7], ['(1+2)*3', 9], ['-2^2', -4], ['2^3^2', 512], ['2^-1', 0.5], ['10/4/5', 0.5], ['5!', 120], ['50% * 80', 40], ['2(3)(4)', 24], ['2pi', 2 * Math.PI],
    ['sin 30', 0.5], ['sin(180)', 0], ['cos(60)+1', 1.5], ['asin(1)', 90], ['√16', 4], ['log 1000', 3], ['ln e', 1], ['6 ÷ 2 × 3', 9], ['5²', 25], ['1.5e3', 1500], ['3 - -2', 5], ['sqrt(9)!', 6],
  ])('%s = %d', (text, value) => expect(calculate(text, true)).toBeCloseTo(value, 12));
  it('uses radians when asked', () => expect(calculate('sin(pi/2)', false)).toBeCloseTo(1));
  it('has no answer where there is none', () => {
    expect(formatNumber(calculate('tan 90', true))).toBe('Not defined');
    expect(formatNumber(calculate('sqrt(-1)', true))).toBe('Not defined');
    expect(formatNumber(calculate('1/0', true))).toBe('Too large');
  });
  it('hides rounding noise', () => {
    expect(formatNumber(calculate('0.1+0.2', true))).toBe('0.3');
    expect(formatNumber(1234567.5)).toBe('12,34,567.5');
    expect(formatNumber(1.5e20)).toBe('1.5 × 10^20');
  });
  it.each([['', 'Type a calculation'], ['2+', 'stops too early'], ['(2', 'closing bracket is missing'], ['2)', 'bracket too many'], ['*2', 'nothing before “*”'], ['alert(1)', '“alert” isn’t'], ['2x', 'can’t be used here']])('explains “%s”', (text, message) => expect(() => calculate(text, true)).toThrow(message));
  it('plots functions of x', () => {
    const f = compile('2x^2 - 3x + sin(x)', { allowX: true });
    expect(f(2)).toBeCloseTo(2 + Math.sin(2));
    expect(compile('x e', { allowX: true })(2)).toBeCloseTo(2 * Math.E);
  });
});

describe('marks', () => {
  it('weighs grades by credits', () => {
    expect(calc.gradeAverage([{ credits: 4, points: 10 }, { credits: 2, points: 7 }])).toBe(9);
    expect(calc.gradeAverage([])).toBeUndefined();
  });
  it('converts both ways', () => {
    const rule = { minus: 0.75, times: 10, plus: 0 };
    expect(calc.toPercentage(8.25, rule)).toBe(75);
    expect(calc.toCgpa(75, rule)).toBe(8.25);
  });
  it('finds the score needed', () => expect(calc.scoreNeeded(70, 40, 80)).toBeCloseTo(95));
  it.each([
    [30, 40, 75, { percent: 75, canMiss: 0, mustAttend: 0 }], [36, 40, 75, { percent: 90, canMiss: 8, mustAttend: 0 }],
    [20, 40, 75, { percent: 50, canMiss: 0, mustAttend: 40 }], [0, 0, 75, { percent: 0, canMiss: 0, mustAttend: 0 }], [9, 10, 100, { percent: 90, canMiss: 0, mustAttend: Infinity }],
  ])('attendance %d of %d at %d%%', (attended, held, need, result) => expect(calc.attendance(attended, held, need)).toEqual(result));
});

describe('money', () => {
  it('works out a loan', () => {
    const { emi, interest, years } = calc.loan(500_000, 10, 60);
    expect(emi).toBeCloseTo(10623.52, 2);
    expect(interest).toBeCloseTo(137411.34, 1);
    expect(years).toHaveLength(5);
    expect(years.at(-1)!.balance).toBe(0);
    expect(years.reduce((sum, year) => sum + year.principal, 0)).toBeCloseTo(500_000, 4);
    expect(calc.loan(1200, 0, 12).emi).toBe(100);
  });
  it('works out interest', () => {
    expect(calc.simpleInterest(10_000, 8, 2)).toBe(1600);
    expect(calc.compoundInterest(10_000, 8, 2, 1)).toBeCloseTo(1664);
    expect(calc.compoundInterest(10_000, 8, 2, 4)).toBeCloseTo(1716.59, 2);
    expect(calc.rupees(1234567.891)).toBe('₹12,34,567.89');
  });
});

describe('dates', () => {
  it.each([
    ['2000-02-29', '2027-02-28', [27, 0, 0, 9861]], ['2000-02-29', '2027-02-27', [26, 11, 29, 9860]], ['2024-01-31', '2024-02-29', [0, 1, 0, 29]], ['2024-01-31', '2024-03-01', [0, 1, 1, 30]],
    ['2027-01-01', '2027-01-01', [0, 0, 0, 0]], ['2027-05-10', '2026-03-09', [1, 2, 1, 427]],
  ])('%s to %s', (from, to, [years, months, days, totalDays]) => expect(calc.dateSpan(from, to)).toEqual({ years, months, days, totalDays }));
  it('reads naturally', () => expect(calc.describeSpan({ years: 1, months: 2, days: 1, totalDays: 0 })).toBe('1 year, 2 months and 1 day'));
});

describe('units', () => {
  it.each([['length', 1, 'Mile', 'Kilometre', 1.609344], ['temperature', 98.6, 'Fahrenheit', 'Celsius', 37], ['temperature', 0, 'Kelvin', 'Celsius', -273.15], ['area', 1, 'Acre', 'Cent', 100], ['speed', 36, 'Kilometres per hour', 'Metres per second', 10]] as const)(
    '%s: %d %s', (kind, value, from, to, result) => expect(calc.convertUnit(kind, value, from, to)).toBeCloseTo(result, 6));
});

describe('citations', () => {
  const blank: Source = { type: 'book', authors: [], title: '', year: '', publisher: '', edition: '', journal: '', volume: '', issue: '', pages: '', doi: '', site: '', url: '', accessed: '' };
  const two = [{ first: 'Asha Devi', last: 'Rao' }, { first: 'John', last: 'Smith' }];
  const book: Source = { ...blank, authors: two, title: 'Soil and seed', year: '2021', publisher: 'Example Press', edition: '2' };
  const article: Source = { ...blank, type: 'article', authors: two, title: 'Rain patterns', year: '2020', journal: 'Weather Notes', volume: '12', issue: '3', pages: '45-67', doi: 'https://doi.org/10.1000/xyz' };
  const website: Source = { ...blank, type: 'website', authors: [two[0]!], title: 'How wells work', year: '2023', site: 'Water Site', url: 'https://example.org/wells', accessed: '2026-12-30' };
  it.each<[CitationStyle, Source, string]>([
    ['apa', book, 'Rao, A. D., & Smith, J. (2021). Soil and seed (2nd ed.). Example Press.'],
    ['mla', book, 'Rao, Asha Devi, and John Smith. Soil and seed. 2nd ed., Example Press, 2021.'],
    ['harvard', book, 'Rao, A.D. and Smith, J. (2021) Soil and seed. 2nd edn. Example Press.'],
    ['ieee', book, 'A. D. Rao and J. Smith, Soil and seed, 2nd ed. Example Press, 2021.'],
    ['apa', article, 'Rao, A. D., & Smith, J. (2020). Rain patterns. Weather Notes, 12(3), 45–67. https://doi.org/10.1000/xyz'],
    ['mla', article, 'Rao, Asha Devi, and John Smith. “Rain patterns.” Weather Notes, vol. 12, no. 3, 2020, pp. 45–67, https://doi.org/10.1000/xyz.'],
    ['harvard', article, 'Rao, A.D. and Smith, J. (2020) ‘Rain patterns’, Weather Notes, 12(3), pp. 45–67. Available at: https://doi.org/10.1000/xyz.'],
    ['ieee', article, 'A. D. Rao and J. Smith, “Rain patterns,” Weather Notes, vol. 12, no. 3, pp. 45–67, 2020, doi: 10.1000/xyz.'],
    ['apa', website, 'Rao, A. D. (2023). How wells work. Water Site. https://example.org/wells'],
    ['mla', website, 'Rao, Asha Devi. “How wells work.” Water Site, 2023, example.org/wells. Accessed 30 Dec. 2026.'],
    ['harvard', website, 'Rao, A.D. (2023) How wells work. Water Site. Available at: https://example.org/wells (Accessed: 30 December 2026).'],
    ['ieee', website, 'A. D. Rao, “How wells work.” Water Site. 2023. Accessed: Dec. 30, 2026. [Online]. Available: https://example.org/wells'],
    ['apa', { ...website, authors: [], year: '' }, 'How wells work. (n.d.). Water Site. https://example.org/wells'],
    ['mla', { ...article, authors: [...two, { first: 'C', last: 'Lee' }], doi: '' }, 'Rao, Asha Devi, et al. “Rain patterns.” Weather Notes, vol. 12, no. 3, 2020, pp. 45–67.'],
    ['apa', { ...book, authors: [...two, { first: 'Mei-Ling', last: 'Lee' }], edition: '1' }, 'Rao, A. D., Smith, J., & Lee, M.-L. (2021). Soil and seed. Example Press.'],
    ['ieee', { ...article, journal: '', volume: '', issue: '', pages: '', doi: '' }, 'A. D. Rao and J. Smith, “Rain patterns,” 2020.'],
  ])('%s %#', (style, source, text) => expect(plainCitation(cite(style, source))).toBe(text));
  it('marks titles in italics', () => expect(cite('apa', book).find((piece) => piece.italic)?.text).toBe('Soil and seed'));
});

describe('flashcards', () => {
  const card: cards.Card = { id: 'a', front: 'f', back: 'b', due: 0, interval: 0, ease: 2.5 };
  const day = 86_400_000;
  it('spaces reviews further apart', () => {
    const first = cards.review(card, 'good', 0);
    const second = cards.review(first, 'good', first.due);
    const third = cards.review(second, 'good', second.due);
    expect([first.interval, second.interval, third.interval]).toEqual([1, 3, 8]);
    expect(third.due - second.due).toBe(8 * day);
    expect(cards.review(third, 'again', 0)).toMatchObject({ interval: 0, due: 60_000, ease: 2.3 });
    expect(cards.nextGap(third, 'easy')).toBe('28 days');
  });
  it('never shortens a gap or breaks its own limits', () => {
    let worst = { ...card, interval: 1 };
    for (let i = 0; i < 30; i++) worst = cards.review(worst, 'hard', 0);
    expect(worst.ease).toBe(1.3);
    let best = card;
    for (let i = 0; i < 60; i++) best = cards.review(best, 'easy', 0);
    expect(cards.decksSchema.safeParse([{ id: 'd', name: 'n', cards: [best, worst] }]).success).toBe(true);
  });
  it('round-trips an export, and refuses other files', () => {
    const decks = [{ id: 'd', name: 'Biology', cards: [card] }];
    expect(cards.importDecks(cards.exportDecks(decks))).toEqual(decks);
    expect(cards.mergeDecks(decks, decks)).toHaveLength(1);
    for (const bad of ['', '{}', '[1]', 'null']) expect(() => cards.importDecks(bad)).toThrow('isn’t a flashcard export');
  });
  it('reads pasted cards', () => expect(cards.parseCards('H2O - water\nNaCl\tsalt\n\nnot a card\nwell-known | yes')).toEqual([{ front: 'H2O', back: 'water' }, { front: 'NaCl', back: 'salt' }, { front: 'well-known', back: 'yes' }]));
});

describe('code tools', () => {
  it('formats JSON', () => expect(dev.formatJson('{"b":[1,{"z":1,"a":2}],"a":null}', { indent: 0, sort: true })).toBe('{"a":null,"b":[1,{"a":2,"z":1}]}'));
  it.each([['{"a":1,}', 'Line 1, column 8: Remove the comma'], ["{'a':1}", 'Line 1, column 2: JSON needs double quotes'], ['{\n "a": tru\n}', 'Line 2, column 7'], ['[1, 2', 'ends too soon'], ['', 'ends too soon'], ['{} x', 'Line 1, column 4']])('explains %j', (text, message) =>
    expect(() => dev.formatJson(text, { indent: 2, sort: false })).toThrow(message));
  it('handles Base64 in any script', () => {
    const encoded = dev.encodeBase64(new TextEncoder().encode('నమస్తే?>'));
    expect(dev.bytesToText(dev.decodeBase64(encoded))).toBe('నమస్తే?>');
    expect(dev.bytesToText(dev.decodeBase64(dev.encodeBase64(new Uint8Array([251, 255]), true)))).toBeUndefined();
    expect(dev.encodeBase64(new Uint8Array([251, 255]), true)).toBe('-_8');
    expect(() => dev.decodeBase64('***')).toThrow('isn’t valid Base64');
  });
  it('creates passwords with every chosen kind of character', () => {
    for (let i = 0; i < 200; i++) {
      const { password } = dev.createPassword(8, ['lower', 'upper', 'digits', 'symbols'], true);
      expect(password).toMatch(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w]|.*_).{8}$/);
      expect(password).not.toMatch(/[Il1O0o]/);
    }
    expect(dev.createPassword(16, ['lower', 'upper', 'digits', 'symbols'], false).bits).toBe(102);
  });
  it('draws fair numbers', () => {
    const draws = dev.randomNumbers(1, 6, 60_000, false);
    for (let face = 1; face <= 6; face++) expect(Math.abs(draws.filter((n) => n === face).length - 10_000)).toBeLessThan(600);
    expect(dev.randomNumbers(-2, 2, 5, true).sort((a, b) => a - b)).toEqual([-2, -1, 0, 1, 2]);
    expect(() => dev.randomNumbers(1, 3, 4, true)).toThrow('only 3 different');
  });
});
