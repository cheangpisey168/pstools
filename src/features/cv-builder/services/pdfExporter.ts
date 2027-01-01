import type { Locale } from '@/config/site';
import type { CvData } from '../types/cv';
import { isCurrentPreview, renderCvPagesToDom } from '../templates/renderTemplates';
import templateCss from '../templates/templates.css?inline';
import {
  bakeImageForCanvasExport,
  decodeImageWithTimeout,
  type BakedExportBitmap
} from './imageProcessor';

export type PdfExportErrorCode =
  | 'NO_PAGES'
  | 'PHOTO_RENDER_FAILED'
  | 'CANVAS_UNAVAILABLE'
  | 'PAGE_RENDER_FAILED';

export class PdfExportError extends Error {
  readonly code: PdfExportErrorCode;

  constructor(code: PdfExportErrorCode, message: string) {
    super(message);
    this.name = 'PdfExportError';
    this.code = code;
  }
}

export function getPdfExportErrorMessage(error: unknown, lang: Locale): string {
  const km = lang === 'km';
  if (error instanceof PdfExportError && error.code === 'PHOTO_RENDER_FAILED') {
    return km
      ? 'មិនអាចបង្ហាញរូបថតប្រវត្តិរូបក្នុងឯកសារ PDF បានទេ។ សូមបញ្ចូលរូបថត JPG ឬ PNG ម្តងទៀត ឬដករូបថតចេញ រួចសាកល្បងម្តងទៀត។'
      : 'Could not render your profile photo for PDF export. Please re-upload a JPG or PNG photo, or remove the photo and try again.';
  }
  return km
    ? 'ការទាញយក PDF បរាជ័យ។ សូមសាកល្បង បោះពុម្ព A4។'
    : 'PDF export failed. Try Print A4 -> Save as PDF.';
}

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface CornerRadii {
  tl: [number, number];
  tr: [number, number];
  br: [number, number];
  bl: [number, number];
}

interface ParsedBoxShadow {
  color: string;
  offsetX: number;
  offsetY: number;
  blur: number;
}

interface PhotoSlot {
  bitmap: BakedExportBitmap;
  frameBox: Rect;
  clipBox: Rect;
  imgBox: Rect;
  outerRadii: CornerRadii;
  innerRadii: CornerRadii;
  isCircle: boolean;
  frameBackground: string;
  borderWidth: number;
  borderColor: string;
  boxShadow: ParsedBoxShadow | null;
  objectFit: string;
  objectPosition: string;
  sheetWidth: number;
  sheetHeight: number;
}

interface PdfPhotoOverlay {
  png: string;
  xMm: number;
  yMm: number;
  wMm: number;
  hMm: number;
}

interface SourceCropRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

export interface CoverDrawRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

const FONT_READY_TIMEOUT_MS = 5000;
const SVG_DECODE_TIMEOUT_MS = 12_000;

function isTouchOrIosDevice(): { isTouch: boolean; isIOS: boolean } {
  const isTouch =
    window.matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints ?? 0) > 0;
  const ua = navigator.userAgent || '';
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (/Macintosh/i.test(ua) && (navigator.maxTouchPoints ?? 0) > 1);
  return { isTouch, isIOS };
}

/**
 * Computes an adaptive export scale that preserves sharp 2.5x desktop quality
 * while protecting iOS Safari / memory-constrained phones from oversized canvases.
 */
export function computeAdaptiveExportScale(
  sheetWidthPx: number,
  sheetHeightPx: number,
  pageCount: number,
  isTouch: boolean,
  isIOS: boolean
): number {
  let scale: number;
  if (isIOS || isTouch) {
    if (pageCount <= 2) scale = 2.0;
    else if (pageCount <= 4) scale = 1.75;
    else scale = 1.5;
  } else {
    scale = 2.5;
  }

  const safeWidth = Math.max(1, sheetWidthPx);
  const safeHeight = Math.max(1, sheetHeightPx);
  const maxPixels = isIOS || isTouch ? 4_200_000 : 8_000_000;
  const maxSide = isIOS || isTouch ? 3200 : 4096;

  const pixelCapScale = Math.sqrt(maxPixels / (safeWidth * safeHeight));
  const sideCapScale = maxSide / Math.max(safeWidth, safeHeight);
  return Math.max(0.5, Math.min(scale, pixelCapScale, sideCapScale));
}

function parsePositionAxis(token: string | undefined, defaultFraction: number): {
  mode: 'percent' | 'px';
  value: number;
} {
  if (!token) return { mode: 'percent', value: defaultFraction };
  const t = token.trim().toLowerCase();
  if (t === 'left' || t === 'top') return { mode: 'percent', value: 0 };
  if (t === 'center') return { mode: 'percent', value: 0.5 };
  if (t === 'right' || t === 'bottom') return { mode: 'percent', value: 1 };
  if (t.endsWith('%')) {
    const n = parseFloat(t);
    return Number.isFinite(n)
      ? { mode: 'percent', value: Math.max(0, Math.min(1, n / 100)) }
      : { mode: 'percent', value: defaultFraction };
  }
  const px = parseFloat(t);
  return Number.isFinite(px)
    ? { mode: 'px', value: px }
    : { mode: 'percent', value: defaultFraction };
}

