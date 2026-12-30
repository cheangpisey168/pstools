import { inflateSync } from 'node:zlib';
import { test, expect, devices, webkit } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';

test('mobile editor exports flattened A4 pages and native Word text', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en/tools/cv-builder/');
  await page.locator('#f-fullName').fill('Morgan Test');
  await page.getByRole('tab', { name: 'Design' }).click();
  const font = 'C:/Windows/Fonts/georgia.ttf';
  if (existsSync(font)) {
    await page.locator('#cv-custom-font').setInputFiles(font);
    await expect(page.locator('#cv-font-preset')).toHaveValue('custom');
    await expect(page.locator('[data-save]')).toHaveAttribute('data-save', 'saved');
    await page.reload();
    await expect(page.locator('#cv-pages-stack')).toHaveAttribute('data-custom-font', '');
  }
  if (!existsSync(font)) await page.getByRole('tab', { name: 'Profile' }).click();
  await page.locator('#f-fullName').fill('Morgan Sample');
  const [pdfDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.click('#btn-export-pdf')
  ]);
  const pdf = readFileSync(await pdfDownload.path()).toString('latin1');
  await page.getByRole('tab', { name: 'Live Preview' }).click();
  const sheets = page.locator('#cv-pages-stack .cv-sheet');
  await expect(sheets.first()).toBeInViewport();
  const count = await sheets.count();
  expect(pdf.match(/\/Type \/Page\b/g)).toHaveLength(count);
  expect(pdf.match(/\/Subtype \/Image/g)?.length).toBeGreaterThanOrEqual(count);
  expect(pdf).not.toContain('Morgan Sample');
  const box = (await sheets.first().boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(390);
  const [wordDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.click('#btn-export-docx')
  ]);
  // The native OOXML generator writes uncompressed ZIP entries.
  const word = readFileSync(await wordDownload.path()).toString('utf8');
  expect(word).toContain('<w:t ');
  expect(word.toUpperCase()).toContain('MORGAN SAMPLE');
  expect(word).not.toContain('w:documentProtection');
  if (existsSync(font)) expect(word).toContain('w:ascii="Georgia"');
});

test('PDF contains the preview header color and selected accent tint', async ({ page }) => {
  await page.goto('/en/tools/cv-builder/', { waitUntil: 'networkidle' });
  await page.getByRole('tab', { name: 'Design' }).click();
  await page.getByLabel('Custom accent color').fill('#973567');
  const sheet = page.locator('#cv-pages-stack .cv-sheet').first();
  const header = sheet.locator('.mc-header');
  await expect(header).toHaveCSS('background-color', 'rgb(151, 53, 103)');
  // A scoped preview style must survive even outside the preview container.
  await page.addStyleTag({ content: '#cv-pages-stack .mc-header {background-color:#306b53}' });
  await expect(header).toHaveCSS('background-color', 'rgb(48, 107, 83)');
  await page.evaluate(() => document.fonts.ready);
  const samples = await sheet.evaluate((el) => {
    const bounds = el.getBoundingClientRect();
    return ['.mc-header', '.mc-contact-bar'].map((selector) => {
      const node = el.querySelector(selector)!;
      const box = node.getBoundingClientRect();
      const color = getComputedStyle(node).backgroundColor;
      return {
        y: (box.y + box.height / 2 - bounds.y) / bounds.height,
        rgb: color.match(/\d+/g)!.map(Number)
      };
    });
  });
  const [file] = await Promise.all([page.waitForEvent('download'), page.click('#btn-export-pdf')]);
  const bytes = readFileSync(await file.path());
  const start = bytes.indexOf('/Subtype /Image');
  const stream = bytes.indexOf('stream\n', start);
  const info = bytes.subarray(start, stream).toString('ascii');
  expect(info).toContain('/DeviceRGB');
  expect(info).toContain('/Predictor 11');
  const width = Number(info.match(/\/Width (\d+)/)?.[1]);
  const height = Number(info.match(/\/Height (\d+)/)?.[1]);
  const pixels = inflateSync(bytes.subarray(stream + 7));
  // With PNG Sub prediction the first RGB pixel of every row is stored literally.
  for (const { y, rgb } of samples) {
    const offset = Math.floor(y * height) * (1 + width * 3);
    expect(pixels[offset]).toBe(1);
    expect([...pixels.subarray(offset + 1, offset + 4)]).toEqual(rgb);
  }
});

test('resize, remember, collapse and reset the editor width', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/en/tools/cv-builder/');
  const divider = page.getByRole('separator', { name: 'Resize editor' });
  const panel = page.locator('#editor-panel');
  await expect(panel).toHaveCSS('width', '445px');
  const bounds = (await divider.boundingBox())!;
  await page.mouse.move(bounds.x + 9, bounds.y + 200);
  await page.mouse.down();
  await page.mouse.move(bounds.x + 109, bounds.y + 200, { steps: 5 });
  await page.mouse.up();
  await expect(panel).toHaveCSS('width', '545px');
  await page.reload();
  await expect(panel).toHaveCSS('width', '545px');
  await divider.press('ArrowLeft');
  await expect(panel).toHaveCSS('width', '535px');
  const toggle = page.getByRole('button', { name: 'Toggle editor sidebar' });
  await toggle.click();
  await expect(divider).toBeHidden();
  await expect(panel).toBeHidden();
  await toggle.click();
  await expect(panel).toHaveCSS('width', '535px');
  await divider.dblclick();
  await expect(panel).toHaveCSS('width', '445px');
  await divider.press('End');
  await expect(page.locator('.preview-panel')).toHaveCSS('width', '380px');
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(divider).toBeHidden();
  await expect(panel).toHaveCSS('width', '390px');
});

