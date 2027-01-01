import { inflateSync } from 'node:zlib';
import { existsSync, readFileSync } from 'node:fs';
import { test, expect, devices, webkit, firefox, type Page } from '@playwright/test';

interface DecodedPdfPage {
  width: number;
  height: number;
  rgb: Uint8Array;
}

interface RelativeBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface QuadrantRgb {
  tl: [number, number, number];
  tr: [number, number, number];
  bl: [number, number, number];
  br: [number, number, number];
  uniqueBuckets: number;
}

const ALL_TEMPLATES = [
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
] as const;

/**
 * Decodes every raster page image (/Subtype /Image with FlateDecode + Predictor 11)
 * embedded inside a jsPDF document so tests can inspect real output pixels.
 */
function extractAllPdfPageImages(pdfBytes: Buffer): DecodedPdfPage[] {
  const pages: DecodedPdfPage[] = [];
  let cursor = 0;

  while (cursor < pdfBytes.length) {
    const start = pdfBytes.indexOf('/Subtype /Image', cursor);
    if (start === -1) break;
    const streamMarker = pdfBytes.indexOf('stream\n', start);
    if (streamMarker === -1) break;
    const endStream = pdfBytes.indexOf('\nendstream', streamMarker);
    if (endStream === -1) break;

    const dict = pdfBytes.subarray(start, streamMarker).toString('ascii');
    const width = Number(dict.match(/\/Width (\d+)/)?.[1] || 0);
    const height = Number(dict.match(/\/Height (\d+)/)?.[1] || 0);

    // Only decode full-page RGB image streams (skip SMask / grayscale alpha masks if any)
    if (width > 200 && height > 200 && dict.includes('/DeviceRGB')) {
      const compressed = pdfBytes.subarray(streamMarker + 7, endStream);
      const raw = inflateSync(compressed);
      const rgb = new Uint8Array(width * height * 3);

      if (dict.includes('/Predictor 11')) {
        const stride = 1 + width * 3;
        for (let y = 0; y < height; y++) {
          const rowOff = y * stride;
          const filter = raw[rowOff];
          for (let x = 0; x < width; x++) {
            for (let c = 0; c < 3; c++) {
              const val = raw[rowOff + 1 + x * 3 + c]!;
              const left = x > 0 ? rgb[(y * width + (x - 1)) * 3 + c]! : 0;
              rgb[(y * width + x) * 3 + c] = filter === 1 ? (val + left) & 0xff : val;
            }
          }
        }
      } else {
        rgb.set(raw.subarray(0, rgb.length));
      }

      pages.push({ width, height, rgb });
    }

    cursor = endStream + 10;
  }

  return pages;
}

function sampleAvgRgb(
  img: DecodedPdfPage,
  rx0: number,
  ry0: number,
  rx1: number,
  ry1: number
): [number, number, number] {
  const x0 = Math.max(0, Math.min(img.width - 1, Math.floor(rx0 * img.width)));
  const x1 = Math.max(x0, Math.min(img.width - 1, Math.floor(rx1 * img.width)));
  const y0 = Math.max(0, Math.min(img.height - 1, Math.floor(ry0 * img.height)));
  const y1 = Math.max(y0, Math.min(img.height - 1, Math.floor(ry1 * img.height)));
  let r = 0;
  let g = 0;
  let b = 0;
  let n = 0;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const i = (y * img.width + x) * 3;
      r += img.rgb[i]!;
      g += img.rgb[i + 1]!;
      b += img.rgb[i + 2]!;
      n++;
    }
  }
  return [Math.round(r / n), Math.round(g / n), Math.round(b / n)];
}

