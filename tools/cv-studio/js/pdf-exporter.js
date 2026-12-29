/**
 * Multi-Page A4 PDF Exporter.
 * Captures each paginated 210mm x 297mm A4 sheet cleanly at high DPI (2.5x)
 * using vendored html2canvas + jsPDF, with zero zoom-transform distortion.
 */
(function () {
  async function exportToPdf(data, pagesContainer) {
    const sheets = Array.from(pagesContainer.querySelectorAll('.cv-sheet'));
    if (!sheets.length) {
      throw new Error('No CV pages available to export.');
    }

    if (typeof window.html2canvas !== 'function' || !window.jspdf || !window.jspdf.jsPDF) {
      // Graceful fallback to native A4 Print-to-PDF if libraries are unavailable
      window.print();
      return null;
    }

    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch (_) {}
    }

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    // Render each A4 sheet inside a clean unscaled offscreen clone at 1:1 scale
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
        const clone = sheets[i].cloneNode(true);
        clone.style.boxShadow = 'none';
        clone.style.borderRadius = '0';
        clone.style.margin = '0';
        captureHost.innerHTML = '';
        captureHost.appendChild(clone);

        // Ensure all images in clone are decoded
        const imgs = Array.from(clone.querySelectorAll('img'));
        await Promise.all(
          imgs.map((img) =>
            img.complete
              ? Promise.resolve()
              : new Promise((res) => {
                  img.onload = res;
                  img.onerror = res;
                })
          )
        );

        const canvas = await window.html2canvas(clone, {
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

    const safeName = (data.personal.fullName || 'CV').trim().replace(/[^a-zA-Z0-9\u1780-\u17FF]+/g, '_');
    const tplSlug = (data.settings.template || 'modern').replace(/-/g, '_');
    const filename = `${safeName}_CV_${tplSlug}.pdf`;
    pdf.save(filename);
    return filename;
  }

  window.CVPdfExporter = {
    exportToPdf
  };
})();
