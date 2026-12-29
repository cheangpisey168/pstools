import * as React from 'react';
import { Minus, PanelLeft, Plus } from 'lucide-react';
import type { Locale } from '@/config/site';
import { getDictionary } from '@/i18n';
import type { CvData } from '@/features/cv-builder/types/cv';
import { renderCvPagesToDom } from '@/features/cv-builder/templates/renderTemplates';

interface A4PreviewStageProps {
  lang: Locale;
  data: CvData;
  pagesRef: React.RefObject<HTMLDivElement | null>;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
}

export function A4PreviewStage({
  lang,
  data,
  pagesRef,
  sidebarCollapsed,
  onToggleSidebar
}: A4PreviewStageProps) {
  const dict = getDictionary(lang).cv;
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const sandboxRef = React.useRef<HTMLDivElement>(null);
  const [pageCount, setPageCount] = React.useState(1);
  const [zoom, setZoom] = React.useState(0.85);

  const fitToViewport = React.useCallback(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const availW = Math.max(280, vp.clientWidth - 40);
    const a4Px = 794;
    const next = Math.max(0.42, Math.min(1.05, Math.round((availW / a4Px) * 100) / 100));
    setZoom(next);
  }, []);

  React.useEffect(() => {
    fitToViewport();
    const onResize = () => fitToViewport();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [fitToViewport, sidebarCollapsed]);

  React.useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      if (!pagesRef.current || !sandboxRef.current) return;
      try {
        const count = await renderCvPagesToDom(data, pagesRef.current, sandboxRef.current);
        if (!cancelled) setPageCount(count);
      } catch (err) {
        console.error('CV render error:', err);
      }
    }, 80);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [data, pagesRef]);

  // Re-paginate once web fonts finish loading so A4 heights stay pixel-accurate
  React.useEffect(() => {
    if (typeof document === 'undefined' || !document.fonts?.ready) return;
    let active = true;
    document.fonts.ready.then(async () => {
      if (!active || !pagesRef.current || !sandboxRef.current) return;
      const count = await renderCvPagesToDom(data, pagesRef.current, sandboxRef.current);
      if (active) setPageCount(count);
    });
    return () => {
      active = false;
    };
  }, [data, pagesRef]);

  return (
    <section
      aria-label="Live A4 CV Preview"
      className="preview-stage flex h-full min-w-0 flex-1 flex-col bg-[var(--surface-elevated)]"
    >
      {/* Toolbar */}
      <div className="preview-toolbar no-print flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Toggle editor sidebar"
            title="Toggle editor sidebar"
            className="hidden h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--heading)] hover:bg-[var(--surface-elevated)] lg:inline-flex cursor-pointer"
          >
            <PanelLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs font-medium text-[var(--body)]">
            A4 (210 × 297 mm) • {pageCount} {pageCount === 1 ? dict.pageLabel : dict.pagesLabel}
          </span>
          <span className="hidden rounded-full border border-[var(--success-border)] bg-[var(--success-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--success)] sm:inline-block">
            {dict.atsReady}
          </span>
        </div>

        <div className="flex items-center gap-1.5" aria-label="Preview Zoom">
          <button
            type="button"
            aria-label="Zoom Out"
            onClick={() => setZoom((z) => Math.max(0.42, Math.round((z - 0.1) * 100) / 100))}
            className="grid h-8 w-8 place-items-center rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--heading)] hover:bg-[var(--surface-elevated)] cursor-pointer"
          >
            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <span className="min-w-[44px] text-center text-xs font-semibold text-[var(--heading)]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            aria-label="Zoom In"
            onClick={() => setZoom((z) => Math.min(1.35, Math.round((z + 0.1) * 100) / 100))}
            className="grid h-8 w-8 place-items-center rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--heading)] hover:bg-[var(--surface-elevated)] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={fitToViewport}
            className="h-8 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-xs font-semibold text-[var(--heading)] hover:bg-[var(--surface-elevated)] cursor-pointer"
          >
            {dict.fit}
          </button>
        </div>
      </div>

      {/* Scrollable Scaled A4 Viewport */}
      <div
        ref={viewportRef}
        className="preview-viewport flex-1 overflow-auto p-5"
      >
        <div
          className="preview-scale-wrapper mx-auto origin-top"
          style={{
            width: '210mm',
            transform: `scale(${zoom})`,
            transformOrigin: 'top center'
          }}
        >
          <div
            ref={pagesRef}
            id="cv-pages-stack"
            className="cv-pages-stack flex flex-col items-center gap-6"
            aria-live="polite"
          />
        </div>
      </div>

      {/* Hidden A4 Measurement Sandbox */}
      <div
        ref={sandboxRef}
        id="cv-measure-sandbox"
        aria-hidden="true"
        className="cv-measure-sandbox no-print pointer-events-none fixed -left-[99999px] top-0 w-[210mm] opacity-0"
      />
    </section>
  );
}
