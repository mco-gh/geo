const { test, expect } = require('@playwright/test');
const { openApp, button, rate, rateAs, rating, expectPlace, expectCounters, stat, expectDone } = require('./helpers');

test('a new learner studies the day\'s places and finishes', async ({ page }) => {
  await openApp(page); // nothing saved: a genuine first visit with default settings
  await expectCounters(page, { New: 10, Learning: 0, Review: 0 });
  await expect(page.getByText('Name this country')).toBeVisible();
  await expect(rating(page, 'Good')).toBeHidden();

  await rateAs(page, 'France', 'Easy'); // back in 4 days, so not due tomorrow
  await expectCounters(page, { New: 9 });
  for (let i = 0; i < 9; i++) await rate(page, 'Good');

  await expectDone(page);
  await expect(stat(page, 'Studied today')).toHaveText('10');
  await expect(stat(page, 'Day streak')).toHaveText('1');
  await expect(stat(page, 'Due tomorrow')).toHaveText('19'); // 9 reviews + 10 new places

  await button(page, 'Learn 10 more new places').click();
  await expectCounters(page, { New: 10 });
});

test('a session can be done with the keyboard alone', async ({ page }) => {
  await openApp(page, { settings: { newPerDay: 3 } });
  for (const [question, place, key] of [
    ['Name this country', 'France', '3'],
    ['Name this ocean', 'Pacific Ocean', '2'],
    ['Name this continent', 'Africa', '4'],
  ]) {
    await expect(page.getByText(question)).toBeVisible();
    await page.keyboard.press('Space');
    await expectPlace(page, place);
    await expect(rating(page, 'Good')).toBeVisible();
    await page.keyboard.press(key);
  }
  await expectDone(page);
  await expect(stat(page, 'Studied today')).toHaveText('3');
});
