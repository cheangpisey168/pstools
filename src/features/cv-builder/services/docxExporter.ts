import type { CvData } from '@/features/cv-builder/types/cv';
import { ensureTemplateEngine } from '@/features/cv-builder/templates/renderTemplates';

interface LegacyDocxApi {
  generateDocxBlob: (data: CvData) => Promise<Blob>;
  exportToDocx: (data: CvData) => Promise<string>;
}

declare global {
  interface Window {
    CVDocxExporter?: LegacyDocxApi;
  }
}

async function loadDocxEngine(): Promise<LegacyDocxApi> {
  await ensureTemplateEngine();
  if (!window.CVDocxExporter) {
    await import('./legacyDocxEngine.js');
  }
  if (!window.CVDocxExporter) {
    throw new Error('Failed to initialize Microsoft Word (.docx) exporter.');
  }
  return window.CVDocxExporter;
}

export async function generateCvDocxBlob(data: CvData): Promise<Blob> {
  const engine = await loadDocxEngine();
  return engine.generateDocxBlob(data);
}

export async function exportCvToDocx(data: CvData): Promise<string> {
  const engine = await loadDocxEngine();
  return engine.exportToDocx(data);
}

export async function createCvWordFile(data: CvData): Promise<File> {
  const blob = await generateCvDocxBlob(data);
  const name = (data.personal.fullName || 'CV').trim().replace(/[^a-zA-Z0-9\u1780-\u17FF]+/g, '_');
  const template = data.settings.template.replace(/-/g, '_');
  return new File([blob], name + '_CV_' + template + '.docx', { type: blob.type });
}