function inspectPhotoQuadrants(img: DecodedPdfPage, box: RelativeBox): QuadrantRgb {
  // Sample centered sub-patches inside each of the 4 quadrants (inset from borders/rounded corners)
  const tl = sampleAvgRgb(
    img,
    box.x + box.w * 0.2,
    box.y + box.h * 0.2,
    box.x + box.w * 0.4,
    box.y + box.h * 0.4
  );
  const tr = sampleAvgRgb(
    img,
    box.x + box.w * 0.6,
    box.y + box.h * 0.2,
    box.x + box.w * 0.8,
    box.y + box.h * 0.4
  );
  const bl = sampleAvgRgb(
    img,
    box.x + box.w * 0.2,
    box.y + box.h * 0.6,
    box.x + box.w * 0.4,
    box.y + box.h * 0.8
  );
  const br = sampleAvgRgb(
    img,
    box.x + box.w * 0.6,
    box.y + box.h * 0.6,
    box.x + box.w * 0.8,
    box.y + box.h * 0.8
  );

  const buckets = new Set<string>();
  const x0 = Math.max(0, Math.floor((box.x + box.w * 0.15) * img.width));
  const x1 = Math.min(img.width - 1, Math.floor((box.x + box.w * 0.85) * img.width));
  const y0 = Math.max(0, Math.floor((box.y + box.h * 0.15) * img.height));
  const y1 = Math.min(img.height - 1, Math.floor((box.y + box.h * 0.85) * img.height));
  for (let y = y0; y <= y1; y += 2) {
    for (let x = x0; x <= x1; x += 2) {
      const i = (y * img.width + x) * 3;
      buckets.add(`${img.rgb[i]! >> 4},${img.rgb[i + 1]! >> 4},${img.rgb[i + 2]! >> 4}`);
    }
  }

  return { tl, tr, bl, br, uniqueBuckets: buckets.size };
}

function expectFourColorPortrait(q: QuadrantRgb, label: string): void {
  // Top-left: Red (#e11d48)
  expect(q.tl[0], `${label} TL red`).toBeGreaterThan(175);
  expect(q.tl[1], `${label} TL green`).toBeLessThan(90);
  expect(q.tl[2], `${label} TL blue`).toBeLessThan(110);

  // Top-right: Green (#16a34a)
  expect(q.tr[0], `${label} TR red`).toBeLessThan(90);
  expect(q.tr[1], `${label} TR green`).toBeGreaterThan(135);
  expect(q.tr[2], `${label} TR blue`).toBeLessThan(110);

  // Bottom-left: Blue (#2563eb)
  expect(q.bl[0], `${label} BL red`).toBeLessThan(90);
  expect(q.bl[1], `${label} BL green`).toBeLessThan(130);
  expect(q.bl[2], `${label} BL blue`).toBeGreaterThan(175);

  // Bottom-right: Yellow (#facc15)
  expect(q.br[0], `${label} BR red`).toBeGreaterThan(200);
  expect(q.br[1], `${label} BR green`).toBeGreaterThan(165);
  expect(q.br[2], `${label} BR blue`).toBeLessThan(90);
}

/**
 * Verifies the photo fills all four edges of its frame completely (no dark/empty
 * strip on the right, left, top, or bottom of the inner frame box).
 */
function expectEdgeToEdgeFill(img: DecodedPdfPage, box: RelativeBox, label: string): void {
  // Right edge inside top-right (green) and bottom-right (yellow) quadrants: x = 0.88..0.95
  const rightTop = sampleAvgRgb(
    img,
    box.x + box.w * 0.88,
    box.y + box.h * 0.2,
    box.x + box.w * 0.95,
    box.y + box.h * 0.42
  );
  const rightBottom = sampleAvgRgb(
    img,
    box.x + box.w * 0.88,
    box.y + box.h * 0.58,
    box.x + box.w * 0.95,
    box.y + box.h * 0.8
  );
  // Left edge inside top-left (red) and bottom-left (blue) quadrants: x = 0.05..0.12
  const leftTop = sampleAvgRgb(
    img,
    box.x + box.w * 0.05,
    box.y + box.h * 0.2,
    box.x + box.w * 0.12,
    box.y + box.h * 0.42
  );
  expect(rightTop[1], `${label} right-top edge must be green (no dark right strip)`).toBeGreaterThan(130);
  expect(rightTop[0], `${label} right-top edge red channel`).toBeLessThan(95);
  expect(rightBottom[0], `${label} right-bottom edge must be yellow (R)`).toBeGreaterThan(195);
  expect(rightBottom[1], `${label} right-bottom edge must be yellow (G)`).toBeGreaterThan(160);
  expect(leftTop[0], `${label} left-top edge must be red (R)`).toBeGreaterThan(170);
}

/**
 * Inserts a valid EXIF APP1 header with Orientation tag (0x0112) right after JPEG SOI (FF D8).
 */
