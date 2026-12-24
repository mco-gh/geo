const { test, expect } = require('@playwright/test');
const { card, progress, openApp, button, showAnswer, expectPlace, expectCounters } = require('./helpers');

const topic = (page, name) => page.getByRole('checkbox', { name });

test('turning topics off pauses their cards and keeps their progress', async ({ page }) => {
  await openApp(page, {
    settings: { newPerDay: 2 },
    progress: progress({ fra: card(10, 0), pacific: card(10, 0) }),
  });
  await expectCounters(page, { New: 2, Review: 2 });

  // Only islands: neither due card is one.
  await button(page, 'Settings').click();
  await topic(page, 'Countries and capitals').uncheck();
  await topic(page, 'Oceans, seas and lakes').uncheck();
  await topic(page, 'Mountains, deserts and regions').uncheck();
  await button(page, 'Done').click();
  await expectCounters(page, { New: 2, Review: 0 });
  await showAnswer(page);
  await expectPlace(page, 'Greenland');

  // The choice survives a reload, and the paused reviews come back with their topics.
  await page.reload();
  await expectCounters(page, { New: 2, Review: 0 });
  await button(page, 'Settings').click();
  await topic(page, 'Countries and capitals').check();
  await button(page, 'Done').click();
  await expectCounters(page, { New: 2, Review: 1 });
  await button(page, 'Settings').click();
  await topic(page, 'Oceans, seas and lakes').check();
  await button(page, 'Done').click();
  await expectCounters(page, { New: 2, Review: 2 });
});

test('the last topic cannot be turned off', async ({ page }) => {
  await openApp(page, { settings: { newPerDay: 2, topics: ['islands'] } });
  await button(page, 'Settings').click();
  await topic(page, 'Islands').click();
  await expect(page.getByText('Keep at least one topic.')).toBeVisible();
  await expect(topic(page, 'Islands')).toBeChecked();
  await button(page, 'Done').click();
  await showAnswer(page);
  await expectPlace(page, 'Greenland');
});
