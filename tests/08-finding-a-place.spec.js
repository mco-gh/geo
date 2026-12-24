const { test, expect } = require('@playwright/test');
const { card, progress, openApp } = require('./helpers');

test('places can be found by name, capital, topic and status, then opened', async ({ page }) => {
  await openApp(page, {
    settings: {},
    progress: progress({ fra: card(30, 10), pacific: card(10, 3), africa: card(0, 0) }),
  });
  await page.getByRole('link', { name: 'List' }).click();
  const search = page.getByRole('searchbox', { name: 'Search places or capitals' });
  const topic = page.getByLabel('Filter by topic');
  const status = page.getByLabel('Filter by status');
  const results = page.getByRole('listitem').filter({ has: page.getByRole('button') });
  await expect(page.getByText('580 places', { exact: true })).toBeVisible();

  // Three places are called Victoria; the Seychelles have it as their capital.
  await search.fill('victoria');
  await expect(results).toHaveCount(4);
  await expect(results.filter({ hasText: 'Seychelles' })).toContainText('Capital: Victoria');
  await topic.selectOption('Islands');
  await expect(results).toHaveCount(1);
  await expect(results).toContainText('Victoria Island');
  await topic.selectOption('All topics');

  await search.fill('reykjavik'); // accents are optional
  await expect(results).toHaveCount(1);
  await expect(results).toContainText('Iceland');

  await search.fill('zzzz');
  await expect(page.getByText('No places match.')).toBeVisible();
  await expect(results).toHaveCount(0);

  await search.fill('');
  for (const [name, place] of [['Mastered', 'France'], ['Young', 'Pacific Ocean'], ['Learning', 'Africa']]) {
    await status.selectOption(name);
    await expect(results).toHaveCount(1);
    await expect(results.getByText(place, { exact: true })).toBeVisible();
  }
  await status.selectOption('Not seen');
  await expect(page.getByText('577 places', { exact: true })).toBeVisible();

  await status.selectOption('Mastered');
  await results.getByRole('button').click();
  const preview = page.getByRole('dialog', { name: 'France' });
  await expect(preview).toContainText('Capital Paris');
  await expect(preview).toContainText('Mastered · next review in 10 d');
  await preview.getByRole('button', { name: 'Close' }).click();
  await expect(preview).toBeHidden();
});
