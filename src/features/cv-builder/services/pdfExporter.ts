import type { CvData } from '@/features/cv-builder/types/cv';

/**
 * Lazy-loaded Multi-Page A4 PDF Exporter.
 * Heavy libraries (`html2canvas`, `jspdf`) are imported dynamically ONLY when the user
 * clicks Export PDF so the homepage and initial editor bundle remain fast.
 */
export async function exportCvToPdf(data: CvData, pagesContainer: HTMLElement): Promise<string> {
  const sheets = Array.from(pagesContainer.querySelectorAll<HTMLElement>('.cv-sheet'));
  if (!sheets.length) {
    throw new Error('No CV pages available to export.');
  }

  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import('html2canvas'),
    import('jspdf')
  ]);

  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true
  });

  const captureHost = document.createElement('div');
  captureHost.style.position = 'fixed';
  captureHost.style.left = '-10000px';
  captureHost.style.top = '0';
  captureHost.style.width = '210mm';
  captureHost.style.background = '#ffffff';
  captureHost.style.zIndex = '-1';
  document.body.appendChild(captureHost);

  try {
    for (let i = 0; i < sheets.length; i++) {
      const sheet = sheets[i];
      if (!sheet) continue;
      const clone = sheet.cloneNode(true) as HTMLElement;
      clone.style.boxShadow = 'none';
      clone.style.borderRadius = '0';
      clone.style.margin = '0';
      captureHost.innerHTML = '';
      captureHost.appendChild(clone);

      const imgs = Array.from(clone.querySelectorAll('img'));
      await Promise.all(
        imgs.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise<void>((res) => {
                img.onload = () => res();
                img.onerror = () => res();
              })
        )
      );

      const canvas = await html2canvas(clone, {
        scale: 2.5,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#ffffff',
        logging: false,
        width: clone.offsetWidth,
        height: clone.offsetHeight
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.96);
      if (i > 0) pdf.addPage('a4', 'portrait');
      pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
    }
  } finally {
    document.body.removeChild(captureHost);
  }

  const safeName = (data.personal.fullName || 'CV')
    .trim()
    .replace(/[^a-zA-Z0-9\u1780-\u17FF]+/g, '_');
  const tplSlug = (data.settings.template || 'modern').replace(/-/g, '_');
  const filename = `${safeName}_CV_${tplSlug}.pdf`;
  pdf.save(filename);
  return filename;
}
