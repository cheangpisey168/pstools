import * as React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileDown,
  FileUser,
  Printer,
  Save
} from 'lucide-react';
import '@/features/cv-builder/templates/templates.css';
import '@/styles/print.css';
import type { Locale } from '@/config/site';
import { getDictionary } from '@/i18n';
import { persistLanguage } from '@/lib/storage/preferences';
import { ThemeSwitcher } from '@/components/navigation/ThemeSwitcher';
import { useCvStore } from '@/features/cv-builder/stores/useCvStore';
import { CV_TEMPLATES } from '@/features/cv-builder/utils/defaultData';
import type { TemplateId } from '@/features/cv-builder/types/cv';
import { PersonalForm } from './PersonalForm';
import { SectionsEditor } from './SectionsEditor';
import { DesignPanel } from './DesignPanel';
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
  const [exportingPdf, setExportingPdf] = React.useState(false);
  const [exportingDocx, setExportingDocx] = React.useState(false);
  const [toast, setToast] = React.useState<string>('');

  const pagesRef = React.useRef<HTMLDivElement | null>(null);
  const toastTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const hydrated = useCvStore((s) => s.hydrated);
  const saveState = useCvStore((s) => s.saveState);
  const data = useCvStore((s) => s.data);
  const hydrate = useCvStore((s) => s.hydrate);
  const setTemplate = useCvStore((s) => s.setTemplate);
  const saveManualSnapshot = useCvStore((s) => s.saveManualSnapshot);

  const dict = getDictionary(lang);
  const cv = dict.cv;

  const showToast = React.useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 3000);
  }, []);

  React.useEffect(() => {
    void hydrate();
  }, [hydrate]);

  // Switch interface language in-place WITHOUT losing unsaved edits or translating user CV content!
  function handleSwitchLanguage(nextLang: Locale) {
    setLang(nextLang);
    persistLanguage(nextLang);
    document.documentElement.setAttribute('lang', nextLang);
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

  function cycleTemplate(delta: number) {
    const idx = CV_TEMPLATES.findIndex((t) => t.id === data.settings.template);
    const nextIdx = (idx + delta + CV_TEMPLATES.length) % CV_TEMPLATES.length;
    const next = CV_TEMPLATES[nextIdx];
    if (next) setTemplate(next.id);
  }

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
    try {
      // Lazy-load html2canvas + jsPDF on demand
      const { exportCvToPdf } = await import('@/features/cv-builder/services/pdfExporter');
      const file = await exportCvToPdf(data, pagesRef.current);
      showToast(`${lang === 'km' ? 'បានទាញយក' : 'Exported'} ${file}`);
    } catch (err) {
      console.error(err);
      showToast(
        lang === 'km'
          ? 'ការទាញយក PDF បរាជ័យ។ សូមសាកល្បង បោះពុម្ព A4។'
          : 'PDF export failed. Try Print A4 -> Save as PDF.'
      );
    } finally {
      setExportingPdf(false);
    }
  }

  async function handleExportDocx() {
    if (exportingDocx) return;
    setExportingDocx(true);
    try {
      // Lazy-load native OOXML .docx builder on demand
      const { exportCvToDocx } = await import('@/features/cv-builder/services/docxExporter');
      const file = await exportCvToDocx(data);
      showToast(`${lang === 'km' ? 'បានទាញយក' : 'Exported'} ${file}`);
    } catch (err) {
      console.error(err);
      showToast(lang === 'km' ? 'ការទាញយក Word (.docx) បរាជ័យ។' : 'Word (.docx) export failed.');
    } finally {
      setExportingDocx(false);
    }
  }

  return (
    <div className="flex h-screen flex-col bg-[var(--bg)] text-[var(--body)]">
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
              <span className="text-[11px] font-medium text-[var(--success)]" aria-live="polite">
                {saveState === 'saving' ? cv.saving : cv.savedLocal}
              </span>
            </div>
          </div>
        </div>

        {/* Quick 10-Template Switcher */}
        <div className="hidden items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-1 xl:flex">
          <button
            type="button"
            onClick={() => cycleTemplate(-1)}
            aria-label="Previous template"
            className="grid h-7 w-7 place-items-center rounded text-[var(--body)] hover:bg-[var(--surface-elevated)] hover:text-[var(--heading)] cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <select
            aria-label={cv.templateHeading}
            value={data.settings.template}
            onChange={(e) => setTemplate(e.target.value as TemplateId)}
            className="bg-transparent px-1.5 text-xs font-semibold text-[var(--heading)] focus:outline-none"
          >
            {CV_TEMPLATES.map((t) => (
              <option key={t.id} value={t.id} className="bg-[var(--surface)] text-[var(--heading)]">
                {t.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => cycleTemplate(1)}
            aria-label="Next template"
            className="grid h-7 w-7 place-items-center rounded text-[var(--body)] hover:bg-[var(--surface-elevated)] hover:text-[var(--heading)] cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Right Controls: Language Switch (in-place!), Theme, Save, Print, PDF, Word */}
        <div className="flex flex-wrap items-center gap-1.5">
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
            onClick={() => window.print()}
            className="hidden min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--heading)] hover:bg-[var(--surface-elevated)] md:inline-flex cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{cv.printA4}</span>
          </button>

          <button
            type="button"
            id="btn-export-pdf"
            disabled={exportingPdf}
            onClick={handleExportPdf}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[var(--primary)] px-3 text-xs font-semibold text-[var(--on-primary)] hover:bg-[var(--primary-hover)] disabled:opacity-60 cursor-pointer"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{exportingPdf ? cv.exportingPdf : cv.exportPdf}</span>
          </button>

          <button
            type="button"
            id="btn-export-docx"
            disabled={exportingDocx}
            onClick={handleExportDocx}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--primary-border)] bg-[var(--primary-soft)] px-3 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--on-primary)] disabled:opacity-60 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{exportingDocx ? cv.exportingDocx : cv.exportDocx}</span>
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
          aria-label="CV Editor"
          className={`editor-panel no-print flex w-full shrink-0 flex-col border-r border-[var(--border)] bg-[var(--bg)] lg:w-[410px] ${
            sidebarCollapsed ? 'lg:hidden' : ''
          } ${mobileView === 'preview' ? 'hidden lg:flex' : 'flex'}`}
        >
          <div role="tablist" className="grid grid-cols-3 border-b border-[var(--border)] bg-[var(--surface)] p-1.5 gap-1">
            {(
              [
                ['profile', cv.tabProfile],
                ['sections', cv.tabSections],
                ['design', cv.tabDesign]
              ] as const
            ).map(([tabId, label]) => (
              <button
                key={tabId}
                type="button"
                role="tab"
                aria-selected={activeTab === tabId}
                onClick={() => setActiveTab(tabId)}
                className={`min-h-[38px] rounded-lg px-2 text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === tabId
                    ? 'bg-[var(--primary)] text-[var(--on-primary)]'
                    : 'text-[var(--body)] hover:bg-[var(--surface-elevated)] hover:text-[var(--heading)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {!hydrated ? (
              <div className="py-12 text-center text-sm text-[var(--muted)]">Loading workspace…</div>
            ) : activeTab === 'profile' ? (
              <PersonalForm lang={lang} onToast={showToast} />
            ) : activeTab === 'sections' ? (
              <SectionsEditor lang={lang} />
            ) : (
              <DesignPanel lang={lang} onToast={showToast} />
            )}
          </div>
        </aside>

        {/* Right Live A4 Preview Stage */}
        <div
          className={`min-w-0 flex-1 ${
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

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="toast-container no-print fixed bottom-5 right-5 z-50 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--heading)] shadow-[var(--shadow-lg)]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
