import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';

const SHOT_DIR =
  'C:\\Users\\ASUS\\.gemini\\antigravity-cli\\brain\\de5f59ad-1ead-4721-8f84-cf8532479799\\screenshots\\v2';
fs.mkdirSync(SHOT_DIR, { recursive: true });

const VIEWPORT_WIDTHS = [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920];

test.describe('ProTools Studio V2.0 — Responsive, Bilingual, SEO & AdSense Guard', () => {
  test('zero horizontal overflow, zero console errors, zero ad requests across all 9 viewports in EN and KM', async ({
    page
  }) => {
    const consoleErrors: string[] = [];
    const adRequests: string[] = [];
    page.on('pageerror', (e) => consoleErrors.push(e.message));
    page.on('request', (req) => {
      if (/googlesyndication|doubleclick|pagead/i.test(req.url())) {
        adRequests.push(req.url());
      }
    });

    for (const lang of ['en', 'km'] as const) {
      await page.setViewportSize({ width: 1440, height: 900 });
      const res = await page.goto(`/${lang}/`, { waitUntil: 'networkidle' });
      expect(res?.status()).toBe(200);
      expect(await page.locator('html').getAttribute('lang')).toBe(lang);

      if (lang === 'km') {
        expect(await page.locator('html').getAttribute('data-ads-eligible')).toBe('false');
      }

      for (const width of VIEWPORT_WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1
        );
        expect(overflow, `Overflow detected on /${lang}/ at ${width}px`).toBe(false);
      }
    }

    expect(consoleErrors).toEqual([]);
    expect(adRequests).toEqual([]);
  });

  test('captures all required screenshots (EN/KM, Light/Dark, Desktop/Mobile) and tests theme + mobile nav', async ({
    page
  }) => {
    // Desktop EN Light
    await page.setViewportSize({ width: 1440, height: 960 });
    await page.goto('/en/', { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(SHOT_DIR, 'v2-desktop-en-light.png') });

    // Switch to Dark mode via header ThemeSwitcher and verify persistence across reload
    await page.locator('header button[aria-haspopup="menu"]').first().click();
    await page.locator('[role="menuitemradio"]').nth(1).click();
    expect(await page.locator('html').getAttribute('data-theme')).toBe('dark');
    await page.screenshot({ path: path.join(SHOT_DIR, 'v2-desktop-en-dark.png') });

    await page.reload({ waitUntil: 'networkidle' });
    expect(await page.locator('html').getAttribute('data-theme')).toBe('dark');

    // Desktop KM Dark & Light
    await page.goto('/km/', { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(SHOT_DIR, 'v2-desktop-km-dark.png') });
    await page.locator('header button[aria-haspopup="menu"]').first().click();
    await page.locator('[role="menuitemradio"]').nth(0).click();
    expect(await page.locator('html').getAttribute('data-theme')).toBe('light');
    await page.screenshot({ path: path.join(SHOT_DIR, 'v2-desktop-km-light.png') });

    // Mobile EN (390x844) + Mobile Drawer open/Escape close
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/en/', { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(SHOT_DIR, 'v2-mobile-en-light.png') });

    const menuBtn = page.locator('button[aria-controls="pt-mobile-drawer"]');
    await menuBtn.click();
    await expect(page.locator('#pt-mobile-drawer')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#pt-mobile-drawer')).toBeHidden();

    // Mobile KM (390x844)
    await page.goto('/km/', { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(SHOT_DIR, 'v2-mobile-km-light.png') });
  });

  test('Executive CV Studio: migrates V1 localStorage, renders all 10 templates, preserves edits on language switch, exports PDF & DOCX', async ({
    page
  }) => {
    const consoleErrors: string[] = [];
    page.on('pageerror', (e) => consoleErrors.push(e.message));

    await page.setViewportSize({ width: 1440, height: 960 });

    // Seed legacy V1 localStorage before first visit to verify backward-compatible IndexedDB migration
    await page.addInitScript(() => {
      if (!window.localStorage.getItem('protools_v2_cv_migrated')) {
        window.localStorage.setItem(
          'executive_cv_studio_data_v2',
          JSON.stringify({
            version: 2,
            personal: {
              fullName: 'Sokha Vannak (សុខា វណ្ណៈ)',
              jobTitle: 'Senior Product Engineer',
              email: 'sokha.vannak@example.com'
            },
            settings: { template: 'modern-corporate' }
          })
        );
      }
    });

    await page.goto('/en/tools/cv-builder/', { waitUntil: 'networkidle' });
    await expect(page.locator('.cv-sheet').first()).toBeVisible({ timeout: 15000 });
    expect(await page.locator('html').getAttribute('data-ads-eligible')).toBe('false');

    // Verify migrated legacy V1 name appeared cleanly in the form & A4 preview
    await expect(page.locator('#f-fullName')).toHaveValue('Sokha Vannak (សុខា វណ្ណៈ)');

    // Capture CV Editor screenshot (desktop split view)
    await page.screenshot({ path: path.join(SHOT_DIR, 'v2-cv-editor-en-light.png') });

    // Edit input live, then switch UI language English -> Khmer in-place and confirm CV text stays untouched!
    await page.locator('#f-fullName').fill('Dara Chan (តារា ចាន់)');
    await page.locator('button[data-studio-lang="km"]').click();
    expect(await page.locator('html').getAttribute('lang')).toBe('km');
    await expect(page.locator('#btn-export-pdf')).toContainText('ទាញយក PDF');
    await expect(page.locator('#f-fullName')).toHaveValue('Dara Chan (តារា ចាន់)');

    // Test all 10 templates + lazy-loaded DOCX & PDF export engines
    const testRes = await page.evaluate(async () => {
      const api = (
        window as unknown as {
          __CV_STUDIO__: {
            selectTemplate: (id: string) => void;
            exportDocx: () => Promise<string>;
            exportPdf: () => Promise<string>;
          };
        }
      ).__CV_STUDIO__;

      const ids = [
        'modern-corporate',
        'minimalist-ats',
        'software-engineer',
        'executive-professional',
        'elegant-two-column',
        'harvard-classic',
        'swiss-clean-grid',
        'navy-sidebar',
        'right-sidebar',
        'nordic-timeline'
      ];
      for (const id of ids) {
        api.selectTemplate(id);
        await new Promise((r) => setTimeout(r, 110));
      }
      api.selectTemplate('modern-corporate');
      await new Promise((r) => setTimeout(r, 150));

      const sheets = document.querySelectorAll('.cv-sheet').length;
      const docxFile = await api.exportDocx();
      const pdfFile = await api.exportPdf();
      return { sheets, docxFile, pdfFile };
    });

    expect(testRes.sheets).toBeGreaterThanOrEqual(1);
    expect(testRes.docxFile).toMatch(/\.docx$/);
    expect(testRes.pdfFile).toMatch(/\.pdf$/);

    // Capture full-width CV Preview screenshot (collapse sidebar)
    await page.locator('button[aria-label="Toggle editor sidebar"]').click();
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(SHOT_DIR, 'v2-cv-preview-km.png') });

    expect(consoleErrors).toEqual([]);
  });

  test('guide pages, direct URL access, refresh, and custom 404 work cleanly', async ({ page }) => {
    const res1 = await page.goto('/en/guides/how-to-create-a-khmer-unicode-cv/', { waitUntil: 'networkidle' });
    expect(res1?.status()).toBe(200);
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('h1')).toContainText('Khmer Unicode CV');

    const res2 = await page.goto('/km/guides/how-to-choose-the-right-cv-template/', { waitUntil: 'networkidle' });
    expect(res2?.status()).toBe(200);
    expect(await page.locator('html').getAttribute('data-ads-eligible')).toBe('false');

    const res404 = await page.goto('/non-existent-route-test/', { waitUntil: 'networkidle' });
    expect(res404?.status()).toBe(404);
    expect(await page.locator('html').getAttribute('data-ads-eligible')).toBe('false');
  });
});
