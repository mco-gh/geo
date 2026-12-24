const { test, expect } = require('@playwright/test');
const { card, progress, openApp, rateAs, expectCounters, stat, expectDone } = require('./helpers');

test('a forgotten place returns in the same session until it is remembered', async ({ page }) => {
  await openApp(page, {
    settings: { newPerDay: 0 },
    progress: progress({ fra: card(30, 0), pacific: card(10, 0), africa: card(10, 0) }),
  });

  await rateAs(page, 'France', 'Again');
  await expectCounters(page, { Learning: 1, Review: 2 });

  // It no longer counts as learned or mastered.
  await page.getByRole('link', { name: 'Progress' }).click();
  await expect(stat(page, 'Places learned')).toHaveText('2');
  await expect(stat(page, 'Mastered')).toHaveText('0');
  await page.getByRole('link', { name: 'Study' }).click();

  await rateAs(page, 'Pacific Ocean', 'Good');
  await rateAs(page, 'Africa', 'Good');

  await rateAs(page, 'France', 'Again');
  await rateAs(page, 'France', 'Good');
  await expectDone(page);
  await expect(stat(page, 'Studied today')).toHaveText('3');
});
