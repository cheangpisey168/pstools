import { describe, expect, it } from 'vitest';
import {
  ImageProcessingError,
  getPhotoUploadErrorMessage,
  isHeicFile,
  isSvgSource
} from '@/features/cv-builder/services/imageProcessor';
import {
  PdfExportError,
  computeAdaptiveExportScale,
  computeObjectFitCoverDrawRect,
  computeObjectFitCoverRect,
  getPdfExportErrorMessage
} from '@/features/cv-builder/services/pdfExporter';

describe('Photo processing & PDF export helpers', () => {
  it('computes exact object-fit: cover crop for tall portrait with center 15% position', () => {
    // 400x600 tall portrait in 200x200 square frame -> crops vertically (cropW=400, cropH=400)
    // With object-position: 50% 15%, sy = (600 - 400) * 0.15 = 30
    const crop = computeObjectFitCoverRect(400, 600, 200, 200, '50% 15%');
    expect(crop.sx).toBeCloseTo(0, 3);
    expect(crop.sy).toBeCloseTo(30, 3);
    expect(crop.sw).toBeCloseTo(400, 3);
    expect(crop.sh).toBeCloseTo(400, 3);
  });

  it('computes exact object-fit: cover crop for wide landscape in portrait frame', () => {
    // 1000x500 landscape in 200x250 portrait frame (dstRatio=0.8) -> cropH=500, cropW=400
    // Centered horizontally: sx = (1000 - 400) * 0.5 = 300
    const crop = computeObjectFitCoverRect(1000, 500, 200, 250, 'center 15%');
    expect(crop.sx).toBeCloseTo(300, 3);
    expect(crop.sy).toBeCloseTo(0, 3);
    expect(crop.sw).toBeCloseTo(400, 3);
    expect(crop.sh).toBeCloseTo(500, 3);
  });

  it('computes 5-arg object-fit: cover destination rect that always covers the full frame edge-to-edge', () => {
    // Wide 16:9 landscape (1600x900) inside portrait frame (dx=100, dy=50, dw=200, dh=250)
    const landscape = computeObjectFitCoverDrawRect(1600, 900, 100, 50, 200, 250, '50% 15%');
    expect(landscape.width).toBeGreaterThanOrEqual(200);
    expect(landscape.height).toBeCloseTo(250, 3);
    expect(landscape.x).toBeLessThanOrEqual(100);
    expect(landscape.x + landscape.width).toBeGreaterThanOrEqual(300);
    expect(landscape.y).toBeCloseTo(50, 3);

    // Tall 9:16 portrait (900x1600) inside square frame (dx=20, dy=30, dw=180, dh=180) with 50% 15%
    const tall = computeObjectFitCoverDrawRect(900, 1600, 20, 30, 180, 180, '50% 15%');
    expect(tall.width).toBeCloseTo(180, 3);
    expect(tall.height).toBeCloseTo(320, 3);
    expect(tall.x).toBeCloseTo(20, 3);
    expect(tall.y).toBeCloseTo(30 - (320 - 180) * 0.15, 3);
    expect(tall.y + tall.height).toBeGreaterThanOrEqual(210);
  });

  it('preserves full desktop PDF scale while adapting iOS/mobile scale by page count', () => {
    // Desktop A4 (~794x1123): stays 2.5x without global quality reduction
    expect(computeAdaptiveExportScale(794, 1123, 1, false, false)).toBeCloseTo(2.5, 2);
    expect(computeAdaptiveExportScale(794, 1123, 3, false, false)).toBeCloseTo(2.5, 2);

    // iOS / Touch A4: adaptive 2.0 -> 1.75 -> 1.5
    expect(computeAdaptiveExportScale(794, 1123, 1, true, true)).toBeCloseTo(2.0, 2);
    expect(computeAdaptiveExportScale(794, 1123, 3, true, true)).toBeCloseTo(1.75, 2);
    expect(computeAdaptiveExportScale(794, 1123, 5, true, true)).toBeCloseTo(1.5, 2);

    // Clamps extreme sheet dimensions under safe canvas pixel limits
    const clamped = computeAdaptiveExportScale(2000, 3000, 1, true, true);
    expect(2000 * clamped * 3000 * clamped).toBeLessThanOrEqual(4_200_005);
  });

  it('detects HEIC/HEIF files and SVG sources accurately', () => {
    expect(isHeicFile(new File(['x'], 'IMG_001.HEIC', { type: '' }))).toBe(true);
    expect(isHeicFile(new File(['x'], 'photo.heif', { type: 'image/heif' }))).toBe(true);
    expect(isHeicFile(new File(['x'], 'photo.jpg', { type: 'image/jpeg' }))).toBe(false);

    expect(isSvgSource('data:image/svg+xml;charset=utf-8,%3Csvg%3E')).toBe(true);
    expect(isSvgSource('/images/avatar.svg')).toBe(true);
    expect(isSvgSource('data:image/jpeg;base64,/9j/')).toBe(false);
  });

  it('provides actionable bilingual error messages for photo upload and PDF export failures', () => {
    const heicErr = new ImageProcessingError('HEIC_UNSUPPORTED', 'HEIC unsupported');
    expect(getPhotoUploadErrorMessage(heicErr, 'en')).toContain('HEIC/HEIF');
    expect(getPhotoUploadErrorMessage(heicErr, 'km')).toContain('HEIC/HEIF');

    const badFmt = new ImageProcessingError('UNSUPPORTED_FORMAT', 'Bad format');
    expect(getPhotoUploadErrorMessage(badFmt, 'en')).toContain('JPG, PNG, or WebP');
    expect(getPhotoUploadErrorMessage(badFmt, 'km')).toContain('JPG, PNG');

    const pdfPhotoErr = new PdfExportError('PHOTO_RENDER_FAILED', 'Photo failed');
    expect(getPdfExportErrorMessage(pdfPhotoErr, 'en')).toContain('profile photo');
    expect(getPdfExportErrorMessage(pdfPhotoErr, 'km')).toContain('រូបថតប្រវត្តិរូប');
  });
});