for (const profile of ['Pixel 5', 'iPhone 13']) {
  test(
    profile + ' touch downloads keep the A4 header across the page and Word editable',
    async ({ browser, baseURL }) => {
      const apple = profile === 'iPhone 13';
      test.skip(
        apple && !existsSync(webkit.executablePath()),
        'Install Playwright WebKit for iPhone coverage'
      );
      const engine = apple ? await webkit.launch({ channel: 'webkit' }) : browser;
      const page = await engine.newPage({ ...devices[profile], baseURL });
      try {
        await page.goto('/en/tools/cv-builder/', { waitUntil: 'domcontentloaded' });
        await page.locator('#f-fullName').fill('Mobile Test');
        await page.getByRole('tab', { name: 'Design' }).tap();
        await page.getByLabel('Custom accent color').fill('#973567');
        await expect(page.locator('#cv-pages-stack .mc-header').first()).toHaveCSS(
          'background-color',
          'rgb(151, 53, 103)'
        );
        const dialog = page.getByRole('dialog');
        for (const format of ['pdf', 'docx']) {
          await page.tap('#btn-export-' + format);
          const [download] = await Promise.all([
            page.waitForEvent('download'),
            dialog.getByRole('link', { name: 'Download' }).tap()
          ]);
          const file = readFileSync(await download.path());
          if (format === 'docx') {
            expect(file.toString('utf8')).toContain('MOBILE TEST');
            expect(file.toString('utf8')).toContain('<w:t ');
          } else {
            const start = file.indexOf('/Subtype /Image');
            const stream = file.indexOf('stream\n', start);
            const info = file.subarray(start, stream).toString('ascii');
            expect(info).toContain('/Predictor 11');
            const width = Number(info.match(/\/Width (\d+)/)?.[1]);
            const pixels = inflateSync(file.subarray(stream + 7));
            // Decode a row near the top, before the text and photo start.
            const row = (width * 3 + 1) * 12;
            expect(pixels[row]).toBe(1);
            const color = [0, 0, 0];
            for (let x = 0; x < width * 0.95; x++) {
              for (let c = 0; c < 3; c++)
                color[c] = (color[c]! + pixels[row + 1 + x * 3 + c]!) % 256;
            }
            expect(color).toEqual([151, 53, 103]);
          }
          await dialog.getByRole('button', { name: 'Close' }).tap();
        }
      } finally {
        await page.close();
        if (apple) await engine.close();
      }
    }
  );
}

test('PS Tools keeps long CV footers readable without adding branding', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.locator('.brand')).toHaveText('PS Tools');
  await expect(page).toHaveTitle(/PS Tools/);
  await page.goto('/en/tools/cv-builder/');
  const title =
    'Senior Product Designer and International Business Development Director ' +
    'DigitalTransformation'.repeat(7);
  await page.locator('#f-jobTitle').fill(title);
  await page.getByRole('tab', { name: 'Design' }).click();
  const templates = page.locator('.editor-fields select').first();
  const ids = await templates
    .locator('option')
    .evaluateAll((options) => options.map((o) => o.getAttribute('value')!));
  expect(ids).toHaveLength(10);
  for (const id of ids) {
    await templates.selectOption(id);
    const footers = page.locator('#cv-pages-stack .tpl-' + id + ' .cv-page-footer');
    await expect(footers.first().locator('.cv-footer-title')).toContainText(title);
    await expect(footers.first()).not.toContainText('PS Tools');
    expect(
      await footers.evaluateAll((items) =>
        items.every((item) => {
          const label = item.querySelector('.cv-footer-title')!;
          const sheet = item.closest('.cv-sheet')!;
          const rect = label.getBoundingClientRect();
          const bounds = sheet.getBoundingClientRect();
          return (
            label.scrollWidth <= label.clientWidth + 1 &&
            item.getBoundingClientRect().bottom <= bounds.bottom + 1 &&
            rect.right < item.querySelector('.cv-page-count')!.getBoundingClientRect().left &&
            (!sheet.classList.contains('tpl-navy-sidebar') ||
              rect.left >= bounds.left + (bounds.width * 65) / 210)
          );
        })
      ),
      id
    ).toBe(true);
  }
  await page.getByLabel('Page numbers').uncheck();
  await expect(page.locator('#cv-pages-stack .cv-page-footer')).toHaveCount(0);
  const [word] = await Promise.all([page.waitForEvent('download'), page.click('#btn-export-docx')]);
  const docx = readFileSync(await word.path()).toString('utf8');
  expect(docx).not.toContain('PS Tools');
  expect(docx).not.toContain('word/footer1.xml');
});