/**
 * Computes exact source crop coordinates for CSS object-fit: cover and object-position.
 */
export function computeObjectFitCoverRect(
  naturalWidth: number,
  naturalHeight: number,
  destWidth: number,
  destHeight: number,
  objectPosition = '50% 15%'
): SourceCropRect {
  const sw = Math.max(1, naturalWidth);
  const sh = Math.max(1, naturalHeight);
  const dw = Math.max(1, destWidth);
  const dh = Math.max(1, destHeight);

  const tokens = objectPosition.trim().split(/\s+/);
  const posX = parsePositionAxis(tokens[0], 0.5);
  const posY = parsePositionAxis(tokens[1], 0.15);

  const srcRatio = sw / sh;
  const dstRatio = dw / dh;

  if (srcRatio > dstRatio) {
    // Source is wider than box: crop horizontally
    const cropH = sh;
    const cropW = sh * dstRatio;
    const maxOffset = Math.max(0, sw - cropW);
    const sx =
      posX.mode === 'percent'
        ? maxOffset * posX.value
        : Math.max(0, Math.min(maxOffset, (-posX.value * sh) / dh));
    return { sx, sy: 0, sw: cropW, sh: cropH };
  }

  // Source is taller than or equal to box: crop vertically
  const cropW = sw;
  const cropH = sw / dstRatio;
  const maxOffset = Math.max(0, sh - cropH);
  const sy =
    posY.mode === 'percent'
      ? maxOffset * posY.value
      : Math.max(0, Math.min(maxOffset, (-posY.value * sw) / dw));
  return { sx: 0, sy, sw: cropW, sh: cropH };
}

/**
 * Computes the exact destination rectangle for 5-argument ctx.drawImage(source, x, y, w, h)
 * inside an active clip path to match CSS object-fit: cover + object-position without
 * triggering iOS Safari CoreGraphics 9-argument drawImage sub-rect cropping bugs.
 */
export function computeObjectFitCoverDrawRect(
  sourceWidth: number,
  sourceHeight: number,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  objectPosition = '50% 15%'
): CoverDrawRect {
  const sw = Math.max(1, sourceWidth);
  const sh = Math.max(1, sourceHeight);
  const safeW = Math.max(1, dw);
  const safeH = Math.max(1, dh);

  const tokens = objectPosition.trim().split(/\s+/);
  const posX = parsePositionAxis(tokens[0], 0.5);
  const posY = parsePositionAxis(tokens[1], 0.15);

  // Guarantee full edge-to-edge coverage even under subpixel rounding
  const coverScale = Math.max(safeW / sw, safeH / sh);
  const renderW = Math.max(safeW, sw * coverScale);
  const renderH = Math.max(safeH, sh * coverScale);

  const rawX =
    posX.mode === 'percent' ? dx + (safeW - renderW) * posX.value : dx + posX.value;
  const rawY =
    posY.mode === 'percent' ? dy + (safeH - renderH) * posY.value : dy + posY.value;

  // Clamp so the drawn photo always spans [dx, dx + safeW] and [dy, dy + safeH] completely
  const x = Math.min(dx, Math.max(dx + safeW - renderW, rawX));
  const y = Math.min(dy, Math.max(dy + safeH - renderH, rawY));

  return { x, y, width: renderW, height: renderH };
}

function parseRadiusPair(
  raw: string,
  refW: number,
  refH: number,
  insetH: number,
  insetV: number
): [number, number] {
  const parts = (raw || '0px').trim().split(/\s+/);
  const xTok = parts[0] || '0px';
  const yTok = parts[1] || xTok;

  const toPx = (tok: string, ref: number) => {
    if (tok.endsWith('%')) {
      const pct = parseFloat(tok);
      return Number.isFinite(pct) ? (pct / 100) * ref : 0;
    }
    const px = parseFloat(tok);
    return Number.isFinite(px) ? px : 0;
  };

  const rx = Math.max(0, toPx(xTok, refW) - insetH);
  const ry = Math.max(0, toPx(yTok, refH) - insetV);
  return [rx, ry];
}

function parseBoxShadow(raw: string): ParsedBoxShadow | null {
  if (!raw || raw === 'none') return null;
  const colorMatch = raw.match(/rgba?\([^)]+\)/i);
  if (!colorMatch) return null;
  const color = colorMatch[0];
  const remainder = raw.replace(color, '').trim();
  const lengths = remainder.match(/-?\d+(?:\.\d+)?px/g);
  if (!lengths || lengths.length < 2) return null;
  const offsetX = parseFloat(lengths[0]!) || 0;
  const offsetY = parseFloat(lengths[1]!) || 0;
  const blur = parseFloat(lengths[2] || '0') || 0;
  if (offsetX === 0 && offsetY === 0 && blur === 0) return null;
  return { color, offsetX, offsetY, blur };
}

function scaleRadii(radii: CornerRadii, scaleX: number, scaleY: number): CornerRadii {
  return {
    tl: [radii.tl[0] * scaleX, radii.tl[1] * scaleY],
    tr: [radii.tr[0] * scaleX, radii.tr[1] * scaleY],
    br: [radii.br[0] * scaleX, radii.br[1] * scaleY],
    bl: [radii.bl[0] * scaleX, radii.bl[1] * scaleY]
  };
}

