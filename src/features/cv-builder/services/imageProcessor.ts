import type { Locale } from '@/config/site';

export type ImageProcessingErrorCode =
  | 'EMPTY_FILE'
  | 'FILE_TOO_LARGE'
  | 'UNSUPPORTED_FORMAT'
  | 'HEIC_UNSUPPORTED'
  | 'DECODE_FAILED'
  | 'INVALID_DIMENSIONS'
  | 'CANVAS_UNAVAILABLE'
  | 'ENCODE_FAILED';

export class ImageProcessingError extends Error {
  readonly code: ImageProcessingErrorCode;

  constructor(code: ImageProcessingErrorCode, message: string) {
    super(message);
    this.name = 'ImageProcessingError';
    this.code = code;
  }
}

const MAX_UPLOAD_BYTES = 30 * 1024 * 1024; // 30 MB hard safety cap for mobile memory
const DEFAULT_DECODE_TIMEOUT_MS = 12_000;

const SUPPORTED_EXTENSIONS = new Set([
  'jpg',
  'jpeg',
  'png',
  'webp',
  'gif',
  'avif',
  'bmp',
  'svg',
  'heic',
  'heif'
]);

const HEIC_MIME_TYPES = new Set([
  'image/heic',
  'image/heif',
  'image/heic-sequence',
  'image/heif-sequence'
]);

const ALPHA_CAPABLE_TYPES = new Set([
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/svg+xml'
]);

function getExtension(filename: string): string {
  const idx = filename.lastIndexOf('.');
  return idx >= 0 ? filename.slice(idx + 1).toLowerCase() : '';
}

export function isHeicFile(file: File): boolean {
  const mime = (file.type || '').toLowerCase();
  const ext = getExtension(file.name || '');
  return HEIC_MIME_TYPES.has(mime) || ext === 'heic' || ext === 'heif';
}

export function isSvgSource(src: string): boolean {
  return /^\s*data:image\/svg\+xml\b/i.test(src) || /\.svg(?:[?#].*)?$/i.test(src);
}

function validateUploadFile(file: File): void {
  if (!file || file.size === 0) {
    throw new ImageProcessingError('EMPTY_FILE', 'Selected image file is empty.');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new ImageProcessingError('FILE_TOO_LARGE', 'Selected image exceeds the 30 MB limit.');
  }
  const mime = (file.type || '').toLowerCase();
  const ext = getExtension(file.name || '');
  const hasImageMime = mime.startsWith('image/');
  const hasSupportedExt = SUPPORTED_EXTENSIONS.has(ext);
  // iOS Safari sometimes supplies an empty MIME type for HEIC/HEIF or camera photos.
  if (!hasImageMime && !hasSupportedExt) {
    throw new ImageProcessingError(
      'UNSUPPORTED_FORMAT',
      `Unsupported file format (${mime || ext || 'unknown'}).`
    );
  }
}

/**
 * Loads and decodes an image source with a bounded timeout and natural dimension verification.
 */
export async function decodeImageWithTimeout(
  src: string,
  timeoutMs = DEFAULT_DECODE_TIMEOUT_MS
): Promise<HTMLImageElement> {
  const trimmed = (src || '').trim();
  if (!trimmed) {
    throw new ImageProcessingError('DECODE_FAILED', 'Image source is empty.');
  }

  const img = new Image();
  img.decoding = 'sync';
  if (/^https?:/i.test(trimmed)) {
    img.crossOrigin = 'anonymous';
  }

  await new Promise<void>((resolve, reject) => {
    let settled = false;
    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new ImageProcessingError('DECODE_FAILED', 'Timed out while loading image.'));
    }, timeoutMs);

    const cleanup = () => {
      window.clearTimeout(timer);
      img.onload = null;
      img.onerror = null;
    };

    img.onload = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve();
    };
    img.onerror = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new ImageProcessingError('DECODE_FAILED', 'Failed to decode image.'));
    };

    img.src = trimmed;
    if (img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
      settled = true;
      cleanup();
      resolve();
    }
  });

  if (typeof img.decode === 'function') {
    try {
      await Promise.race([
        img.decode(),
        new Promise<void>((resolve) => window.setTimeout(resolve, Math.min(timeoutMs, 4000)))
      ]);
    } catch {
      // Some browsers reject decode() on valid SVG data URIs after onload already succeeded.
      if (!img.complete || img.naturalWidth <= 0 || img.naturalHeight <= 0) {
        throw new ImageProcessingError('DECODE_FAILED', 'Image decode verification failed.');
      }
    }
  }

  if (img.naturalWidth <= 0 || img.naturalHeight <= 0) {
    throw new ImageProcessingError(
      'INVALID_DIMENSIONS',
      'Decoded image has invalid dimensions (0x0).'
    );
  }

  return img;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () =>
      reject(new ImageProcessingError('DECODE_FAILED', 'Failed to read image file.'));
    reader.onload = () => resolve(String(reader.result || ''));
    reader.readAsDataURL(file);
  });
}

