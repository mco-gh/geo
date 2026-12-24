const { test, expect } = require('@playwright/test');
const { openApp, button, rateAs, expectPlace, expectCounters } = require('./helpers');

test.use({ serviceWorkers: 'allow' });

test('after one visit the app opens and works without a network', async ({ page, context }) => {
  await openApp(page, { settings: { newPerDay: 3 } });
  await expect(page.getByText('Name this country')).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready); // the offline copy is saved

  await context.setOffline(true);
  await page.reload();
  await rateAs(page, 'France', 'Good');
  await page.reload();
  await expect(page.getByText('Name this ocean')).toBeVisible();
  await expectCounters(page, { New: 2 });

  // A language never used before is available too, place names included.
  await button(page, 'Settings').click();
  await page.getByLabel('Language').selectOption('Français');
  await button(page, 'Terminé').click();
  await button(page, 'Voir la réponse').click();
  await expectPlace(page, 'Océan Pacifique');
});