function injectExifOrientation(jpeg: Buffer, orientation: number): Buffer {
  expect(jpeg[0]).toBe(0xff);
  expect(jpeg[1]).toBe(0xd8);
  const app1 = Buffer.from([
    0xff, 0xe1, // APP1 marker
    0x00, 0x22, // length = 34 bytes
    0x45, 0x78, 0x69, 0x66, 0x00, 0x00, // "Exif\0\0"
    0x4d, 0x4d, // Big-endian "MM"
    0x00, 0x2a, // TIFF magic 42
    0x00, 0x00, 0x00, 0x08, // IFD0 offset = 8
    0x00, 0x01, // 1 directory entry
    0x01, 0x12, // Tag: Orientation
    0x00, 0x03, // Type: SHORT
    0x00, 0x00, 0x00, 0x01, // Count: 1
    0x00, orientation & 0xff, 0x00, 0x00, // Value
    0x00, 0x00, 0x00, 0x00 // Next IFD offset = 0
  ]);
  return Buffer.concat([jpeg.subarray(0, 2), app1, jpeg.subarray(2)]);
}

async function generatePortraitBuffer(
  page: Page,
  mime: 'image/png' | 'image/jpeg' | 'image/webp',
  width = 400,
  height = 480
): Promise<Buffer> {
  const b64 = await page.evaluate(
    ({ m, w, h }) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d')!;
      const hw = Math.floor(w / 2);
      const hh = Math.floor(h / 2);
      ctx.fillStyle = '#e11d48';
      ctx.fillRect(0, 0, hw, hh);
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(hw, 0, w - hw, hh);
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(0, hh, hw, h - hh);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(hw, hh, w - hw, h - hh);
      return c.toDataURL(m, 0.95).split(',')[1]!;
    },
    { m: mime, w: width, h: height }
  );
  return Buffer.from(b64, 'base64');
}

async function measurePreviewPhotoBox(page: Page, isTouch = false): Promise<RelativeBox> {
  if (isTouch) {
    await page.locator('.mobile-view-bar [role="tab"]').nth(1).tap();
    await expect(page.locator('#cv-pages-stack .cv-photo-frame').first()).toBeVisible();
  }
  const box = await page.evaluate(() => {
    const sheet = document.querySelector('#cv-pages-stack .cv-sheet')!;
    const img = sheet.querySelector('.cv-photo-frame img')!;
    const sb = sheet.getBoundingClientRect();
    const ib = img.getBoundingClientRect();
    return {
      x: (ib.left - sb.left) / sb.width,
      y: (ib.top - sb.top) / sb.height,
      w: ib.width / sb.width,
      h: ib.height / sb.height
    };
  });
  if (isTouch) {
    await page.locator('.mobile-view-bar [role="tab"]').first().tap();
  }
  return box;
}

async function exportPdfBytesDesktop(page: Page): Promise<Buffer> {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.click('#btn-export-pdf')
  ]);
  return readFileSync(await download.path());
}

async function exportPdfBytesTouch(page: Page): Promise<Buffer> {
  await page.tap('#btn-export-pdf');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible({ timeout: 25_000 });
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    dialog.getByRole('link', { name: /Download|ទាញយក/ }).tap()
  ]);
  const bytes = readFileSync(await download.path());
  await dialog.getByRole('button', { name: /Close|បិទ/ }).tap();
  return bytes;
}