function hasTransparency(ctx: CanvasRenderingContext2D, width: number, height: number): boolean {
  try {
    const data = ctx.getImageData(0, 0, width, height).data;
    // Check every 4th pixel for speed on high-res images while catching any alpha edge.
    for (let i = 3; i < data.length; i += 16) {
      if (data[i]! < 250) return true;
    }
    return false;
  } catch {
    return false;
  }
}

function releaseCanvas(canvas: HTMLCanvasElement): void {
  canvas.width = 0;
  canvas.height = 0;
}

/**
 * Rasterizes an SVG image element into a verified PNG data URL so WebKit / iOS Safari
 * canvas compositing and cropping behave deterministically.
 */
export function rasterizeSvgToPngDataUrl(img: HTMLImageElement, targetMaxDim = 640): string {
  const natW = img.naturalWidth || 320;
  const natH = img.naturalHeight || 380;
  const scale = targetMaxDim / Math.max(natW, natH);
  const width = Math.max(1, Math.round(natW * Math.max(1, scale)));
  const height = Math.max(1, Math.round(natH * Math.max(1, scale)));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  try {
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new ImageProcessingError('CANVAS_UNAVAILABLE', 'Canvas 2D context unavailable.');
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);
    const png = canvas.toDataURL('image/png');
    if (!png.startsWith('data:image/png;base64,')) {
      throw new ImageProcessingError('ENCODE_FAILED', 'Failed to rasterize SVG image to PNG.');
    }
    return png;
  } finally {
    releaseCanvas(canvas);
  }
}

export interface BakedExportBitmap {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  release: () => void;
}

/**
 * Decodes any stored or imported image source (JPEG, PNG, WebP, SVG placeholder,
 * EXIF-oriented or oversized photo) and bakes it into an upright, EXIF-free,
 * uncompressed RGBA canvas bitmap ready for reliable 5-argument drawImage()
 * compositing on iOS Safari CoreGraphics and all desktop/mobile browsers.
 */
