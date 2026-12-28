import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

test('Sezim’s Ramen renders and responds to navigation', async (t) => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
  t.after(() => server.httpServer.close());
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
  t.after(() => browser.close());
  const page = await browser.newPage({ locale: 'ru-RU', viewport: { width: 1360, height: 850 } });
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const response = await page.goto(server.resolvedUrls.local[0], { waitUntil: 'domcontentloaded' });
  assert.equal(response.status(), 200);
  await page.getByRole('button', { name: 'НАЧАТЬ', exact: true }).click();
  await page.locator('body').getByText('Раменная Сезим', { exact: false }).first().waitFor();
  await page.locator('canvas').first().waitFor();
  await page.getByRole('button', { name: /^en$/i }).click();
  await page.getByText('Projects', { exact: true }).first().waitFor();
  const station = (id) => page.locator('main[data-station="' + id + '"]');
  const button = (name) => page.getByRole('button', { name, exact: true });
  await button('Order ramen').click();
  await page.getByLabel('Ramen order').waitFor();
  await page.getByRole('button', { name: /^Miso/ }).click();
  await button('Nori').click();
  await button('SEND TO THE KITCHEN').click();
  await page.getByRole('heading', { name: 'Order sent to the kitchen' }).waitFor();
  assert.match(await page.locator('.order-confirmation').innerText(), /preparing your ramen/i);
  await button('Close order').click();
  await page.locator('canvas[data-view="overview"]').waitFor();
  const download = page.waitForEvent('download');
  await button('Save scene as PNG').click();
  const photo = await download;
  assert.equal(photo.suggestedFilename(), 'sezims-ramen-izakaya-overview.png');
  const stream = await photo.createReadStream();
  const chunks = [];
  for await (const part of stream) chunks.push(part);
  const png = Buffer.concat(chunks);
  assert.equal(png.subarray(1, 4).toString(), 'PNG');
  assert.equal(png.readUInt32BE(16), 1360);
  assert.equal(png.readUInt32BE(20), 850);
  assert.ok(png.length > 20000);
  // At the fixed 1360×850 viewport, these are the projected row centres.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await button('At the counter').click();
  await page.locator('canvas[data-view="counter"]').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('canvas[data-view="overview"]').waitFor();
  await page.mouse.click(356, 315);
  await station('arcade').locator('aside canvas').waitFor();
  await page.keyboard.press('Escape');
  await button('Projects').click();
  const rows = page.locator('aside button[aria-pressed]');
  await rows.first().waitFor();
  await page.locator('canvas[data-view="projects"]').waitFor();
  for (const index of [1, 2, 3, 0]) {
    await page.mouse.click(470, 334 + index * 67);
    await page.locator('aside button[aria-pressed=true]').waitFor();
    assert.equal(await rows.nth(index).getAttribute('aria-pressed'), 'true');
  }
  await rows.nth(2).click();
  assert.equal(await rows.nth(2).getAttribute('aria-pressed'), 'true');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.reload();
  await page.getByRole('button', { name: 'START', exact: true }).click();
  await button('Projects').waitFor();
  await button('View projects ↗').click();
  await station('projects').locator('aside').waitFor();
  await page.keyboard.press('Escape');
  await station('overview').waitFor();
  await button('Tour').click();
  await button('Tour On').waitFor();
  await page.keyboard.press('5');
  await station('arcade').locator('aside canvas').waitFor();
  await button('Tour').waitFor();
  await button('Insert Coin & Start').click();
  await button('Insert Coin & Start').waitFor({ state: 'hidden' });
  await page.keyboard.press('Escape');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [index, id] of [
    'projects',
    'about',
    'hologram',
    'arcade',
    'vending',
    'articles',
    'credits',
    'overview',
  ].entries()) {
    await page
      .locator('nav button')
      .nth((index + 1) % 8)
      .click();
    await station(id).waitFor();
    if (id !== 'overview') {
      const box = await page.locator('aside').boundingBox();
      assert.ok(box.y >= 0 && box.y + box.height <= (await page.locator('nav').boundingBox()).y);
    }
  }
  await button('Order ramen').click();
  const orderBox = await page.locator('.ramen-order-panel').boundingBox();
  const dockBox = await page.locator('nav').boundingBox();
  assert.ok(orderBox.y >= 0 && orderBox.y + orderBox.height <= dockBox.y);
  await button('Close order').click();
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.startsWith('webgl') ? null : original.call(this, type, ...args);
    };
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('blocked');
      },
    });
  });
  await page.reload();
  await page.getByRole('button', { name: /^(НАЧАТЬ|START)$/ }).click();
  await page.getByRole('status').waitFor();
  await button('Проекты').click();
  await station('projects').locator('aside').waitFor();
  await button('Обо мне').click();
  await page.locator('aside a[href^="mailto:"]').waitFor();
  assert.deepEqual(errors, []);
});
