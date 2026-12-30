import type { CvData } from '../types/cv';
import { isCurrentPreview, renderCvPagesToDom } from '../templates/renderTemplates';
import templateCss from '../templates/templates.css?inline';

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

// Use the browser's own text shaping, layout and SVG renderer for Khmer,
// template decorations and cropped portraits. Never capture toolbar or zoom.
async function rasterize(sheet: HTMLElement, fonts: string, scale: number) {
  const copy = sheet.cloneNode(true) as HTMLElement;
  copy.style.boxShadow = 'none';
  copy.style.borderRadius = '0';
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
  const css = document.createElement('style');
  css.textContent =
    fonts +
    '\n*,::before,::after{box-sizing:border-box;margin:0;padding:0;border:0 solid}img,svg{display:block;vertical-align:middle}\n' +
    templateCss;
  const wrapper = document.createElement('div');
  wrapper.lang = document.documentElement.lang;
  wrapper.append(css, copy);
  const { width, height } = sheet.getBoundingClientRect();
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const markup = new XMLSerializer().serializeToString(wrapper);
  // Keep the foreignObject at CSS page size. WebKit can ignore SVG viewBox
  // scaling for HTML content, so apply the output scale only in drawImage.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><foreignObject width="100%" height="100%">${markup}</foreignObject></svg>`;
  const image = new Image();
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await image.decode();
  await new Promise(requestAnimationFrame);
  return encodePage(canvas, image);
}

// Free each backing store before allocating the next page on memory-limited phones.
function encodePage(canvas: HTMLCanvasElement, image?: HTMLImageElement) {
  try {
    if (image) {
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      if (!ctx.getImageData(10, 10, 1, 1).data[3]) throw new Error('Empty page');
    }
    const png = canvas.toDataURL('image/png');
    if (!png.startsWith('data:image/png')) throw new Error('Invalid page');
    return png;
  } finally {
    canvas.width = canvas.height = 0;
  }
}

export async function createCvPdf(data: CvData, pagesContainer: HTMLElement): Promise<File> {
  const scale = window.matchMedia('(pointer: coarse)').matches ? 2 : 2.5;
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
  // Keep zoom, scroll offsets and editor chrome out of the full-size A4 snapshot.
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-10000px;top:0;width:210mm;pointer-events:none';
  host.setAttribute('aria-hidden', 'true');
  const stack = document.createElement('div');
  const sandbox = document.createElement('div');
  host.append(stack, sandbox);
  pagesContainer.ownerDocument.body.append(host);
  try {
    const ready = isCurrentPreview(pagesContainer, data) && document.fonts.status === 'loaded';
    const source = ready ? pagesContainer : stack;
    if (!ready) {
      // A click immediately after editing can beat the debounced preview.
      await renderCvPagesToDom(data, stack, sandbox);
    }
    const sheets = Array.from(source.querySelectorAll<HTMLElement>('.cv-sheet'), cloneWithColors);
    if (!sheets.length) throw new Error('No CV pages available');
    stack.style.setProperty('--cv-local', source.style.getPropertyValue('--cv-local'));
    stack.toggleAttribute('data-custom-font', source.hasAttribute('data-custom-font'));
    stack.replaceChildren(...sheets);
    await Promise.all(Array.from(stack.querySelectorAll('img'), (img) => img.decode()));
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
      let image: string;
      try {
        if (fonts === undefined) throw new Error('Cannot embed fonts');
        image = await rasterize(sheet, fonts, scale);
      } catch {
        // Some browsers restrict drawing foreignObject images into a canvas.
        const { default: html2canvas } = await import('html2canvas');
        const canvas = await html2canvas(sheet, {
          scale,
          logging: false,
          backgroundColor: '#ffffff'
        });
        image = encodePage(canvas);
      }
      if (i) pdf.addPage('a4', 'portrait');
      pdf.addImage(image, 'PNG', 0, 0, 210, 297, undefined, 'FAST');
    }
  } finally {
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
