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
  page.on('pageerror', error => errors.push(error.message));
  const response = await page.goto(server.resolvedUrls.local[0], { waitUntil: 'domcontentloaded' });
  assert.equal(response.status(), 200);
  await page.locator('body').getByText('Раменная Сезим', { exact: false }).first().waitFor();
  await page.locator('canvas').first().waitFor();
  await page.getByRole('button', {name: /^en$/i}).click();
  await page.getByText('Projects', {exact: true}).first().waitFor();
  assert.deepEqual(errors, []);
});
