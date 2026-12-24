const { test, expect } = require('@playwright/test');
const { openApp, button } = require('./helpers');

/** The colors a user sees at points on the map, given as fractions of its width and height. */
async function colorsAt(page, points) {
  const map = page.getByRole('img', { name: 'Map with one place highlighted' });
  const png = (await map.screenshot({ animations: 'disabled' })).toString('base64');
  return page.evaluate(async ({ png, points }) => {
    const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
    const context = new OffscreenCanvas(image.width, image.height).getContext('2d');
    context.drawImage(image, 0, 0);
    return points.map(([x, y]) => context.getImageData(x * image.width, y * image.height, 1, 1).data.join());
  }, { png, points });
}

/** The button on the front of the card; the back, turned away, has its own. */
const zoomButton = (page, way) => button(page, `Zoom ${way}`).first();

// On France's own map: France is in the middle, Germany top right, Spain bottom left.
const FRANCE = [0.5, 0.5], GERMANY = [0.68, 0.28], SPAIN = [0.34, 0.8], CORNER = [0.02, 0.02];

test('the place asked about stands out on the map, which zooms out to the globe and back', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openApp(page, { settings: { newPerDay: 1 } });
  await expect(page.getByText('Name this country')).toBeVisible();

  const [france, germany, spain] = await colorsAt(page, [FRANCE, GERMANY, SPAIN]);
  expect(germany).toBe(spain); // ordinary land
  expect(france).not.toBe(germany); // highlighted

  // From out in space, France is still highlighted, and the corner is beyond the edge of the globe.
  await zoomButton(page, 'out').click();
  await expect(zoomButton(page, 'in')).toBeVisible();
  const [franceFar, space] = await colorsAt(page, [FRANCE, CORNER]);
  expect(franceFar).toBe(france);

  await zoomButton(page, 'in').click();
  await expect(zoomButton(page, 'out')).toBeVisible();
  expect(await colorsAt(page, [FRANCE, GERMANY, SPAIN])).toEqual([france, germany, spain]);
  expect((await colorsAt(page, [CORNER]))[0]).not.toBe(space);
});