function insetRadii(radii: CornerRadii, insetX: number, insetY: number): CornerRadii {
  return {
    tl: [Math.max(0, radii.tl[0] - insetX), Math.max(0, radii.tl[1] - insetY)],
    tr: [Math.max(0, radii.tr[0] - insetX), Math.max(0, radii.tr[1] - insetY)],
    br: [Math.max(0, radii.br[0] - insetX), Math.max(0, radii.br[1] - insetY)],
    bl: [Math.max(0, radii.bl[0] - insetX), Math.max(0, radii.bl[1] - insetY)]
  };
}

function traceRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radii: CornerRadii,
  isCircle: boolean
): void {
  ctx.beginPath();
  if (isCircle) {
    ctx.ellipse(x + w / 2, y + h / 2, Math.max(0.5, w / 2), Math.max(0.5, h / 2), 0, 0, Math.PI * 2);
    ctx.closePath();
    return;
  }

  let [tlX, tlY] = radii.tl;
  let [trX, trY] = radii.tr;
  let [brX, brY] = radii.br;
  let [blX, blY] = radii.bl;

  // CSS Backgrounds & Borders Level 3 corner overlap reduction
  const f = Math.min(
    1,
    tlX + trX > 0 ? w / (tlX + trX) : 1,
    blX + brX > 0 ? w / (blX + brX) : 1,
    tlY + blY > 0 ? h / (tlY + blY) : 1,
    trY + brY > 0 ? h / (trY + brY) : 1
  );
  tlX *= f;
  tlY *= f;
  trX *= f;
  trY *= f;
  brX *= f;
  brY *= f;
  blX *= f;
  blY *= f;

  ctx.moveTo(x + tlX, y);
  ctx.lineTo(x + w - trX, y);
  if (trX > 0 && trY > 0) {
    ctx.ellipse(x + w - trX, y + trY, trX, trY, 0, -Math.PI / 2, 0);
  }
  ctx.lineTo(x + w, y + h - brY);
  if (brX > 0 && brY > 0) {
    ctx.ellipse(x + w - brX, y + h - brY, brX, brY, 0, 0, Math.PI / 2);
  }
  ctx.lineTo(x + blX, y + h);
  if (blX > 0 && blY > 0) {
    ctx.ellipse(x + blX, y + h - blY, blX, blY, 0, Math.PI / 2, Math.PI);
  }
  ctx.lineTo(x, y + tlY);
  if (tlX > 0 && tlY > 0) {
    ctx.ellipse(x + tlX, y + tlY, tlX, tlY, 0, Math.PI, Math.PI * 1.5);
  }
  ctx.closePath();
}

function measurePhotoSlots(
  sheet: HTMLElement,
  resolvedBitmaps: Map<string, BakedExportBitmap>
): PhotoSlot[] {
  const sheetRect = sheet.getBoundingClientRect();
  if (sheetRect.width <= 0 || sheetRect.height <= 0) return [];

  const slots: PhotoSlot[] = [];
  for (const img of Array.from(sheet.querySelectorAll<HTMLImageElement>('img'))) {
    const src = (img.getAttribute('src') || '').trim();
    if (!src) continue;
    const imgStyle = getComputedStyle(img);
    if (imgStyle.display === 'none' || imgStyle.visibility === 'hidden') continue;

    const frame = img.closest<HTMLElement>('.cv-photo-frame') ?? img.parentElement ?? img;
    const frameRect = frame.getBoundingClientRect();
    if (frameRect.width < 1 || frameRect.height < 1) continue;

    const bitmap = resolvedBitmaps.get(src);
    if (!bitmap) {
      throw new PdfExportError('PHOTO_RENDER_FAILED', 'Profile photo could not be decoded.');
    }

    const frameStyle = getComputedStyle(frame);
    const borderTop = parseFloat(frameStyle.borderTopWidth) || 0;
    const borderRight = parseFloat(frameStyle.borderRightWidth) || 0;
    const borderBottom = parseFloat(frameStyle.borderBottomWidth) || 0;
    const borderLeft = parseFloat(frameStyle.borderLeftWidth) || 0;

    const padTop = parseFloat(frameStyle.paddingTop) || 0;
    const padRight = parseFloat(frameStyle.paddingRight) || 0;
    const padBottom = parseFloat(frameStyle.paddingBottom) || 0;
    const padLeft = parseFloat(frameStyle.paddingLeft) || 0;

    const frameBox: Rect = {
      x: frameRect.left - sheetRect.left,
      y: frameRect.top - sheetRect.top,
      width: frameRect.width,
      height: frameRect.height
    };

    const clipBox: Rect = {
      x: frameBox.x + borderLeft,
      y: frameBox.y + borderTop,
      width: Math.max(1, frameBox.width - borderLeft - borderRight),
      height: Math.max(1, frameBox.height - borderTop - borderBottom)
    };

    // Derive the image content box deterministically from the frame's border + padding
    // so it matches CSS width:100%; height:100% regardless of DOM image decode state.
    const imgBox: Rect = {
      x: clipBox.x + padLeft,
      y: clipBox.y + padTop,
      width: Math.max(1, clipBox.width - padLeft - padRight),
      height: Math.max(1, clipBox.height - padTop - padBottom)
    };

    const outerRadii: CornerRadii = {
      tl: parseRadiusPair(frameStyle.borderTopLeftRadius, frameRect.width, frameRect.height, 0, 0),
      tr: parseRadiusPair(frameStyle.borderTopRightRadius, frameRect.width, frameRect.height, 0, 0),
      br: parseRadiusPair(
        frameStyle.borderBottomRightRadius,
        frameRect.width,
        frameRect.height,
        0,
        0
      ),
      bl: parseRadiusPair(
        frameStyle.borderBottomLeftRadius,
        frameRect.width,
        frameRect.height,
        0,
        0
      )
    };

    const innerRadii: CornerRadii = {
      tl: parseRadiusPair(
        frameStyle.borderTopLeftRadius,
        frameRect.width,
        frameRect.height,
        borderLeft,
        borderTop
      ),
      tr: parseRadiusPair(
        frameStyle.borderTopRightRadius,
        frameRect.width,
        frameRect.height,
        borderRight,
        borderTop
      ),
      br: parseRadiusPair(
        frameStyle.borderBottomRightRadius,
        frameRect.width,
        frameRect.height,
        borderRight,
        borderBottom
      ),
      bl: parseRadiusPair(
        frameStyle.borderBottomLeftRadius,
        frameRect.width,
        frameRect.height,
        borderLeft,
        borderBottom
      )
    };

    const isCircle =
      frame.classList.contains('shape-circle') ||
      (innerRadii.tl[0] >= clipBox.width * 0.49 && innerRadii.tl[1] >= clipBox.height * 0.49);

    const frameBackground =
      frameStyle.backgroundColor &&
      frameStyle.backgroundColor !== 'rgba(0, 0, 0, 0)' &&
      frameStyle.backgroundColor !== 'transparent'
        ? frameStyle.backgroundColor
        : '#edf2f7';

    const borderWidth = Math.max(borderTop, borderRight, borderBottom, borderLeft);
    const borderColor = frameStyle.borderTopColor || 'transparent';

    slots.push({
      bitmap,
      frameBox,
      clipBox,
      imgBox,
      outerRadii,
      innerRadii,
      isCircle,
      frameBackground,
      borderWidth,
      borderColor,
      boxShadow: parseBoxShadow(frameStyle.boxShadow),
      objectFit: imgStyle.objectFit || 'cover',
      objectPosition: imgStyle.objectPosition || '50% 15%',
      sheetWidth: sheetRect.width,
      sheetHeight: sheetRect.height
    });
  }
  return slots;
}