test.describe('PDF Profile Photo Visual Regression Suite', () => {
  test('all 10 CV templates render the uploaded 4-color portrait accurately in exported PDF', async ({
    page
  }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/en/tools/cv-builder/', { waitUntil: 'networkidle' });

    const portrait = await generatePortraitBuffer(page, 'image/png', 400, 480);
    await page.locator('input[type="file"][accept*="image/"]').setInputFiles({
      name: 'portrait-4color.png',
      mimeType: 'image/png',
      buffer: portrait
    });
    await expect(page.locator('#cv-pages-stack .cv-photo-frame img').first()).toHaveAttribute(
      'src',
      /^data:image\/(jpeg|png);base64,/
    );

    await page.getByRole('tab', { name: 'Design' }).click();
    const templateSelect = page.locator('.editor-fields select').first();

    for (const tpl of ALL_TEMPLATES) {
      await templateSelect.selectOption(tpl);
      await expect(page.locator(`#cv-pages-stack .tpl-${tpl} .cv-photo-frame img`).first()).toBeVisible();
      const box = await measurePreviewPhotoBox(page);
      const pdfBytes = await exportPdfBytesDesktop(page);
      const pages = extractAllPdfPageImages(pdfBytes);
      expect(pages.length, `${tpl} page count`).toBeGreaterThanOrEqual(1);
      const q = inspectPhotoQuadrants(pages[0]!, box);
      expectFourColorPortrait(q, tpl);
      expectEdgeToEdgeFill(pages[0]!, box, tpl);
    }
  });

  test('supports Default SVG, JPEG, PNG, WebP, high-res portrait, transparent PNG, EXIF rotation, and circular crop', async ({
    page
  }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/en/tools/cv-builder/', { waitUntil: 'networkidle' });
    const fileInput = page.locator('input[type="file"][accept*="image/"]');

    // 1. Default SVG placeholder
    const defaultBox = await measurePreviewPhotoBox(page);
    const defaultPdf = extractAllPdfPageImages(await exportPdfBytesDesktop(page));
    const defaultQ = inspectPhotoQuadrants(defaultPdf[0]!, defaultBox);
    expect(defaultQ.uniqueBuckets, 'Default SVG should have rich non-blank silhouette').toBeGreaterThan(8);

    // 2. Uploaded JPEG
    const jpegBuf = await generatePortraitBuffer(page, 'image/jpeg', 480, 600);
    await fileInput.setInputFiles({ name: 'photo.jpg', mimeType: 'image/jpeg', buffer: jpegBuf });
    await page.waitForTimeout(150);
    expectFourColorPortrait(
      inspectPhotoQuadrants(extractAllPdfPageImages(await exportPdfBytesDesktop(page))[0]!, defaultBox),
      'Uploaded JPEG'
    );

    // 3. Uploaded WebP
    const webpBuf = await generatePortraitBuffer(page, 'image/webp', 480, 600);
    await fileInput.setInputFiles({ name: 'photo.webp', mimeType: 'image/webp', buffer: webpBuf });
    await page.waitForTimeout(150);
    expectFourColorPortrait(
      inspectPhotoQuadrants(extractAllPdfPageImages(await exportPdfBytesDesktop(page))[0]!, defaultBox),
      'Uploaded WebP'
    );

    // 4. High-resolution portrait (2400x3200)
    const hiresBuf = await generatePortraitBuffer(page, 'image/jpeg', 2400, 3200);
    await fileInput.setInputFiles({ name: 'hires-portrait.jpg', mimeType: 'image/jpeg', buffer: hiresBuf });
    await page.waitForTimeout(200);
    expectFourColorPortrait(
      inspectPhotoQuadrants(extractAllPdfPageImages(await exportPdfBytesDesktop(page))[0]!, defaultBox),
      'High-res 2400x3200 Portrait'
    );

    // 5. Transparent PNG (bright magenta center circle on transparent canvas)
    const transparentPngB64 = await page.evaluate(() => {
      const c = document.createElement('canvas');
      c.width = 400;
      c.height = 480;
      const ctx = c.getContext('2d')!;
      ctx.clearRect(0, 0, 400, 480);
      ctx.fillStyle = '#d946ef';
      ctx.beginPath();
      ctx.arc(200, 240, 110, 0, Math.PI * 2);
      ctx.fill();
      return c.toDataURL('image/png').split(',')[1]!;
    });
    await fileInput.setInputFiles({
      name: 'transparent-avatar.png',
      mimeType: 'image/png',
      buffer: Buffer.from(transparentPngB64, 'base64')
    });
    await expect(page.locator('#cv-pages-stack .cv-photo-frame img').first()).toHaveAttribute(
      'src',
      /^data:image\/png;base64,/
    );
    const transPage = extractAllPdfPageImages(await exportPdfBytesDesktop(page))[0]!;
    const centerRgb = sampleAvgRgb(
      transPage,
      defaultBox.x + defaultBox.w * 0.42,
      defaultBox.y + defaultBox.h * 0.42,
      defaultBox.x + defaultBox.w * 0.58,
      defaultBox.y + defaultBox.h * 0.58
    );
    expect(centerRgb[0], 'Transparent PNG center magenta R').toBeGreaterThan(180);
    expect(centerRgb[1], 'Transparent PNG center magenta G').toBeLessThan(110);
    expect(centerRgb[2], 'Transparent PNG center magenta B').toBeGreaterThan(190);
    // Corner inside frame should reveal frame background (#edf2f7), not magenta
    const cornerRgb = sampleAvgRgb(
      transPage,
      defaultBox.x + defaultBox.w * 0.08,
      defaultBox.y + defaultBox.h * 0.08,
      defaultBox.x + defaultBox.w * 0.14,
      defaultBox.y + defaultBox.h * 0.14
    );
    expect(cornerRgb[0]).toBeGreaterThan(220);
    expect(cornerRgb[1]).toBeGreaterThan(225);
    expect(cornerRgb[2]).toBeGreaterThan(230);

    // 6. Rotated JPEG with EXIF Orientation = 6 (90° CW):
    // Raw landscape pixels: LEFT = Red, RIGHT = Blue.
    // After 90° CW EXIF rotation: TOP = Red, BOTTOM = Blue.
    const rawLandscapeJpegB64 = await page.evaluate(() => {
      const c = document.createElement('canvas');
      c.width = 480;
      c.height = 360;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#e11d48';
      ctx.fillRect(0, 0, 240, 360);
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(240, 0, 240, 360);
      return c.toDataURL('image/jpeg', 0.95).split(',')[1]!;
    });
    const exifRotatedJpeg = injectExifOrientation(Buffer.from(rawLandscapeJpegB64, 'base64'), 6);
    await fileInput.setInputFiles({
      name: 'exif-rotated.jpg',
      mimeType: 'image/jpeg',
      buffer: exifRotatedJpeg
    });
    await page.waitForTimeout(200);
    const exifPage = extractAllPdfPageImages(await exportPdfBytesDesktop(page))[0]!;
    const topHalf = sampleAvgRgb(
      exifPage,
      defaultBox.x + defaultBox.w * 0.25,
      defaultBox.y + defaultBox.h * 0.15,
      defaultBox.x + defaultBox.w * 0.75,
      defaultBox.y + defaultBox.h * 0.35
    );
    const bottomHalf = sampleAvgRgb(
      exifPage,
      defaultBox.x + defaultBox.w * 0.25,
      defaultBox.y + defaultBox.h * 0.65,
      defaultBox.x + defaultBox.w * 0.75,
      defaultBox.y + defaultBox.h * 0.85
    );
    expect(topHalf[0], 'EXIF-rotated top must be red (R)').toBeGreaterThan(175);
    expect(topHalf[2], 'EXIF-rotated top must be red (B)').toBeLessThan(110);
    expect(bottomHalf[0], 'EXIF-rotated bottom must be blue (R)').toBeLessThan(90);
    expect(bottomHalf[2], 'EXIF-rotated bottom must be blue (B)').toBeGreaterThan(175);

    // 7. Circular crop verification on dark header
    const solidGreen = await page.evaluate(() => {
      const c = document.createElement('canvas');
      c.width = 400;
      c.height = 400;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(0, 0, 400, 400);
      return c.toDataURL('image/png').split(',')[1]!;
    });
    await fileInput.setInputFiles({
      name: 'solid-green.png',
      mimeType: 'image/png',
      buffer: Buffer.from(solidGreen, 'base64')
    });
    await page.getByLabel('Photo shape').selectOption('circle');
    await expect(page.locator('#cv-pages-stack .cv-photo-frame.shape-circle')).toBeVisible();
    const circleBox = await measurePreviewPhotoBox(page);
    const circlePage = extractAllPdfPageImages(await exportPdfBytesDesktop(page))[0]!;
    const circleCenter = sampleAvgRgb(
      circlePage,
      circleBox.x + circleBox.w * 0.4,
      circleBox.y + circleBox.h * 0.4,
      circleBox.x + circleBox.w * 0.6,
      circleBox.y + circleBox.h * 0.6
    );
    const outerCorner = sampleAvgRgb(
      circlePage,
      circleBox.x + circleBox.w * 0.01,
      circleBox.y + circleBox.h * 0.01,
      circleBox.x + circleBox.w * 0.04,
      circleBox.y + circleBox.h * 0.04
    );
    expect(circleCenter[1], 'Circle center must be green').toBeGreaterThan(135);
    expect(outerCorner[1], 'Outside circle corner must NOT be green').toBeLessThan(100);
  });

  test('IndexedDB reload, JSON import, no-photo CV, multi-page CV, Khmer CV, and corrupt-photo error handling', async ({
    page
  }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/en/tools/cv-builder/', { waitUntil: 'networkidle' });
    const fileInput = page.locator('input[type="file"][accept*="image/"]');

    // Upload 4-color portrait & wait for IndexedDB save
    const portrait = await generatePortraitBuffer(page, 'image/png', 400, 480);
    await fileInput.setInputFiles({
      name: 'persisted.png',
      mimeType: 'image/png',
      buffer: portrait
    });
    await expect(page.locator('#cv-pages-stack .cv-photo-frame img').first()).toHaveAttribute(
      'src',
      /^data:image\/(jpeg|png);base64,/
    );
    await expect(page.locator('[data-save]')).toHaveAttribute('data-save', 'saved');

    // 1. Corrupt file upload must show actionable error and NOT wipe existing valid photo
    await fileInput.setInputFiles({
      name: 'corrupt.jpg',
      mimeType: 'image/jpeg',
      buffer: Buffer.from('not-a-real-jpeg-image')
    });
    await expect(page.locator('.toast-container[role="status"]')).toContainText(
      /Unable to process|Unsupported/i
    );
    await expect(page.locator('#cv-pages-stack .cv-photo-frame img').first()).toHaveAttribute(
      'src',
      /^data:image\/(jpeg|png);base64,/
    );

    // 2. Reload page -> photo restored from IndexedDB -> exports cleanly to PDF
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('#cv-pages-stack .cv-photo-frame img').first()).toHaveAttribute(
      'src',
      /^data:image\/(jpeg|png);base64,/
    );
    const box = await measurePreviewPhotoBox(page);
    expectFourColorPortrait(
      inspectPhotoQuadrants(extractAllPdfPageImages(await exportPdfBytesDesktop(page))[0]!, box),
      'Reloaded IndexedDB photo'
    );

    // 3. JSON backup export + import preserves photo in PDF
    const backupJson = await page.evaluate(() => {
      const api = (window as unknown as { __CV_STUDIO__: { getState: () => unknown } }).__CV_STUDIO__;
      return JSON.stringify(api.getState());
    });
    // Remove photo first
    await page.getByRole('button', { name: 'Remove' }).click();
    await expect(page.locator('#cv-pages-stack .cv-photo-frame')).toHaveCount(0);

    // 4. CV without a profile photo exports cleanly with NO photo injected
    const noPhotoPage = extractAllPdfPageImages(await exportPdfBytesDesktop(page))[0]!;
    const noPhotoRegion = sampleAvgRgb(
      noPhotoPage,
      box.x + box.w * 0.2,
      box.y + box.h * 0.2,
      box.x + box.w * 0.8,
      box.y + box.h * 0.8
    );
    // Header navy color (#1B365D -> [27, 54, 93]) occupies that area instead of a photo
    expect(noPhotoRegion[0]).toBeLessThan(60);
    expect(noPhotoRegion[2]).toBeGreaterThan(60);

    // Import JSON backup containing the 4-color photo
    await page.getByRole('tab', { name: 'Design' }).click();
    await page.locator('details summary').first().click();
    await page.locator('input[type="file"][accept*="json"]').setInputFiles({
      name: 'cv-backup.json',
      mimeType: 'application/json',
      buffer: Buffer.from(backupJson, 'utf8')
    });
    await expect(page.locator('#cv-pages-stack .cv-photo-frame img').first()).toBeVisible();
    expectFourColorPortrait(
      inspectPhotoQuadrants(extractAllPdfPageImages(await exportPdfBytesDesktop(page))[0]!, box),
      'Imported JSON backup photo'
    );

    // 5. Multi-page CV: photo appears ONLY on Page 1, NOT duplicated on Page 2
    await page.evaluate(() => {
      const data = JSON.parse(
        window.localStorage.getItem('executive_cv_studio_data_v2') || '{}'
      );
      const baseExp = data.experience[0];
      data.experience = Array.from({ length: 8 }, (_, idx) => ({
        ...baseExp,
        id: `exp-multi-${idx}`,
        role: `Principal Systems Architect ${idx + 1}`,
        company: `Global Enterprise Group ${idx + 1}`,
        bullets: [
          'Led architecture modernization across 20 distributed microservices and enterprise data pipelines.',
          'Mentored cross-functional engineering teams on reliability, performance profiling, and security.',
          'Delivered zero-downtime cloud migrations improving latency and throughput across regions.'
        ]
      }));
      window.localStorage.setItem('executive_cv_studio_data_v2', JSON.stringify(data));
    });
    // Import multi-page payload cleanly via JSON import to update active store + IndexedDB
    const multiJson = await page.evaluate(() =>
      window.localStorage.getItem('executive_cv_studio_data_v2') || '{}'
    );
    await page.locator('input[type="file"][accept*="json"]').setInputFiles({
      name: 'multipage.json',
      mimeType: 'application/json',
      buffer: Buffer.from(multiJson, 'utf8')
    });
    await expect(page.locator('#cv-pages-stack .cv-sheet')).toHaveCount(2, { timeout: 10_000 });
    const multiPages = extractAllPdfPageImages(await exportPdfBytesDesktop(page));
    expect(multiPages.length).toBeGreaterThanOrEqual(2);
    expectFourColorPortrait(inspectPhotoQuadrants(multiPages[0]!, box), 'Multi-page Page 1 photo');
    // Page 2 top-right area should be clean white page background, NOT a duplicate photo
    const page2TopRight = sampleAvgRgb(
      multiPages[1]!,
      box.x + box.w * 0.2,
      box.y + box.h * 0.2,
      box.x + box.w * 0.8,
      box.y + box.h * 0.8
    );
    expect(page2TopRight[0]).toBeGreaterThan(230);
    expect(page2TopRight[1]).toBeGreaterThan(230);
    expect(page2TopRight[2]).toBeGreaterThan(230);

    // 6. Khmer CV (/km/tools/cv-builder/) with Khmer content & 4-color photo
    await page.goto('/km/tools/cv-builder/', { waitUntil: 'networkidle' });
    await page.locator('#f-fullName').fill('សុខា វណ្ណៈ');
    await page.locator('input[type="file"][accept*="image/"]').setInputFiles({
      name: 'khmer-portrait.png',
      mimeType: 'image/png',
      buffer: portrait
    });
    await page.waitForTimeout(200);
    const kmBox = await measurePreviewPhotoBox(page);
    expectFourColorPortrait(
      inspectPhotoQuadrants(extractAllPdfPageImages(await exportPdfBytesDesktop(page))[0]!, kmBox),
      'Khmer CV PDF photo'
    );

    // 7. Unrenderable/broken photo in state triggers actionable bilingual error (no silent blank PDF)
    const brokenJson = JSON.stringify({
      version: 2,
      personal: {
        fullName: 'សុខា វណ្ណៈ',
        photo: 'data:image/jpeg;base64,INVALID_CORRUPT_PAYLOAD'
      },
      settings: { showPhoto: true, template: 'modern-corporate' }
    });
    await page.locator('#editor-panel [role="tab"]').nth(2).click();
    await page.locator('details summary').first().click();
    await page.locator('input[type="file"][accept*="json"]').setInputFiles({
      name: 'broken-photo.json',
      mimeType: 'application/json',
      buffer: Buffer.from(brokenJson, 'utf8')
    });
    await page.waitForTimeout(150);
    await page.click('#btn-export-pdf');
    await expect(page.locator('.toast-container[role="status"]')).toContainText('រូបថតប្រវត្តិរូប', {
      timeout: 15_000
    });
  });

  const deviceProfiles: {
    name: string;
    engine: 'chromium' | 'webkit' | 'firefox';
    contextOptions: Parameters<typeof webkit.launch>[0] extends never
      ? Record<string, unknown>
      : Record<string, unknown>;
    isTouch: boolean;
  }[] = [
    {
      name: 'Playwright WebKit Desktop',
      engine: 'webkit',
      contextOptions: { viewport: { width: 1280, height: 900 } },
      isTouch: false
    },
    {
      name: 'Android Chrome (Pixel 5)',
      engine: 'chromium',
      contextOptions: devices['Pixel 5'],
      isTouch: true
    },
    {
      name: 'iPhone 13 (WebKit)',
      engine: 'webkit',
      contextOptions: devices['iPhone 13'],
      isTouch: true
    },
    {
      name: 'iPhone 15 (WebKit)',
      engine: 'webkit',
      contextOptions: devices['iPhone 15'],
      isTouch: true
    },
    {
      name: 'Desktop Firefox',
      engine: 'firefox',
      contextOptions: { viewport: { width: 1280, height: 900 } },
      isTouch: false
    }
  ];

  for (const profile of deviceProfiles) {
    test(`${profile.name} exports visible profile photo pixels across corporate, dark sidebar & executive templates`, async ({
      browser,
      baseURL
    }) => {
      test.setTimeout(90_000);
      if (profile.engine === 'webkit') {
        test.skip(!existsSync(webkit.executablePath()), 'Playwright WebKit is not installed');
      }
      if (profile.engine === 'firefox') {
        test.skip(!existsSync(firefox.executablePath()), 'Playwright Firefox is not installed');
      }

      const launched =
        profile.engine === 'webkit'
          ? await webkit.launch({ channel: 'webkit' })
          : profile.engine === 'firefox'
            ? await firefox.launch()
            : null;
      const activeBrowser = launched ?? browser;
      const page = await activeBrowser.newPage({ ...profile.contextOptions, baseURL });

      try {
        await page.goto('/en/tools/cv-builder/', { waitUntil: 'networkidle' });
        const portrait = await generatePortraitBuffer(page, 'image/png', 400, 480);
        await page.locator('input[type="file"][accept*="image/"]').setInputFiles({
          name: 'device-portrait.png',
          mimeType: 'image/png',
          buffer: portrait
        });
        await page.waitForTimeout(250);

        for (const tpl of ['modern-corporate', 'navy-sidebar', 'executive-professional'] as const) {
          if (tpl !== 'modern-corporate') {
            if (profile.isTouch) {
              await page.getByRole('tab', { name: 'Design' }).tap();
            } else {
              await page.getByRole('tab', { name: 'Design' }).click();
            }
            await page.locator('.editor-fields select').first().selectOption(tpl);
            await page.waitForTimeout(200);
          }

          const box = await measurePreviewPhotoBox(page, profile.isTouch);
          const pdfBytes = profile.isTouch
            ? await exportPdfBytesTouch(page)
            : await exportPdfBytesDesktop(page);
          const pages = extractAllPdfPageImages(pdfBytes);
          expect(pages.length, `${profile.name} ${tpl} page count`).toBeGreaterThanOrEqual(1);
          const q = inspectPhotoQuadrants(pages[0]!, box);
          expectFourColorPortrait(q, `${profile.name} | ${tpl}`);
          expectEdgeToEdgeFill(pages[0]!, box, `${profile.name} | ${tpl}`);
        }

        // Also test a wide 16:9 landscape photo cropped into the portrait frame (edge-to-edge, no dark right strip)
        if (profile.isTouch) {
          await page.getByRole('tab', { name: 'Profile' }).tap();
        } else {
          await page.getByRole('tab', { name: 'Profile' }).click();
        }
        const landscape = await generatePortraitBuffer(page, 'image/jpeg', 1200, 675);
        await page.locator('input[type="file"][accept*="image/"]').setInputFiles({
          name: 'wide-landscape.jpg',
          mimeType: 'image/jpeg',
          buffer: landscape
        });
        await page.waitForTimeout(200);
        const wideBox = await measurePreviewPhotoBox(page, profile.isTouch);
        const widePdf = profile.isTouch
          ? await exportPdfBytesTouch(page)
          : await exportPdfBytesDesktop(page);
        const widePages = extractAllPdfPageImages(widePdf);
        expectFourColorPortrait(
          inspectPhotoQuadrants(widePages[0]!, wideBox),
          `${profile.name} | 16:9 landscape`
        );
        expectEdgeToEdgeFill(widePages[0]!, wideBox, `${profile.name} | 16:9 landscape`);
      } finally {
        await page.close();
        if (launched) await launched.close();
      }
    });
  }

  test('iPhone 15 (WebKit) html2canvas fallback aligns photo frame edge-to-edge without dark strip', async ({
    baseURL
  }) => {
    test.setTimeout(60_000);
    test.skip(!existsSync(webkit.executablePath()), 'Playwright WebKit is not installed');
    const wk = await webkit.launch({ channel: 'webkit' });
    const page = await wk.newPage({ ...devices['iPhone 15'], baseURL });
    try {
      await page.goto('/en/tools/cv-builder/', { waitUntil: 'networkidle' });
      // Force snapshotFonts() to fail so pdfExporter exercises the html2canvas fallback path
      await page.evaluate(() => {
        const origFetch = window.fetch;
        window.fetch = (input, init) => {
          if (String(input).includes('fonts.gstatic.com')) {
            return Promise.reject(new Error('Forced font snapshot failure'));
          }
          return origFetch(input, init);
        };
      });
      const portrait = await generatePortraitBuffer(page, 'image/jpeg', 600, 450);
      await page.locator('input[type="file"][accept*="image/"]').setInputFiles({
        name: 'fallback-portrait.jpg',
        mimeType: 'image/jpeg',
        buffer: portrait
      });
      await page.waitForTimeout(250);
      const box = await measurePreviewPhotoBox(page, true);
      const pdfBytes = await exportPdfBytesTouch(page);
      const pages = extractAllPdfPageImages(pdfBytes);
      expect(pages.length).toBeGreaterThanOrEqual(1);
      expectFourColorPortrait(inspectPhotoQuadrants(pages[0]!, box), 'iPhone 15 html2canvas fallback');
      expectEdgeToEdgeFill(pages[0]!, box, 'iPhone 15 html2canvas fallback');
    } finally {
      await page.close();
      await wk.close();
    }
  });
});
