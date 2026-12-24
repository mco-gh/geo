const { test, expect } = require('@playwright/test');
const {
  card, progress, openApp, returnAfter, button, showAnswer, rating, rate, rateAs, expectPlace, expectCounters, stat, expectDone,
} = require('./helpers');

test('due places come up, and the rating decides when they come back', async ({ page }) => {
  await openApp(page, {
    settings: { newPerDay: 0 },
    // France and the Pacific are due today; Africa is not due for 40 days.
    progress: progress({ fra: card(10, 0), pacific: card(10, 0), africa: card(40, 40) }),
  });

  await expectCounters(page, { New: 0, Learning: 0, Review: 2 });
  await showAnswer(page);
  await expectPlace(page, 'France');
  await expect(rating(page, 'Hard')).toContainText('12 d');
  await expect(rating(page, 'Good')).toContainText('25 d');
  await rating(page, 'Good').click();

  await rateAs(page, 'Pacific Ocean', 'Hard');
  await expectDone(page);
  await expect(stat(page, 'Studied today')).toHaveText('2');

  await page.reload();
  await expectDone(page);
  await expect(stat(page, 'Studied today')).toHaveText('2');

  // 12 days later only the "Hard" place is due; the "Good" one follows on day 25.
  await returnAfter(page, 11);
  await expectDone(page);
  await returnAfter(page, 12);
  await expectCounters(page, { Review: 1 });
  await rateAs(page, 'Pacific Ocean', 'Easy');
  await returnAfter(page, 25);
  await expectCounters(page, { Review: 1 });
  await showAnswer(page);
  await expectPlace(page, 'France');
});

test('the daily limits cap new places and reviews', async ({ page }) => {
  const ids = ['fra', 'pacific', 'africa', 'deu', 'gbr', 'atlantic', 'greenland', 'asia', 'ita', 'esp', 'indian', 'prt'];
  const due = Object.fromEntries(ids.map((id) => [id, card(10, 0)]));
  await openApp(page, { settings: { newPerDay: 0 }, progress: progress(due) });
  await expectCounters(page, { New: 0, Review: 12 });

  await button(page, 'Settings').click();
  await page.getByLabel('New cards per day').fill('3');
  await page.getByLabel('Maximum reviews per day').fill('10');
  await button(page, 'Done').click();
  await expectCounters(page, { New: 3, Review: 10 });

  // The session opens with a new place, then a review. What was already done
  // today still counts towards both limits after a reload.
  await rate(page, 'Good');
  await rate(page, 'Good');
  await page.reload();
  await expectCounters(page, { New: 2, Review: 9 });
});
