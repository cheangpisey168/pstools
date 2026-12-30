import { loadCustomFont } from '../services/customFont';
import type { CvData } from '@/features/cv-builder/types/cv';
import {
  CV_TEMPLATES,
  FONT_PRESETS,
  THEME_PRESETS,
  createDefaultCvData
} from '@/features/cv-builder/utils/defaultData';

interface LegacyCvTemplatesApi {
  renderCVPages: (data: CvData, containerEl: HTMLElement, sandboxEl: HTMLElement) => number;
}

declare global {
  interface Window {
    CV_CONFIG?: {
      FONT_PRESETS: typeof FONT_PRESETS;
      THEME_PRESETS: typeof THEME_PRESETS;
      TEMPLATES: typeof CV_TEMPLATES;
      createDefaultData: typeof createDefaultCvData;
    };
    CVTemplates?: LegacyCvTemplatesApi;
  }
}

let engineLoaded = false;

export async function ensureTemplateEngine(): Promise<LegacyCvTemplatesApi> {
  if (typeof window === 'undefined') {
    throw new Error('Template renderer is browser-only.');
  }
  if (!window.CV_CONFIG) {
    window.CV_CONFIG = {
      FONT_PRESETS,
      THEME_PRESETS,
      TEMPLATES: CV_TEMPLATES,
      createDefaultData: createDefaultCvData
    };
  }
  if (!engineLoaded || !window.CVTemplates) {
    await import('./legacyTemplatesEngine.js');
    engineLoaded = true;
  }
  if (!window.CVTemplates) {
    throw new Error('Failed to initialize CV template rendering engine.');
  }
  return window.CVTemplates;
}

// Only reuse a finished preview of this exact immutable draft and UI language.
const completed = new WeakMap<HTMLElement, { data: CvData; lang: string }>();

export function isCurrentPreview(container: HTMLElement, data: CvData) {
  const last = completed.get(container);
  return last?.data === data && last.lang === document.documentElement.lang;
}

export async function renderCvPagesToDom(
  data: CvData,
  containerEl: HTMLElement,
  sandboxEl: HTMLElement,
  isCurrent: () => boolean = () => true
): Promise<number> {
  const engine = await ensureTemplateEngine();
  const custom = data.settings.customFont;
  const family = custom ? await loadCustomFont(custom) : '';
  if (!isCurrent()) return 0;
  completed.delete(containerEl);
  for (const node of [containerEl, sandboxEl]) {
    node.style.setProperty('--cv-local', family);
    node.toggleAttribute('data-custom-font', Boolean(family));
  }
  let count = engine.renderCVPages(data, containerEl, sandboxEl);
  // Force layout before checking readiness so newly selected font faces are requested.
  void containerEl.offsetHeight;
  if (document.fonts.status === 'loading') {
    await document.fonts.ready;
    if (isCurrent()) count = engine.renderCVPages(data, containerEl, sandboxEl);
  }
  if (isCurrent()) completed.set(containerEl, { data, lang: document.documentElement.lang });
  return count;
}
