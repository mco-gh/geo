const { test, expect } = require('@playwright/test');
const { card, progress, openApp, stat } = require('./helpers');

test('the numbers match the study history', async ({ page }) => {
  await openApp(page, {
    settings: { topics: ['countries', 'water', 'land'] },
    progress: progress(
      {
        fra: card(30, 5), // mastered
        pacific: card(21, 1), // mastered: exactly 3 weeks
        deu: card(20, 5), // young
        africa: card(10, -4), // young, overdue: counts as due today
        gbr: card(0, 0), // learning, due today
        greenland: card(10, 1), // young, but its topic is paused: not in the forecast
      },
      // Studied yesterday and the two days before; the gap on day 4 ends the streak.
      { 1: 4, 2: 5, 3: 6, 5: 7 },
    ),
  });
  await page.getByRole('link', { name: 'Progress' }).click();

  await expect(stat(page, 'Day streak')).toHaveText('3');
  await expect(stat(page, 'Places learned')).toHaveText('5');
  await expect(stat(page, 'Mastered')).toHaveText('2');
  await expect(stat(page, 'Total reviews')).toHaveText('22');

  const mastery = page.getByRole('region', { name: 'Mastery' }).getByRole('listitem');
  await expect(mastery).toHaveText(['Mastered2', 'Young3', 'Learning1', 'Not seen574']);

  const topics = page.getByRole('region', { name: 'By topic' }).getByRole('listitem');
  await expect(topics).toHaveText([
    'Countries and capitals2 / 197',
    'Oceans, seas and lakes1 / 168',
    'Islandspaused1 / 85',
    'Mountains, deserts and regions1 / 130',
  ]);

  const due = page.getByRole('region', { name: /^Reviews due/ });
  await expect(due.getByRole('listitem')).toHaveCount(14);
  await expect(due.getByRole('listitem', { name: 'Thursday, January 15: 2' })).toBeVisible();
  await expect(due.getByRole('listitem', { name: 'Friday, January 16: 1' })).toBeVisible();
  await expect(due.getByRole('listitem', { name: 'Tuesday, January 20: 2' })).toBeVisible();
});