/**
 * Draws the entire unified photo frame (drop shadow, frame background/mat,
 * clipped object-fit: cover photo using 5-argument drawImage, and crisp border)
 * atomically on the target canvas so the photo and frame can never misalign.
 */
function drawPhotoSlotOnCanvas(
  ctx: CanvasRenderingContext2D,
  slot: PhotoSlot,
  scaleX: number,
  scaleY: number,
  offsetX = 0,
  offsetY = 0,
  includeShadow = true
): void {
  const avgScale = (scaleX + scaleY) / 2;

  const fx = (slot.frameBox.x - offsetX) * scaleX;
  const fy = (slot.frameBox.y - offsetY) * scaleY;
  const fw = slot.frameBox.width * scaleX;
  const fh = slot.frameBox.height * scaleY;

  const cx = (slot.clipBox.x - offsetX) * scaleX;
  const cy = (slot.clipBox.y - offsetY) * scaleY;
  const cw = slot.clipBox.width * scaleX;
  const ch = slot.clipBox.height * scaleY;

  const dx = (slot.imgBox.x - offsetX) * scaleX;
  const dy = (slot.imgBox.y - offsetY) * scaleY;
  const dw = slot.imgBox.width * scaleX;
  const dh = slot.imgBox.height * scaleY;

  const scaledOuterRadii = scaleRadii(slot.outerRadii, scaleX, scaleY);
  const scaledInnerRadii = scaleRadii(slot.innerRadii, scaleX, scaleY);

  ctx.save();
  try {
    // Always reset transform so html2canvas's leftover ctx.scale/translate cannot shift the photo.
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    // 1. Optional subtle drop shadow matching template CSS box-shadow
    if (includeShadow && slot.boxShadow) {
      ctx.save();
      ctx.shadowColor = slot.boxShadow.color;
      ctx.shadowOffsetX = slot.boxShadow.offsetX * scaleX;
      ctx.shadowOffsetY = slot.boxShadow.offsetY * scaleY;
      ctx.shadowBlur = slot.boxShadow.blur * avgScale;
      ctx.fillStyle = slot.frameBackground;
      traceRoundedRectPath(ctx, fx, fy, fw, fh, scaledOuterRadii, slot.isCircle);
      ctx.fill();
      ctx.restore();
    }

    // 2. Clip to the frame's rounded/circular padding edge & fill frame background (mat + PNG alpha)
    ctx.save();
    traceRoundedRectPath(ctx, cx, cy, cw, ch, scaledInnerRadii, slot.isCircle);
    ctx.clip();
    ctx.fillStyle = slot.frameBackground;
    ctx.fillRect(cx - 1, cy - 1, cw + 2, ch + 2);

    // 3. If frame has inner padding (e.g. Executive template 2px white mat), clip to content box
    if (
      Math.abs(dx - cx) > 0.5 ||
      Math.abs(dy - cy) > 0.5 ||
      Math.abs(dw - cw) > 0.5 ||
      Math.abs(dh - ch) > 0.5
    ) {
      ctx.beginPath();
      ctx.rect(dx, dy, dw, dh);
      ctx.clip();
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // 4. Draw baked upright bitmap with 5-argument drawImage (immune to iOS 9-arg CoreGraphics bug)
    if (slot.objectFit === 'fill') {
      ctx.drawImage(slot.bitmap.canvas, dx, dy, dw, dh);
    } else {
      const drawRect = computeObjectFitCoverDrawRect(
        slot.bitmap.width,
        slot.bitmap.height,
        dx,
        dy,
        dw,
        dh,
        slot.objectPosition
      );
      ctx.drawImage(
        slot.bitmap.canvas,
        drawRect.x,
        drawRect.y,
        drawRect.width,
        drawRect.height
      );
    }
    ctx.restore();

    // 5. Draw crisp border centered along the frame's exact border band
    if (
      slot.borderWidth > 0 &&
      slot.borderColor &&
      slot.borderColor !== 'transparent' &&
      slot.borderColor !== 'rgba(0, 0, 0, 0)'
    ) {
      const strokeW = slot.borderWidth * avgScale;
      const halfX = (slot.borderWidth / 2) * scaleX;
      const halfY = (slot.borderWidth / 2) * scaleY;
      const strokeRadii = insetRadii(scaledOuterRadii, halfX, halfY);

      ctx.save();
      ctx.strokeStyle = slot.borderColor;
      ctx.lineWidth = strokeW;
      traceRoundedRectPath(
        ctx,
        fx + halfX,
        fy + halfY,
        Math.max(1, fw - halfX * 2),
        Math.max(1, fh - halfY * 2),
        strokeRadii,
        slot.isCircle
      );
      ctx.stroke();
      ctx.restore();
    }
  } finally {
    ctx.restore();
  }
}

function sampleRegionSignature(
  ctx: CanvasRenderingContext2D,
  box: Rect,
  scaleX: number,
  scaleY: number,
  canvasWidth: number,
  canvasHeight: number
): Uint8Array | null {
  try {
    const x0 = Math.max(0, Math.floor((box.x + box.width * 0.2) * scaleX));
    const y0 = Math.max(0, Math.floor((box.y + box.height * 0.2) * scaleY));
    const x1 = Math.min(canvasWidth - 1, Math.floor((box.x + box.width * 0.8) * scaleX));
    const y1 = Math.min(canvasHeight - 1, Math.floor((box.y + box.height * 0.8) * scaleY));
    const rw = x1 - x0 + 1;
    const rh = y1 - y0 + 1;
    if (rw <= 1 || rh <= 1) return null;

    const imgData = ctx.getImageData(x0, y0, rw, rh).data;
    const samples = new Uint8Array(9 * 4);
    let idx = 0;
    for (let gy = 0; gy < 3; gy++) {
      const ly = Math.min(rh - 1, Math.round(((rh - 1) * gy) / 2));
      for (let gx = 0; gx < 3; gx++) {
        const lx = Math.min(rw - 1, Math.round(((rw - 1) * gx) / 2));
        const off = (ly * rw + lx) * 4;
        samples[idx++] = imgData[off]!;
        samples[idx++] = imgData[off + 1]!;
        samples[idx++] = imgData[off + 2]!;
        samples[idx++] = imgData[off + 3]!;
      }
    }
    return samples;
  } catch {
    return null;
  }
}

function signaturesDiffer(a: Uint8Array | null, b: Uint8Array | null): boolean {
  if (!a || !b || a.length !== b.length) return true;
  for (let i = 0; i < a.length; i++) {
    if (Math.abs(a[i]! - b[i]!) > 2) return true;
  }
  return false;
}

function sourceHasNonMatchingPixels(
  slot: PhotoSlot,
  backgroundSample: Uint8Array | null
): boolean {
  if (!backgroundSample) return true;
  const probe = document.createElement('canvas');
  probe.width = 16;
  probe.height = 16;
  try {
    const pctx = probe.getContext('2d', { willReadFrequently: true });
    if (!pctx) return true;
    pctx.drawImage(slot.bitmap.canvas, 0, 0, 16, 16);
    const data = pctx.getImageData(0, 0, 16, 16).data;
    const bgR = backgroundSample[0]!;
    const bgG = backgroundSample[1]!;
    const bgB = backgroundSample[2]!;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3]! < 10) continue;
      if (
        Math.abs(data[i]! - bgR) > 6 ||
        Math.abs(data[i + 1]! - bgG) > 6 ||
        Math.abs(data[i + 2]! - bgB) > 6
      ) {
        return true;
      }
    }
    return false;
  } catch {
    return true;
  } finally {
    probe.width = 0;
    probe.height = 0;
  }
}

