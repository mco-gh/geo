const { test, expect } = require('@playwright/test');
const { card, progress, openApp, button, expectCounters, expectDone } = require('./helpers');

const seeded = {
  settings: { newPerDay: 0 },
  progress: progress({ fra: card(10, 0), pacific: card(10, 0) }),
};

const settings = (page) => page.getByRole('dialog', { name: 'Settings' });
const closeSettings = (page) => settings(page).getByRole('button', { name: 'Done' }).click();

async function resetProgress(page, answer) {
  await button(page, 'Reset progress').click();
  await page.getByRole('dialog', { name: 'Reset your progress?' }).getByRole('button', { name: answer }).click();
}

async function importFile(page, file) {
  const chooser = page.waitForEvent('filechooser');
  await button(page, 'Import backup').click();
  await (await chooser).setFiles(file);
}

test('a backup restores progress and settings after they are lost', async ({ page }) => {
  await openApp(page, seeded);
  await expectCounters(page, { Review: 2 });

  await button(page, 'Settings').click();
  const downloading = page.waitForEvent('download');
  await button(page, 'Export backup').click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe('geo-backup-2026-01-15.json');
  const backup = await download.path();

  await resetProgress(page, 'Erase progress');
  await expect(page.getByText('Progress erased.')).toBeVisible();
  await closeSettings(page);
  await expectDone(page);

  await button(page, 'Settings').click();
  await page.getByLabel('New cards per day').fill('7');
  await closeSettings(page);
  await expectCounters(page, { New: 7, Review: 0 });

  await button(page, 'Settings').click();
  await importFile(page, { name: 'backup.json', mimeType: 'application/json', buffer: require('fs').readFileSync(backup) });
  await expect(page.getByText('Backup restored.')).toBeVisible();
  await expect(page.getByLabel('New cards per day')).toHaveValue('0');
  await closeSettings(page);
  await expectCounters(page, { New: 0, Review: 2 });
  await page.reload();
  await expectCounters(page, { New: 0, Review: 2 });
});

test('cancelling a reset keeps progress', async ({ page }) => {
  await openApp(page, seeded);
  await button(page, 'Settings').click();
  await resetProgress(page, 'Cancel');
  await closeSettings(page);
  await expectCounters(page, { Review: 2 });
  await page.reload();
  await expectCounters(page, { Review: 2 });
});

for (const [kind, content] of [['is not JSON', 'not a backup'], ['is some other JSON', '{"hello":"world"}']]) {
  test(`a file that ${kind} is rejected and progress is untouched`, async ({ page }) => {
    await openApp(page, seeded);
    await button(page, 'Settings').click();
    await importFile(page, { name: 'wrong.json', mimeType: 'application/json', buffer: Buffer.from(content) });
    await expect(page.getByText('That file is not a valid backup.')).toBeVisible();
    await closeSettings(page);
    await expectCounters(page, { Review: 2 });
    await page.reload();
    await expectCounters(page, { Review: 2 });
  });
}
