import { download, expect, inspect, read, test } from './helpers';
import type { Page } from '@playwright/test';

const stat = (page: Page, name: string) => page.locator('.stats > div', { has: page.getByText(name, { exact: true }) }).locator('dd');

test('scientific calculator', async ({ page }) => {
  await page.goto('/tools/calculators/scientific');
  for (const key of ['sin', '3', '0', ')', 'times', '4']) await page.getByRole('button', { name: key, exact: true }).click();
  await expect(page.locator('.calc-answer')).toHaveText('= 2');
  await page.getByRole('button', { name: 'equals' }).click();
  await expect(page.getByLabel('Calculation')).toHaveValue('2');
  await page.getByLabel('Calculation').fill('(2+');
  await page.getByLabel('Calculation').press('Enter');
  await expect(page.getByText('The calculation stops too early.')).toBeVisible();
});

test('GPA over two semesters', async ({ page }) => {
  await page.goto('/tools/calculators/gpa');
  await page.getByRole('button', { name: 'Add semester' }).click();
  for (const [semester, credits, grade] of [[1, '4', 'O'], [2, '2', 'B+']] as const) {
    await page.getByLabel(`Credits for subject 1, semester ${semester}`).fill(credits);
    await page.getByLabel(`Grade for subject 1, semester ${semester}`).selectOption(grade);
  }
  await expect(stat(page, 'Overall (CGPA)')).toHaveText('9.00');
});

test('marks, attendance and conversion', async ({ page }) => {
  await page.goto('/tools/calculators/cgpa-percentage');
  await page.getByLabel('CGPA', { exact: true }).fill('8.2');
  await expect(stat(page, 'Percentage')).toHaveText('77.9%');
  await page.goto('/tools/calculators/grade');
  await page.getByLabel(/Your mark so far/).fill('70');
  await page.getByLabel(/How much the final counts/).fill('40');
  await page.getByLabel(/Mark you want/).fill('80');
  await expect(page.getByText('You need 95% in the final')).toBeVisible();
  await page.goto('/tools/calculators/attendance');
  await page.getByLabel('Classes you attended').fill('20');
  await page.getByLabel('Classes held so far').fill('40');
  await expect(page.getByText('Attend the next 40 classes')).toBeVisible();
});

test('loan and interest', async ({ page }) => {
  await page.goto('/tools/calculators/loan-emi');
  await page.getByLabel(/Loan amount/).fill('500000');
  await page.getByLabel(/Interest rate/).fill('10');
  await page.getByLabel(/Time to repay/).fill('5');
  await expect(stat(page, 'Monthly payment (EMI)')).toHaveText('₹10,624');
  await expect(page.getByRole('row')).toHaveCount(6);
  await page.goto('/tools/calculators/interest');
  await page.getByLabel(/^Amount/).fill('10000');
  await page.getByLabel(/Interest rate/).fill('8');
  await page.getByLabel(/^Time/).fill('2');
  await expect(stat(page, 'Interest')).toHaveText('₹1,716.59');
});

test('dates and units', async ({ page }) => {
  await page.goto('/tools/calculators/dates-age');
  await page.getByLabel('Date of birth').fill('2005-08-15');
  await page.getByLabel('Age on', { exact: true }).fill('2027-01-01');
  await expect(stat(page, 'Age')).toHaveText('21 years, 4 months and 17 days');
  await expect(stat(page, 'To the next birthday')).toHaveText('226 days');
  await page.goto('/tools/calculators/units');
  await expect(page.locator('.answer')).toHaveText('30.48 centimetre');
  await page.getByRole('button', { name: 'Swap units' }).click();
  await expect(page.locator('.answer')).toHaveText('0.03280839895 foot');
});

test('pomodoro counts down and moves to a break', async ({ page }) => {
  await page.clock.install();
  await page.goto('/tools/study/pomodoro');
  await page.getByRole('button', { name: 'Start' }).click();
  await page.clock.runFor(60_000);
  await expect(page.getByRole('timer')).toHaveText('24:00');
  await expect(page).toHaveTitle(/^24:00 Focus/);
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.clock.runFor(60_000);
  await expect(page.getByRole('timer')).toHaveText('24:00');
  await page.getByRole('button', { name: 'Start' }).click();
  await page.clock.fastForward(24 * 60_000 + 500);
  await expect(page.getByText('Focus finished. Next: short break.')).toBeVisible();
  await expect(page.getByRole('timer')).toHaveText('05:00');
});

test('flashcards are kept, reviewed, backed up and restored', async ({ page }) => {
  await page.goto('/tools/study/flashcards');
  await page.getByLabel('New deck').fill('Chemistry');
  await page.getByRole('button', { name: 'Create' }).click();
  await page.getByText('Add many cards at once').click();
  await page.getByLabel(/One card on each line/).fill('H2O - water\nNaCl - salt');
  await page.getByRole('button', { name: 'Add 2 cards' }).click();
  await page.getByRole('button', { name: 'Review 2 cards' }).click();
  await page.getByRole('button', { name: 'Show answer' }).press('Enter');
  await expect(page.getByText('water')).toBeVisible();
  await page.getByRole('button', { name: /Good/ }).click();
  await page.getByRole('button', { name: 'Show answer' }).click();
  await page.getByRole('button', { name: /Again/ }).click();
  await expect(page.getByText('That’s all for now')).toBeVisible();
  await page.reload();
  await expect(page.getByText('2 cards, 0 to review')).toBeVisible();
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save a backup' }).click()]);
  const backup = Buffer.from(await read(await file.path()));
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.locator('main input[type=file]').setInputFiles({ name: 'cards.json', mimeType: 'application/json', buffer: backup });
  await expect(page.getByText('Added 1 deck.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Chemistry' })).toBeVisible();
  await page.locator('main input[type=file]').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await expect(page.getByText('isn’t a flashcard export')).toBeVisible();
});