/**
 * Secondary fallback: renders the unified framed photo onto a standalone PNG canvas
 * for direct insertion into jsPDF via pdf.addImage().
 */
function renderPhotoSlotToJsPdfOverlay(
  slot: PhotoSlot,
  scaleX: number,
  scaleY: number
): PdfPhotoOverlay {
  const width = Math.max(1, Math.round(slot.frameBox.width * scaleX));
  const height = Math.max(1, Math.round(slot.frameBox.height * scaleY));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  try {
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new PdfExportError('PHOTO_RENDER_FAILED', 'Canvas unavailable for photo fallback.');
    }
    drawPhotoSlotOnCanvas(ctx, slot, scaleX, scaleY, slot.frameBox.x, slot.frameBox.y, false);
    const png = canvas.toDataURL('image/png');
    if (!png.startsWith('data:image/png;base64,')) {
      throw new PdfExportError('PHOTO_RENDER_FAILED', 'Invalid PNG from photo fallback.');
    }
    return {
      png,
      xMm: (slot.frameBox.x / slot.sheetWidth) * 210,
      yMm: (slot.frameBox.y / slot.sheetHeight) * 297,
      wMm: (slot.frameBox.width / slot.sheetWidth) * 210,
      hMm: (slot.frameBox.height / slot.sheetHeight) * 297
    };
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

// SVG images cannot load remote fonts. Inline only the static font files already
// requested by this page. No CV fields or uploaded files are sent anywhere.
async function snapshotFonts() {
  const requested = new Set(performance.getEntriesByType('resource').map((entry) => entry.name));
  const sources = new Map<string, Promise<string>>();
  const rules: Promise<string>[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    if (!sheet.href?.startsWith('https://fonts.googleapis.com/')) continue;
    for (const rule of Array.from(sheet.cssRules)) {
      if (!(rule instanceof CSSFontFaceRule)) continue;
      const url = rule.style
        .getPropertyValue('src')
        .match(/https:\/\/fonts\.gstatic\.com\/[^"')\s]+/)?.[0];
      if (!url || !requested.has(url)) continue;
      if (!sources.has(url)) sources.set(url, fontData(url));
      rules.push(sources.get(url)!.then((source) => rule.cssText.replace(url, source)));
    }
  }
  return (await Promise.all(rules)).join('\n');
}

async function fontData(url: string) {
  const response = await fetch(url, {
    cache: 'force-cache',
    credentials: 'omit',
    referrerPolicy: 'no-referrer'
  });
  if (!response.ok) throw new Error('Font unavailable');
  const blob = await response.blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

async function waitForFontsReady(): Promise<void> {
  if (!document.fonts || document.fonts.status === 'loaded') return;
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => window.setTimeout(resolve, FONT_READY_TIMEOUT_MS))
    ]);
  } catch {
    // Proceed with currently available fonts
  }
}

function waitNextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

// Freeze resolved colors before detaching the A4 sheets from the preview.
// Both native SVG and the canvas fallback receive the same backgrounds and ink.
function cloneWithColors(sheet: HTMLElement) {
  const copy = sheet.cloneNode(true) as HTMLElement;
  const originals = [sheet, ...sheet.querySelectorAll<HTMLElement | SVGElement>('*')];
  const copies = [copy, ...copy.querySelectorAll<HTMLElement | SVGElement>('*')];
  const properties = [
    'color',
    'background-color',
    'background-image',
    'border-top-color',
    'border-right-color',
    'border-bottom-color',
    'border-left-color',
    'text-decoration-color',
    'fill',
    'stroke',
    'opacity'
  ];
  originals.forEach((node, index) => {
    const style = getComputedStyle(node);
    const target = copies[index]!.style;
    for (const property of properties) {
      const value = style.getPropertyValue(property);
      if (value && !value.includes('url(')) target.setProperty(property, value);
    }
  });
  return copy;
}

// Hide photo frames visually inside the serialized SVG / html2canvas clone while
// preserving their exact layout footprint, so no ghost border, drop shadow, or
// empty rectangle can ever misalign with the unified Canvas 2D photo frame.
function hidePhotoFramesInClone(root: HTMLElement): void {
  for (const img of Array.from(root.querySelectorAll('img'))) {
    const frame = img.closest<HTMLElement>('.cv-photo-frame');
    if (frame) {
      frame.style.visibility = 'hidden';
      frame.style.boxShadow = 'none';
    }
    const placeholder = root.ownerDocument.createElement('span');
    placeholder.setAttribute('aria-hidden', 'true');
    placeholder.style.cssText = 'display:block;width:100%;height:100%;visibility:hidden';
    img.replaceWith(placeholder);
  }
}

