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

export async function renderCvPagesToDom(
  data: CvData,
  containerEl: HTMLElement,
  sandboxEl: HTMLElement
): Promise<number> {
  const engine = await ensureTemplateEngine();
  return engine.renderCVPages(data, containerEl, sandboxEl);
}
