import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const host = 'https://pstools.pages.dev';
const csp = readFileSync('dist/_headers', 'utf8').match(/Content-Security-Policy: (.+)/)![1]!;
const fakeId = 'G-TEST000000';

// Serve the static build from disk. No intercepted URL is forwarded to the network.
async function mockSite(page: Page, id = fakeId, origin = host) {
  const requests: string[] = [];
  const events: string[] = [];
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/*', (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === origin) {
      const path = 'dist' + url.pathname;
      if (!path.endsWith('/')) return route.fulfill({ path });
      const body = readFileSync(path + 'index.html', 'utf8').replace(
        /data-measurement(?:="[^"]*")? /,
        'data-measurement="' + id + '" '
      );
      return route.fulfill({
        body,
        contentType: 'text/html',
        headers: { 'Content-Security-Policy': csp }
      });
    }
    if (url.hostname.startsWith('fonts.'))
      return route.fulfill({ body: '', contentType: 'text/css' });
    requests.push([request.url(), request.headers().referer, request.postData()].join(' '));
    if (url.hostname === 'www.googletagmanager.com') {
      return route.fulfill({
        contentType: 'application/javascript',
        body: `
        document.cookie = '_ga=mock; Path=/; Secure';
        const collect = args => {
          const command = Array.from(args);
          if (command[0] === 'event') fetch('https://www.google-analytics.com/g/collect',
            {method:'POST', mode:'no-cors', body:JSON.stringify(command)});
        };
        dataLayer.forEach(collect);
        dataLayer.push = collect;
      `
      });
    }
    if (url.hostname === 'www.google-analytics.com') {
      events.push(JSON.parse(request.postData()!)[1]);
      return route.fulfill({ status: 204 });
    }
    return route.abort();
  });
  return { requests, events, errors };
}

test('no tag before consent or after rejection, persistent choice, withdrawal and one page view', async ({
  page
}) => {
  const { requests, events, errors } = await mockSite(page);
  await page.goto(host + '/en/?search=private#private');
  await expect(page.locator('#analytics-consent')).toBeVisible();
  // Clicking the × dismiss button rejects analytics and persists the choice across reloads.
  await page.locator('#analytics-consent [data-close]').click();
  await expect(page.locator('#analytics-consent')).toBeHidden();
  await page.reload();
  await expect(page.locator('#analytics-consent')).toBeHidden();
  expect(await page.evaluate(() => localStorage.getItem('pt-analytics-v1'))).toBe('no');
  expect(requests).toEqual([]);
  await page.locator('[data-manage-analytics]').click();
  await page.getByRole('button', { name: 'Reject Analytics' }).click();
  await expect(page.locator('#analytics-consent')).toBeHidden();
  await page.locator('[data-manage-analytics]').click();
  await page.getByRole('button', { name: 'Accept Analytics' }).click();
  await expect.poll(() => events).toEqual(['page_view']);
  // Reopening Manage Preferences and clicking × keeps the existing accepted choice intact.
  await page.locator('[data-manage-analytics]').click();
  await page.locator('#analytics-consent [data-close]').click();
  await expect(page.locator('#analytics-consent')).toBeHidden();
  expect(await page.evaluate(() => localStorage.getItem('pt-analytics-v1'))).toBe('yes');
  await page.locator('[data-manage-analytics]').click();
  await page.getByRole('button', { name: 'Withdraw consent' }).click();
  await expect(page.locator('iframe')).toHaveCount(0);
  expect(await page.evaluate(() => document.cookie)).not.toContain('_ga=');
  await page.locator('[data-manage-analytics]').click();
  await page.locator('[data-choice=yes]').click();
  await expect.poll(() => requests.filter((r) => r.includes('gtag/js')).length).toBe(2);
  await page.locator('[data-manage-analytics]').click();
  await page.locator('[data-withdraw]').click();
  expect(events).toEqual(['page_view']);
  const count = requests.length;
  await page.reload();
  await page.locator('[data-manage-analytics]').click();
  expect(requests).toHaveLength(count);
  await page.locator('[data-choice=yes]').click();
  await expect.poll(() => events.length).toBe(2);
  await page.goto(host + '/km/guides/how-to-write-a-professional-cv/');
  await expect.poll(() => events.length).toBe(4);
  expect(events.sort()).toEqual(['guide_view', 'page_view', 'page_view', 'page_view']);
  expect(requests.join(' ')).not.toContain('private');
  expect(errors).toEqual([]);
});

for (const [label, id, origin] of [
  ['missing', '', host],
  ['invalid', 'G-???', host],
  ['preview', fakeId, 'https://abc.pstools.pages.dev'],
  ['local', fakeId, 'https://localhost']
] as const) {
  test(label + ' disables analytics even with stored consent', async ({ page }) => {
    const { requests, errors } = await mockSite(page, id, origin);
    await page.addInitScript(() => localStorage.setItem('pt-analytics-v1', 'yes'));
    await page.goto(origin + '/km/');
    await expect(page.locator('#analytics-consent')).toBeHidden();
    expect(requests).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('editor events under CSP exclude document, upload, URL and referrer data', async ({
  page
}) => {
  const { requests, events, errors } = await mockSite(page);
  await page.goto(host + '/en/tools/cv-builder/?email=private#private', {
    referer: host + '/private?q=private'
  });
  // Consent banner must never auto-popup inside the CV Builder editor.
  await expect(page.locator('#analytics-consent')).toBeHidden();
  await page.locator('#f-fullName').fill('private name');
  expect(requests).toEqual([]);
  // Manage Preferences in the Design tab remains accessible to opt in.
  await page.getByRole('tab', { name: 'Design' }).click();
  await page.locator('[data-manage-analytics]').click();
  await expect(page.locator('#analytics-consent')).toBeVisible();
  await page.locator('[data-choice=yes]').click();
  await expect.poll(() => events.length).toBe(2);
  await page.getByRole('tab', { name: 'Profile' }).click();
  await page.locator('#f-email').fill('private@example.org');
  await page.locator('input[accept="image/*"]').setInputFiles({
    name: 'private.png',
    mimeType: 'image/png',
    buffer: await page.locator('#f-email').screenshot()
  });
  await expect(page.locator('.editor-fields img[src^="data:"]').first()).toBeVisible();
  await page.getByRole('tab', { name: 'Design' }).click();
  await page.locator('.editor-fields select').first().selectOption('harvard-classic');
  await page.locator('button[aria-haspopup=menu]').first().click();
  await page.getByRole('menuitemradio', { name: 'Dark' }).click();
  await page.evaluate(() => {
    window.print = () => {
      document.body.dataset.printed = 'yes';
    };
  });
  await page.getByRole('button', { name: /Print A4/ }).click();
  await expect(page.locator('body')).toHaveAttribute('data-printed', 'yes');
  for (const format of ['docx', 'pdf']) {
    await Promise.all([page.waitForEvent('download'), page.click('#btn-export-' + format)]);
  }
  await page.locator('[data-studio-lang=km]').click();
  await expect.poll(() => events.length).toBe(8);
  expect(events.sort()).toEqual([
    'cv_pdf_export',
    'cv_print',
    'cv_template_select',
    'cv_word_export',
    'language_change',
    'page_view',
    'theme_change',
    'tool_open'
  ]);
  expect(requests.join(' ')).not.toMatch(/private|example.org|base64|data:image/);
  expect(requests.join(' ')).toContain('harvard-classic');
  expect(requests.filter((r) => r.includes('gtag/js'))).toHaveLength(1);
  expect(errors).toEqual([]);
});

test.describe('touch export', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test('closing a ready file sends nothing and repeated taps count once', async ({ page }) => {
    const { events } = await mockSite(page);
    await page.goto(host + '/en/tools/cv-builder/');
    await expect(page.locator('#analytics-consent')).toBeHidden();
    await page.getByRole('tab', { name: 'Design' }).tap();
    await page.locator('[data-manage-analytics]').tap();
    await page.locator('[data-choice=yes]').tap();
    await expect.poll(() => events.length).toBe(2);
    await page.locator('#btn-export-docx').tap();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Close' }).tap();
    await page.locator('#btn-export-docx').tap();
    const download = dialog.getByRole('link', { name: 'Download' });
    await expect(download).toBeVisible();
    expect(events).not.toContain('cv_word_export');
    for (let i = 0; i < 2; i++) await Promise.all([page.waitForEvent('download'), download.tap()]);
    await expect.poll(() => events.filter((e) => e === 'cv_word_export')).toHaveLength(1);
  });
});