// Use the browser's own text shaping, layout and SVG renderer for Khmer,
// template decorations and typography. Never capture toolbar or zoom.
async function rasterizeSheetToCanvas(
  sheet: HTMLElement,
  fonts: string,
  scale: number,
  stripPhotos: boolean
): Promise<HTMLCanvasElement> {
  const { width, height } = sheet.getBoundingClientRect();
  if (width <= 0 || height <= 0) {
    throw new PdfExportError('PAGE_RENDER_FAILED', 'Invalid sheet layout dimensions.');
  }

  const copy = sheet.cloneNode(true) as HTMLElement;
  copy.style.boxShadow = 'none';
  copy.style.borderRadius = '0';
  copy.style.width = `${width}px`;
  copy.style.height = `${height}px`;

  const nodes = [sheet, ...sheet.querySelectorAll<HTMLElement>('*')];
  const copies = [copy, ...copy.querySelectorAll<HTMLElement>('*')];
  const properties = [
    'font-family',
    'font-size',
    'font-weight',
    'line-height',
    'letter-spacing',
    'text-transform',
    'text-align',
    'color',
    'overflow-wrap',
    'word-break',
    'list-style-type'
  ];
  nodes.forEach((node, i) => {
    const style = getComputedStyle(node);
    const target = copies[i]!;
    for (const key of properties) target.style.setProperty(key, style.getPropertyValue(key));
  });
  if (stripPhotos) {
    hidePhotoFramesInClone(copy);
  }

  const css = document.createElement('style');
  css.textContent =
    fonts +
    '\n*,::before,::after{box-sizing:border-box;margin:0;padding:0;border:0 solid;-webkit-text-size-adjust:100%;text-size-adjust:100%}img,svg{display:block;vertical-align:middle}\n' +
    templateCss;
  const wrapper = document.createElement('div');
  wrapper.lang = document.documentElement.lang;
  wrapper.style.cssText = `width:${width}px;height:${height}px;-webkit-text-size-adjust:100%;text-size-adjust:100%`;
  wrapper.append(css, copy);

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);

  const markup = new XMLSerializer().serializeToString(wrapper);
  // Keep the foreignObject at exact CSS page pixel dimensions. WebKit can ignore
  // SVG viewBox scaling for HTML content, so apply the output scale only in drawImage.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><foreignObject x="0" y="0" width="${width}" height="${height}">${markup}</foreignObject></svg>`;
  const svgSrc = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

  try {
    const image = await decodeImageWithTimeout(svgSrc, SVG_DECODE_TIMEOUT_MS);
    await waitNextFrame();
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new PdfExportError('CANVAS_UNAVAILABLE', 'Canvas unavailable');
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

    // Verify the rendered page actually painted non-transparent pixels.
    const probePoints: [number, number][] = [
      [Math.min(10, canvas.width - 1), Math.min(10, canvas.height - 1)],
      [Math.floor(canvas.width / 2), Math.floor(canvas.height / 2)]
    ];
    const hasPixels = probePoints.some(([px, py]) => ctx.getImageData(px, py, 1, 1).data[3]! > 0);
    if (!hasPixels) throw new Error('Empty page');
    return canvas;
  } catch (err) {
    canvas.width = 0;
    canvas.height = 0;
    throw err;
  }
}

async function renderSheetViaHtml2Canvas(
  sheet: HTMLElement,
  scale: number,
  stripPhotos: boolean
): Promise<HTMLCanvasElement> {
  const { width, height } = sheet.getBoundingClientRect();
  const roundedW = Math.max(1, Math.round(width));
  const roundedH = Math.max(1, Math.round(height));
  const { default: html2canvas } = await import('html2canvas');
  return html2canvas(sheet, {
    scale,
    width: roundedW,
    height: roundedH,
    windowWidth: roundedW,
    windowHeight: roundedH,
    scrollX: 0,
    scrollY: 0,
    logging: false,
    backgroundColor: '#ffffff',
    onclone: stripPhotos
      ? (clonedDoc) => {
          for (const clonedSheet of Array.from(clonedDoc.querySelectorAll<HTMLElement>('.cv-sheet'))) {
            hidePhotoFramesInClone(clonedSheet);
          }
        }
      : undefined
  });
}

function compositeAndEncodePage(
  canvas: HTMLCanvasElement,
  slots: PhotoSlot[]
): { png: string; overlays: PdfPhotoOverlay[] } {
  const overlays: PdfPhotoOverlay[] = [];
  try {
    if (slots.length > 0) {
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        throw new PdfExportError('CANVAS_UNAVAILABLE', 'Canvas context unavailable for photo.');
      }

      for (const slot of slots) {
        // Compute actual canvas scale from the rendered canvas so Math.round vs Math.floor
        // (or html2canvas scaling) can never introduce subpixel drift.
        const scaleX = canvas.width / Math.max(1, slot.sheetWidth);
        const scaleY = canvas.height / Math.max(1, slot.sheetHeight);

        const before = sampleRegionSignature(
          ctx,
          slot.imgBox,
          scaleX,
          scaleY,
          canvas.width,
          canvas.height
        );
        let compositedOk = false;
        try {
          drawPhotoSlotOnCanvas(ctx, slot, scaleX, scaleY);
          const after = sampleRegionSignature(
            ctx,
            slot.imgBox,
            scaleX,
            scaleY,
            canvas.width,
            canvas.height
          );
          compositedOk =
            signaturesDiffer(before, after) || !sourceHasNonMatchingPixels(slot, before);
        } catch {
          compositedOk = false;
        }

        if (!compositedOk) {
          // Reliable jsPDF direct image overlay fallback if page canvas compositing failed
          overlays.push(renderPhotoSlotToJsPdfOverlay(slot, scaleX, scaleY));
        }
      }
    }

    const png = canvas.toDataURL('image/png');
    if (!png.startsWith('data:image/png;base64,')) {
      throw new PdfExportError('PAGE_RENDER_FAILED', 'Invalid encoded page PNG.');
    }
    return { png, overlays };
  } finally {
    // Free each backing store before allocating the next page on memory-limited phones.
    canvas.width = 0;
    canvas.height = 0;
  }
}