export async function bakeImageForCanvasExport(
  src: string,
  maxDim = 1200
): Promise<BakedExportBitmap> {
  const decoded = await decodeImageWithTimeout(src);

  const natW = decoded.naturalWidth;
  const natH = decoded.naturalHeight;
  if (natW <= 0 || natH <= 0) {
    throw new ImageProcessingError('INVALID_DIMENSIONS', 'Decoded image has invalid dimensions.');
  }

  let targetW: number;
  let targetH: number;
  if (isSvgSource(src)) {
    const svgTarget = Math.min(maxDim, 640);
    const scale = Math.max(1, svgTarget / Math.max(natW, natH));
    targetW = Math.max(1, Math.round(natW * scale));
    targetH = Math.max(1, Math.round(natH * scale));
  } else {
    const scale = Math.min(1, maxDim / Math.max(natW, natH));
    targetW = Math.max(1, Math.round(natW * scale));
    targetH = Math.max(1, Math.round(natH * scale));
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    releaseCanvas(canvas);
    throw new ImageProcessingError('CANVAS_UNAVAILABLE', 'Canvas 2D context unavailable.');
  }

  try {
    ctx.clearRect(0, 0, targetW, targetH);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    // Always use 5-argument drawImage on the full source to bake orientation & pixels cleanly.
    ctx.drawImage(decoded, 0, 0, targetW, targetH);
  } catch (err) {
    releaseCanvas(canvas);
    throw new ImageProcessingError(
      'DECODE_FAILED',
      err instanceof Error ? err.message : 'Failed to bake photo bitmap.'
    );
  }

  return {
    canvas,
    width: targetW,
    height: targetH,
    release: () => releaseCanvas(canvas)
  };
}

/**
 * Prepares any stored or imported image source (JPEG, PNG, WebP, SVG placeholder,
 * or oversized raster) into a decoded, verified raster HTMLImageElement ready for
 * direct canvas compositing in PDF export.
 */
