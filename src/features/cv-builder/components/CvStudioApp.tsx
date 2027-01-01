import { track } from '@/lib/analytics';
import * as React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileDown,
  FileUser,
  UserRound,
  ListChecks,
  Palette,
  Printer,
  Save
} from 'lucide-react';
import '@/features/cv-builder/templates/templates.css';
import './studio.css';
import '@/styles/print.css';
import type { Locale } from '@/config/site';
import { getDictionary } from '@/i18n';
import { persistLanguage } from '@/lib/storage/preferences';
import { ThemeSwitcher } from '@/components/navigation/ThemeSwitcher';
import { useCvStore } from '@/features/cv-builder/stores/useCvStore';
import type { TemplateId } from '@/features/cv-builder/types/cv';
import { PersonalForm } from './PersonalForm';
import { SectionsEditor } from './SectionsEditor';
import { DesignPanel } from './DesignPanel';
import { ExportDialog } from './ExportDialog';
import { EditorDivider } from './EditorDivider';
import { A4PreviewStage } from './A4PreviewStage';

interface CvStudioAppProps {
  initialLang: Locale;
}

type EditorTab = 'profile' | 'sections' | 'design';
type MobileView = 'editor' | 'preview';

export function CvStudioApp({ initialLang }: CvStudioAppProps) {
  const [lang, setLang] = React.useState<Locale>(initialLang);
  const [activeTab, setActiveTab] = React.useState<EditorTab>('profile');
  const [mobileView, setMobileView] = React.useState<MobileView>('editor');
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [readyFile, setReadyFile] = React.useState<File | null>(null);
  const [exportingPdf, setExportingPdf] = React.useState(false);
  const [exportingDocx, setExportingDocx] = React.useState(false);
  const [toast, setToast] = React.useState<string>('');

  const pagesRef = React.useRef<HTMLDivElement | null>(null);
  const toastTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const hydrated = useCvStore((s) => s.hydrated);
  const saveState = useCvStore((s) => s.saveState);
  const data = useCvStore((s) => s.data);
  const hydrate = useCvStore((s) => s.hydrate);
  const saveManualSnapshot = useCvStore((s) => s.saveManualSnapshot);

  const dict = getDictionary(lang);
  const cv = dict.cv;

  const showToast = React.useCallback((message: string, durationMs = 3000) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), durationMs);
  }, []);

  React.useEffect(() => {
    void hydrate();
  }, [hydrate]);

  // Switch interface language in-place WITHOUT losing unsaved edits or translating user CV content!
  function handleSwitchLanguage(nextLang: Locale) {
    setLang(nextLang);
    persistLanguage(nextLang);
    document.documentElement.setAttribute('lang', nextLang);
    if (nextLang !== lang) track('language_change', nextLang);
    try {
      const targetUrl = `/${nextLang}/tools/cv-builder/`;
      if (window.location.pathname !== targetUrl) {
        window.history.replaceState({}, '', targetUrl);
      }
    } catch {
      // Ignore history restriction
    }
  }

  // Expose safe QA hook for Playwright tests
  React.useEffect(() => {
    (window as unknown as Record<string, unknown>).__CV_STUDIO__ = {
      getState: () => useCvStore.getState().data,
      selectTemplate: (id: TemplateId) => useCvStore.getState().setTemplate(id),
      exportDocx: async () => {
        const mod = await import('@/features/cv-builder/services/docxExporter');
        return mod.exportCvToDocx(useCvStore.getState().data);
      },
      exportPdf: async () => {
        if (!pagesRef.current) throw new Error('Preview container not mounted');
        const mod = await import('@/features/cv-builder/services/pdfExporter');
        return mod.exportCvToPdf(useCvStore.getState().data, pagesRef.current);
      }
    };
  }, []);

  async function handleSaveSnapshot() {
    try {
      await saveManualSnapshot();
      showToast(lang === 'km' ? 'បានរក្សាទុក CV ក្នុងកម្មវិធីរុករករួចរាល់។' : 'CV snapshot saved locally.');
    } catch {
      showToast(lang === 'km' ? 'មិនអាចរក្សាទុកបានទេ។' : 'Unable to save snapshot.');
    }
  }

  async function handleExportPdf() {
    if (!pagesRef.current || exportingPdf) return;
    setExportingPdf(true);
    let getPdfExportErrorMessage:
      | ((error: unknown, locale: Locale) => string)
      | undefined;
    try {
      // Lazy-load html2canvas + jsPDF on demand
      const pdfMod = await import('@/features/cv-builder/services/pdfExporter');
      getPdfExportErrorMessage = pdfMod.getPdfExportErrorMessage;
      if (window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0) {
        setReadyFile(await pdfMod.createCvPdf(data, pagesRef.current));
        return;
      }
      const file = await pdfMod.exportCvToPdf(data, pagesRef.current);
      track('cv_pdf_export');
      showToast(`${lang === 'km' ? 'បានទាញយក' : 'Exported'} ${file}`);
    } catch (err) {
      console.error(err);
      const message = getPdfExportErrorMessage
        ? getPdfExportErrorMessage(err, lang)
        : lang === 'km'
          ? 'ការទាញយក PDF បរាជ័យ។ សូមសាកល្បង បោះពុម្ព A4។'
          : 'PDF export failed. Try Print A4 -> Save as PDF.';
      showToast(message, 6000);
    } finally {
      setExportingPdf(false);
    }
  }

  async function handleExportDocx() {
    if (exportingDocx) return;
    setExportingDocx(true);
    try {
      // Lazy-load native OOXML .docx builder on demand
      const { exportCvToDocx, createCvWordFile } =
        await import('@/features/cv-builder/services/docxExporter');
      if (window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0) {
        setReadyFile(await createCvWordFile(data));
        return;
      }
      const file = await exportCvToDocx(data);
      track('cv_word_export');
      showToast(`${lang === 'km' ? 'បានទាញយក' : 'Exported'} ${file}`);
    } catch (err) {
      console.error(err);
      showToast(lang === 'km' ? 'ការទាញយក Word (.docx) បរាជ័យ។' : 'Word (.docx) export failed.');
    } finally {
      setExportingDocx(false);
    }
  }

  return (
    <div className="cv-app flex h-dvh flex-col bg-[var(--bg)] text-[var(--body)]">
      {/* Studio Top Header Bar */}
      <header
        role="banner"
        className="studio-topbar no-print flex min-h-[60px] flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-3 py-2 sm:px-4"
      >
        <div className="flex items-center gap-2">
          <a
            href={`/${lang}/tools/`}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 text-xs font-semibold text-[var(--body)] hover:border-[var(--border-strong)] hover:text-[var(--heading)]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>{cv.backToTools}</span>
          </a>

          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[var(--primary)] text-[var(--on-primary)]">
              <FileUser className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div className="leading-tight">
              <h1 className="text-sm font-bold text-[var(--heading)]">{cv.title}</h1>
              <span
                data-save={saveState}
                className="text-[11px] font-medium text-[var(--success)]"
                aria-live="polite"
              >
                {saveState === 'saving'
                  ? cv.saving
                  : saveState === 'error'
                    ? cv.unsaved
                    : cv.savedLocal}
              </span>
            </div>
          </div>
        </div>

        {/* Right Controls: Language Switch (in-place!), Theme, Save, Print, PDF, Word */}
        <div className="flex flex-wrap items-center gap-1.5 max-sm:w-full">
          <div
            role="group"
            aria-label={dict.nav.languageLabel}
            className="inline-flex items-center gap-0.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-0.5"
          >
            <button
              type="button"
              lang="en"
              data-studio-lang="en"
              aria-pressed={lang === 'en'}
              onClick={() => handleSwitchLanguage('en')}
              className={`min-h-[32px] rounded-md px-2 text-xs font-semibold cursor-pointer ${
                lang === 'en'
                  ? 'bg-[var(--surface)] text-[var(--heading)] shadow-xs'
                  : 'text-[var(--muted)] hover:text-[var(--heading)]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              lang="km"
              data-studio-lang="km"
              aria-pressed={lang === 'km'}
              onClick={() => handleSwitchLanguage('km')}
              className={`min-h-[32px] rounded-md px-2 text-xs font-semibold cursor-pointer ${
                lang === 'km'
                  ? 'bg-[var(--surface)] text-[var(--heading)] shadow-xs'
                  : 'text-[var(--muted)] hover:text-[var(--heading)]'
              }`}
              style={{ fontFamily: 'var(--font-kh-body)' }}
            >
              ខ្មែរ
            </button>
          </div>

          <ThemeSwitcher
            compact
            labels={{
              label: dict.nav.themeLabel,
              light: dict.nav.themeLight,
              dark: dict.nav.themeDark,
              system: dict.nav.themeSystem
            }}
          />

          <button
            type="button"
            onClick={handleSaveSnapshot}
            className="hidden min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--heading)] hover:bg-[var(--surface-elevated)] sm:inline-flex cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{cv.saveSnapshot}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              track('cv_print');
              window.print();
            }}
            className="hidden min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--heading)] hover:bg-[var(--surface-elevated)] md:inline-flex cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{cv.printA4}</span>
          </button>

          <button
            type="button"
            id="btn-export-pdf"
            disabled={!hydrated || exportingPdf || exportingDocx}
            onClick={handleExportPdf}
            className="max-sm:flex-1 justify-center max-sm:px-1 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[var(--primary)] px-3 text-xs font-semibold text-[var(--on-primary)] hover:bg-[var(--primary-hover)] disabled:opacity-60 cursor-pointer"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span aria-hidden="true" className="sm:hidden">
              {exportingPdf ? '…' : 'PDF'}
              <small className="block font-normal">{cv.pdfLabel}</small>
            </span>
            <span className="max-sm:sr-only text-left">
              {exportingPdf ? cv.exportingPdf : cv.exportPdf}
              <small className="block font-normal">{cv.pdfLabel}</small>
            </span>
          </button>

          <button
            type="button"
            id="btn-export-docx"
            disabled={!hydrated || exportingPdf || exportingDocx}
            onClick={handleExportDocx}
            className="max-sm:flex-1 justify-center max-sm:px-1 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--primary-border)] bg-[var(--primary-soft)] px-3 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--on-primary)] disabled:opacity-60 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span aria-hidden="true" className="sm:hidden">
              {exportingDocx ? '…' : 'Word'}
              <small className="block font-normal">{cv.wordLabel}</small>
            </span>
            <span className="max-sm:sr-only text-left">
              {exportingDocx ? cv.exportingDocx : cv.exportDocx}
              <small className="block font-normal">{cv.wordLabel}</small>
            </span>
          </button>
        </div>
      </header>

      {/* Mobile Edit / Preview Switcher */}
      <div
        role="tablist"
        aria-label="Workspace View"
        className="mobile-view-bar no-print grid grid-cols-2 border-b border-[var(--border)] bg-[var(--surface)] lg:hidden"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobileView === 'editor'}
          onClick={() => setMobileView('editor')}
          className={`min-h-[44px] text-sm font-semibold cursor-pointer ${
            mobileView === 'editor'
              ? 'border-b-2 border-[var(--primary)] text-[var(--primary)]'
              : 'text-[var(--muted)]'
          }`}
        >
          {cv.mobileEdit}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileView === 'preview'}
          onClick={() => setMobileView('preview')}
          className={`min-h-[44px] text-sm font-semibold cursor-pointer ${
            mobileView === 'preview'
              ? 'border-b-2 border-[var(--primary)] text-[var(--primary)]'
              : 'text-[var(--muted)]'
          }`}
        >
          {cv.mobilePreview}
        </button>
      </div>

      {/* Main Split Workspace */}
      <main className="studio-workspace flex min-h-0 flex-1 overflow-hidden">
        {/* Left Editor Panel */}
        <aside
          id="editor-panel"
          aria-label="CV Editor"
          className={`editor-panel no-print flex w-full shrink-0 flex-col border-r border-[var(--border)] bg-[var(--bg)] ${
            sidebarCollapsed ? 'lg:hidden' : ''
          } ${mobileView === 'preview' ? 'hidden lg:flex' : 'flex'}`}
        >
          <div
            role="tablist"
            className="grid grid-cols-3 border-b border-[var(--border)] bg-[var(--surface)] p-1.5 gap-1"
          >
            {(
              [
                ['profile', cv.tabProfile, UserRound],
                ['sections', cv.tabSections, ListChecks],
                ['design', cv.tabDesign, Palette]
              ] as const
            ).map(([tabId, label, Icon]) => (
              <button
                key={tabId}
                type="button"
                role="tab"
                aria-selected={activeTab === tabId}
                onClick={() => setActiveTab(tabId)}
                className={`flex items-center justify-center gap-1.5 min-h-[44px] rounded-lg px-1 text-[13px] font-semibold transition-colors cursor-pointer ${
                  activeTab === tabId
                    ? 'bg-[var(--primary)] text-[var(--on-primary)]'
                    : 'text-[var(--body)] hover:bg-[var(--surface-elevated)] hover:text-[var(--heading)]'
                }`}
              >
                <Icon size={16} aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>

          <div key={activeTab} className="editor-fields flex-1 overflow-y-auto p-4">
            {!hydrated ? (
              <div className="py-12 text-center text-sm text-[var(--muted)]">
                Loading workspace…
              </div>
            ) : activeTab === 'profile' ? (
              <PersonalForm lang={lang} onToast={showToast} />
            ) : activeTab === 'sections' ? (
              <SectionsEditor lang={lang} />
            ) : (
              <DesignPanel lang={lang} onToast={showToast} />
            )}
            {hydrated && activeTab !== 'design' && (
              <button
                className="mt-4 flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--primary)] text-sm font-semibold text-[var(--on-primary)]"
                onClick={() => setActiveTab(activeTab === 'profile' ? 'sections' : 'design')}
              >
                {cv.next} · {activeTab === 'profile' ? cv.tabSections : cv.tabDesign}
                <ChevronRight size={17} aria-hidden="true" />
              </button>
            )}
          </div>
        </aside>

        {!sidebarCollapsed && <EditorDivider lang={lang} />}

        {/* Right Live A4 Preview Stage */}
        <div
          className={`preview-panel min-w-0 flex-1 ${
            mobileView === 'editor' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <A4PreviewStage
            lang={lang}
            data={data}
            pagesRef={pagesRef}
            sidebarCollapsed={sidebarCollapsed}
            onToggleSidebar={() => setSidebarCollapsed((c) => !c)}
          />
        </div>
      </main>

      {readyFile && <ExportDialog file={readyFile} lang={lang} close={() => setReadyFile(null)} />}
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="toast-container max-w-[calc(100vw-40px)] break-words no-print fixed bottom-5 right-5 z-50 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--heading)] shadow-[var(--shadow-lg)]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