export async function createCvPdf(data: CvData, pagesContainer: HTMLElement): Promise<File> {
  const { isTouch, isIOS } = isTouchOrIosDevice();
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });

  await waitForFontsReady();

  // Keep zoom, scroll offsets and editor chrome out of the full-size A4 snapshot.
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-10000px;top:0;width:210mm;pointer-events:none';
  host.setAttribute('aria-hidden', 'true');
  const stack = document.createElement('div');
  const sandbox = document.createElement('div');
  host.append(stack, sandbox);
  pagesContainer.ownerDocument.body.append(host);

  const resolvedBitmaps = new Map<string, BakedExportBitmap>();

  try {
    const ready = isCurrentPreview(pagesContainer, data) && document.fonts.status === 'loaded';
    const source = ready ? pagesContainer : stack;
    if (!ready) {
      // A click immediately after editing can beat the debounced preview.
      await renderCvPagesToDom(data, stack, sandbox);
      await waitForFontsReady();
    }
    const sheets = Array.from(source.querySelectorAll<HTMLElement>('.cv-sheet'), cloneWithColors);
    if (!sheets.length) throw new PdfExportError('NO_PAGES', 'No CV pages available');

    stack.style.setProperty('--cv-local', source.style.getPropertyValue('--cv-local'));
    stack.toggleAttribute('data-custom-font', source.hasAttribute('data-custom-font'));
    stack.replaceChildren(...sheets);

    // Flush layout inside the offscreen A4 container before measuring geometry.
    void stack.offsetHeight;
    await waitNextFrame();
    await waitNextFrame();

    // Decode and bake every required image into an upright, EXIF-free RGBA canvas bitmap.
    const uniqueSources = new Set<string>();
    for (const img of Array.from(stack.querySelectorAll<HTMLImageElement>('img'))) {
      const src = (img.getAttribute('src') || '').trim();
      if (src) uniqueSources.add(src);
    }

    const photoRequired = Boolean(
      data.settings.showPhoto && data.personal.photo && data.personal.photo.trim()
    );
    const maxPhotoDim = isIOS || isTouch ? 1000 : 1400;

    for (const src of uniqueSources) {
      try {
        const baked = await bakeImageForCanvasExport(src, maxPhotoDim);
        if (baked.width <= 0 || baked.height <= 0) {
          baked.release();
          throw new Error('Image baked dimensions invalid');
        }
        resolvedBitmaps.set(src, baked);
      } catch (err) {
        if (photoRequired) {
          throw new PdfExportError(
            'PHOTO_RENDER_FAILED',
            err instanceof Error ? err.message : 'Failed to decode required profile photo.'
          );
        }
      }
    }

    if (photoRequired && uniqueSources.size > 0 && resolvedBitmaps.size === 0) {
      throw new PdfExportError('PHOTO_RENDER_FAILED', 'Required profile photo could not be loaded.');
    }

    const firstRect = sheets[0]!.getBoundingClientRect();
    const scale = computeAdaptiveExportScale(
      firstRect.width || 794,
      firstRect.height || 1123,
      sheets.length,
      isTouch,
      isIOS
    );

    let fonts: string | undefined;
    try {
      fonts = await snapshotFonts();
      if (data.settings.customFont) {
        const family = stack.style.getPropertyValue('--cv-local');
        fonts += `@font-face{font-family:${family};src:url("${data.settings.customFont.source}")}`;
      }
    } catch {
      fonts = undefined;
    }

    for (const [i, sheet] of sheets.entries()) {
      const slots = measurePhotoSlots(sheet, resolvedBitmaps);
      const hasSlots = slots.length > 0;

      let canvas: HTMLCanvasElement;
      try {
        if (fonts === undefined) throw new Error('Cannot embed fonts');
        canvas = await rasterizeSheetToCanvas(sheet, fonts, scale, hasSlots);
      } catch {
        // Some browsers restrict drawing foreignObject images into a canvas.
        canvas = await renderSheetViaHtml2Canvas(sheet, scale, hasSlots);
      }

      const { png, overlays } = compositeAndEncodePage(canvas, slots);

      if (i) pdf.addPage('a4', 'portrait');
      pdf.addImage(png, 'PNG', 0, 0, 210, 297, undefined, 'FAST');
      for (const overlay of overlays) {
        pdf.addImage(
          overlay.png,
          'PNG',
          overlay.xMm,
          overlay.yMm,
          overlay.wMm,
          overlay.hMm,
          undefined,
          'FAST'
        );
      }
    }
  } finally {
    for (const bitmap of resolvedBitmaps.values()) {
      bitmap.release();
    }
    host.remove();
  }

  const safeName = (data.personal.fullName || 'CV')
    .trim()
    .replace(/[^a-zA-Z0-9\u1780-\u17FF]+/g, '_');
  const tplSlug = (data.settings.template || 'modern').replace(/-/g, '_');
  const filename = `${safeName}_CV_${tplSlug}.pdf`;
  return new File([pdf.output('blob')], filename, { type: 'application/pdf' });
}

export async function exportCvToPdf(data: CvData, pagesContainer: HTMLElement): Promise<string> {
  const file = await createCvPdf(data, pagesContainer);
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  return file.name;
}
