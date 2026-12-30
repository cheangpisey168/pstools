import type { CvSettings } from '../types/cv';

type CustomFont = NonNullable<CvSettings['customFont']>;

// Read the actual family from the OpenType name table. Word resolves family names, not filenames.
function familyName(buffer: ArrayBuffer) {
  const view = new DataView(buffer);
  const u16 = (pos: number) => view.getUint16(pos);
  for (let i = 0; i < u16(4); i++) {
    const entry = 12 + i * 16;
    if (view.getUint32(entry) !== 0x6e616d65) continue; // name
    const start = view.getUint32(entry + 8);
    const strings = start + u16(start + 4);
    let fallback = '';
    for (let j = 0; j < u16(start + 2); j++) {
      const record = start + 6 + j * 12;
      if (u16(record + 6) !== 1 || ![0, 3].includes(u16(record))) continue;
      const bytes = new Uint8Array(buffer, strings + u16(record + 10), u16(record + 8));
      const name = new TextDecoder('utf-16be').decode(bytes).trim();
      if (!name || name.length > 128 || Array.from(name).some((c) => c.charCodeAt(0) < 32))
        continue;
      if (u16(record + 4) === 0x0409) return name;
      fallback ||= name;
    }
    if (fallback) return fallback;
  }
  throw new Error('Missing OpenType family name');
}

let serial = 0;
const faces = new WeakMap<CustomFont, FontFace>();

export async function loadCustomFont(font: CustomFont) {
  let face = faces.get(font);
  if (!face) {
    if (!/^data:font\/(ttf|otf);base64,[A-Za-z0-9+/]+=*$/.test(font.source)) {
      throw new Error('Expected a local font');
    }
    face = new FontFace('CvLocal' + ++serial, 'url("' + font.source + '")');
    faces.set(font, face);
  }
  await face.load();
  document.fonts.add(face);
  return face.family;
}

export async function readCustomFont(file: File): Promise<CustomFont> {
  if (file.size > 5 * 1024 * 1024 || !/\.(ttf|otf)$/i.test(file.name)) {
    throw new Error('Expected a TTF or OTF up to 5 MB');
  }
  const family = familyName(await file.arrayBuffer());
  const type = file.name.toLowerCase().endsWith('.otf') ? 'font/otf' : 'font/ttf';
  const source = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file.slice(0, file.size, type));
  });
  const font = { family, source };
  await loadCustomFont(font);
  return font;
}
