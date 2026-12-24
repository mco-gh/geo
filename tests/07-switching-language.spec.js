const { test, expect } = require('@playwright/test');
const { openApp, button, rate, rateAs, showAnswer, expectPlace } = require('./helpers');

test('the interface and place names change language while the card stays put', async ({ page }) => {
  await openApp(page, { settings: { newPerDay: 5 } });
  await rateAs(page, 'France', 'Good');
  for (let i = 0; i < 3; i++) await rate(page, 'Good'); // Pacific Ocean, Africa, Germany
  await showAnswer(page);
  await expectPlace(page, 'United Kingdom');
  await expectPlace(page, 'Capital London');

  await button(page, 'Settings').click();
  await page.getByLabel('Language').selectOption('Français');
  await button(page, 'Terminé').click();

  // Same place, still showing its answer, now named in French.
  await expectPlace(page, 'Royaume-Uni');
  await expectPlace(page, 'Capitale Londres');
  await expect(button(page, /^Facile/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Progrès' })).toBeVisible();

  await page.reload();
  await expect(page.getByText('Quel est ce pays ?')).toBeVisible();
  await button(page, 'Voir la réponse').click();
  await expectPlace(page, 'Royaume-Uni');
});