export async function prepareImageForCanvasExport(
  src: string,
  maxDim = 1200
): Promise<HTMLImageElement> {
  const decoded = await decodeImageWithTimeout(src);

  if (isSvgSource(src)) {
    const pngUrl = rasterizeSvgToPngDataUrl(decoded, Math.min(maxDim, 640));
    return decodeImageWithTimeout(pngUrl);
  }

  const maxNatural = Math.max(decoded.naturalWidth, decoded.naturalHeight);
  if (maxNatural <= maxDim) {
    return decoded;
  }

  // Downscale oversized imported images once so iOS Safari does not upload huge textures repeatedly.
  const scale = maxDim / maxNatural;
  const width = Math.max(1, Math.round(decoded.naturalWidth * scale));
  const height = Math.max(1, Math.round(decoded.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  try {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return decoded;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(decoded, 0, 0, width, height);
    const keepPng = hasTransparency(ctx, width, height);
    const dataUrl = keepPng ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.92);
    if (!dataUrl.startsWith('data:image/')) return decoded;
    return await decodeImageWithTimeout(dataUrl);
  } finally {
    releaseCanvas(canvas);
  }
}

/**
 * Normalizes, orients, and compresses an uploaded profile photo inside the browser using
 * Canvas API so local IndexedDB storage remains fast, orientation-correct, and cross-browser
 * compatible (preserving transparency for transparent PNG/WebP uploads).
 *
 * Uses temporary Blob URLs (when available) instead of large FileReader base64 buffers
 * to keep iPhone memory usage low on high-resolution camera photos.
 */
export async function compressProfilePhoto(file: File, maxDim = 800): Promise<string> {
  validateUploadFile(file);

  const heic = isHeicFile(file);
  const canUseBlobUrl =
    typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function';

  let blobUrl: string | null = null;
  let img: HTMLImageElement;

  try {
    if (canUseBlobUrl) {
      blobUrl = URL.createObjectURL(file);
      try {
        img = await decodeImageWithTimeout(blobUrl);
      } catch (blobErr) {
        // Fallback to FileReader data URL if Blob URL decoding failed unexpectedly.
        if (heic) {
          throw new ImageProcessingError(
            'HEIC_UNSUPPORTED',
            'HEIC/HEIF image decoding is not supported by this browser.'
          );
        }
        try {
          const fallbackUrl = await readFileAsDataUrl(file);
          img = await decodeImageWithTimeout(fallbackUrl);
        } catch {
          throw blobErr;
        }
      }
    } else {
      const dataUrl = await readFileAsDataUrl(file);
      img = await decodeImageWithTimeout(dataUrl);
    }

    const natW = img.naturalWidth;
    const natH = img.naturalHeight;
    if (natW <= 0 || natH <= 0) {
      throw new ImageProcessingError('INVALID_DIMENSIONS', 'Invalid image dimensions.');
    }

    const scale = Math.min(1, maxDim / Math.max(natW, natH));
    const width = Math.max(1, Math.round(natW * scale));
    const height = Math.max(1, Math.round(natH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    try {
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        throw new ImageProcessingError('CANVAS_UNAVAILABLE', 'Canvas context unavailable.');
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      const mime = (file.type || '').toLowerCase();
      const ext = getExtension(file.name || '');
      const mayHaveAlpha =
        ALPHA_CAPABLE_TYPES.has(mime) ||
        ext === 'png' ||
        ext === 'webp' ||
        ext === 'gif' ||
        ext === 'svg' ||
        ext === 'avif';

      let output: string;
      if (mayHaveAlpha) {
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        if (hasTransparency(ctx, width, height)) {
          output = canvas.toDataURL('image/png');
        } else {
          // Opaque PNG/WebP: flatten onto white and encode as compact high-quality JPEG.
          ctx.globalCompositeOperation = 'destination-over';
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
          ctx.globalCompositeOperation = 'source-over';
          output = canvas.toDataURL('image/jpeg', 0.92);
        }
      } else {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        output = canvas.toDataURL('image/jpeg', 0.92);
      }

      if (!/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/]+=*$/.test(output)) {
        throw new ImageProcessingError('ENCODE_FAILED', 'Failed to encode normalized photo.');
      }

      return output;
    } finally {
      releaseCanvas(canvas);
    }
  } catch (err) {
    if (err instanceof ImageProcessingError) throw err;
    if (heic) {
      throw new ImageProcessingError(
        'HEIC_UNSUPPORTED',
        'HEIC/HEIF image decoding is not supported by this browser.'
      );
    }
    throw new ImageProcessingError(
      'DECODE_FAILED',
      err instanceof Error ? err.message : 'Unable to process image file.'
    );
  } finally {
    if (blobUrl) {
      URL.revokeObjectURL(blobUrl);
    }
  }
}

export function getPhotoUploadErrorMessage(error: unknown, lang: Locale): string {
  const km = lang === 'km';
  if (error instanceof ImageProcessingError) {
    switch (error.code) {
      case 'HEIC_UNSUPPORTED':
        return km
          ? 'កម្មវិធីរុករកនេះមិនគាំទ្រឯកសារ HEIC/HEIF ទេ។ សូមបម្លែងទៅជា JPG ឬ PNG រួចបញ្ចូលម្តងទៀត។'
          : 'This browser cannot decode HEIC/HEIF photos. Please convert to JPG or PNG and upload again.';
      case 'UNSUPPORTED_FORMAT':
        return km
          ? 'ប្រភេទឯកសាររូបភាពមិនត្រូវបានគាំទ្រទេ។ សូមជ្រើសរើស JPG, PNG ឬ WebP។'
          : 'Unsupported image format. Please choose a JPG, PNG, or WebP photo.';
      case 'FILE_TOO_LARGE':
        return km
          ? 'ទំហំរូបភាពធំពេក (លើស 30 MB)។ សូមជ្រើសរើសរូបភាពតូចជាងនេះ។'
          : 'Image file is too large (over 30 MB). Please choose a smaller photo.';
      case 'EMPTY_FILE':
      case 'INVALID_DIMENSIONS':
        return km
          ? 'ឯកសាររូបភាពមិនត្រឹមត្រូវ ឬទទេ។ សូមជ្រើសរើសរូបភាពផ្សេង។'
          : 'The selected image file is empty or unreadable. Please choose another photo.';
      default:
        break;
    }
  }
  return km
    ? 'មិនអាចអានរូបថតបានទេ។ សូមសាកល្បងរូបភាព JPG ឬ PNG។'
    : 'Unable to process this image. Please try a JPG or PNG photo.';
}