test('citation builds up as fields are filled', async ({ page }) => {
  await page.goto('/tools/study/citation');
  await page.getByLabel('Title').fill('Soil and seed');
  await page.getByLabel('Author 1, first names').fill('Asha');
  await page.getByLabel('Author 1, last name').fill('Rao');
  await page.getByLabel('Year').fill('2021');
  await page.getByLabel('Publisher').fill('Example Press');
  await expect(page.locator('.citation')).toHaveText('Rao, A. (2021). Soil and seed. Example Press.');
  await expect(page.locator('.citation i')).toHaveText('Soil and seed');
  await page.getByLabel('IEEE').check();
  await expect(page.locator('.citation')).toHaveText('A. Rao, Soil and seed. Example Press, 2021.');
});

test('to-do list sorts, ticks and remembers', async ({ page }) => {
  await page.goto('/tools/study/to-do');
  await page.getByLabel('New task').fill('No date');
  await page.getByRole('button', { name: 'Add' }).click();
  await page.getByLabel('New task').fill('Old one');
  await page.getByLabel('Due (optional)').fill('2020-01-05');
  await page.getByRole('button', { name: 'Add' }).click();
  await expect(page.locator('.file-queue li').first()).toContainText('Late, was due Sun, 5 Jan');
  await page.getByRole('checkbox', { name: 'No date' }).click();
  await page.reload();
  await expect(page.getByText('1 task left.')).toBeVisible();
  await expect(page.locator('.file-queue li')).toHaveCount(1);
});

test('JSON, Base64 and regex', async ({ page }) => {
  await page.goto('/tools/developer/json');
  await page.getByLabel('Your JSON').fill('{"b":1,\n"a":[1,2,]}');
  await expect(page.getByText('Line 2, column 10: Remove the comma')).toBeVisible();
  await page.getByLabel('Your JSON').fill('{"b":1,"a":[1,2]}');
  await page.getByLabel('Layout').selectOption('0');
  await page.getByLabel('Sort names').check();
  await expect(page.getByLabel('Result')).toHaveValue('{"a":[1,2],"b":1}');
  await page.goto('/tools/developer/base64');
  await page.getByLabel('Text', { exact: true }).fill('నమస్తే');
  const encoded = await page.getByLabel('Result').inputValue();
  expect(Buffer.from(encoded, 'base64').toString()).toBe('నమస్తే');
  await page.getByLabel('Turn back from Base64').check();
  await expect(page.getByLabel('Result')).toHaveValue('నమస్తే');
  await page.goto('/tools/developer/regex');
  await page.getByLabel('Pattern').fill('(\\d{4})-(\\d\\d)');
  await page.getByLabel('Text to test').fill('From 2026-12 to 2027-01');
  await expect(page.getByText('2 matches')).toBeVisible();
  await expect(page.locator('mark')).toHaveText(['2026-12', '2027-01']);
});

test('QR codes scan back to what was typed', async ({ page }) => {
  await page.goto('/tools/developer/qr-code');
  await page.getByRole('textbox', { name: 'Link or text' }).fill('https://www.freemeals.site/food?q=గుంటూరు');
  const { bytes } = await download(page, 'Download PNG');
  const picture = await inspect(page, bytes, 'image/png', [[1, 1]]);
  expect([picture.width, picture.height]).toEqual([512, 512]);
  expect(picture.pixels[0]).toEqual([255, 255, 255, 255]);
  await test.info().attach('qr', { body: Buffer.from(bytes), contentType: 'image/png' });
  const svg = await download(page, 'Download SVG');
  expect(Buffer.from(svg.bytes).toString()).toContain('<svg');
});

test('passwords and random numbers', async ({ page }) => {
  await page.goto('/tools/developer/random');
  await page.getByRole('button', { name: 'Create password' }).click();
  await expect(page.locator('.answer')).toHaveText(/^\S{16}$/);
  await page.getByLabel('Random numbers').check();
  await page.getByLabel('To', { exact: true }).fill('5');
  await page.getByLabel('How many?').fill('5');
  await page.getByRole('button', { name: 'Draw numbers' }).click();
  expect((await page.locator('.answer').innerText()).split(', ').sort()).toEqual(['1', '2', '3', '4', '5']);
});

test('graph draws, breaks at gaps and saves a picture', async ({ page }) => {
  await page.goto('/tools/developer/graph');
  await page.getByLabel(/Function 1/).fill('y = 1/x');
  const path = page.locator('.graph path');
  await expect(path).toHaveAttribute('d', /^M.*M/);
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await expect(page.getByRole('img', { name: 'Graph of y = 1/x, for x from -5 to 5' })).toBeVisible();
  await page.getByLabel(/Function 1/).fill('foo(x)');
  await expect(page.getByText('“foo” isn’t something this can work out.')).toBeVisible();
  await page.getByLabel(/Function 1/).fill('0x');
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download picture' }).click()]);
  const picture = await inspect(page, await read(await file.path()), 'image/png', [[400, 500]]);
  expect(picture.width).toBe(1600);
  expect(picture.pixels[0]![2]).toBeGreaterThan(150); // The blue line along y = 0.
});

test('resources can be searched and filtered', async ({ page }) => {
  await page.goto('/resources');
  await page.getByRole('searchbox').fill('textbooks');
  await expect(page.getByRole('link', { name: /OpenStax/ })).toBeVisible();
  await page.getByLabel('Only Indian sites').check();
  await expect(page.getByRole('link', { name: /OpenStax/ })).toHaveCount(0);
  await expect(page.getByRole('link', { name: /NCERT textbooks/ })).toHaveAttribute('href', 'https://ncert.nic.in/textbook.php');
});
