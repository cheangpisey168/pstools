import { track } from '@/lib/analytics';
import * as React from 'react';
import { readCustomFont } from '../services/customFont';
import { Copy, Download, FolderPlus, RotateCcw, Trash2, Upload } from 'lucide-react';
import type { Locale } from '@/config/site';
import { getDictionary } from '@/i18n';
import { useCvStore } from '@/features/cv-builder/stores/useCvStore';
import { CV_TEMPLATES, FONT_PRESETS, THEME_PRESETS } from '@/features/cv-builder/utils/defaultData';

interface DesignPanelProps {
  lang: Locale;
  onToast: (msg: string) => void;
}

export function DesignPanel({ lang, onToast }: DesignPanelProps) {
  const dict = getDictionary(lang).cv;
  const data = useCvStore((s) => s.data);
  const drafts = useCvStore((s) => s.drafts);
  const activeDraftId = useCvStore((s) => s.activeDraftId);
  const setTemplate = useCvStore((s) => s.setTemplate);
  const updateData = useCvStore((s) => s.updateData);
  const selectDraft = useCvStore((s) => s.selectDraft);
  const addDraft = useCvStore((s) => s.addDraft);
  const duplicateActiveDraft = useCvStore((s) => s.duplicateActiveDraft);
  const removeDraft = useCvStore((s) => s.removeDraft);
  const restoreManualSnapshot = useCvStore((s) => s.restoreManualSnapshot);
  const importJsonData = useCvStore((s) => s.importJsonData);
  const resetActiveToDefault = useCvStore((s) => s.resetActiveToDefault);
  const clearAllLocalData = useCvStore((s) => s.clearAllLocalData);

  const jsonInputRef = React.useRef<HTMLInputElement>(null);

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(data.personal.fullName || 'cv').trim().replace(/\s+/g, '_')}_backup.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onToast(lang === 'km' ? 'បានទាញយកឯកសារបម្រុង JSON រួចរាល់។' : 'Exported JSON backup.');
  }

  function handleImportJson(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importJsonData(String(reader.result || ''));
      onToast(
        ok
          ? lang === 'km'
            ? 'បាននាំចូលឯកសារ JSON ដោយជោគជ័យ។'
            : 'CV backup imported successfully.'
          : lang === 'km'
            ? 'ឯកសារ JSON មិនត្រឹមត្រូវទេ។'
            : 'Invalid JSON backup file.'
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <div className="space-y-5">
      {/* 10 CV Templates */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
          {dict.templateHeading}
        </h3>
        <select
          aria-label={dict.templateHeading}
          value={data.settings.template}
          onChange={(event) => {
            const id = event.target.value as typeof data.settings.template;
            setTemplate(id);
            if (id !== data.settings.template) track('cv_template_select', id);
          }}
          className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
        >
          {CV_TEMPLATES.map((tpl) => (
            <option key={tpl.id} value={tpl.id}>
              {tpl.name}
            </option>
          ))}
        </select>
        <p className="mt-2 text-xs text-[var(--muted)]">
          {CV_TEMPLATES.find((tpl) => tpl.id === data.settings.template)?.description}
        </p>
      </div>

      {/* Accent Color */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
          {dict.colorHeading}
        </h3>
        <div className="flex flex-wrap items-center gap-2.5">
          {THEME_PRESETS.map((preset) => {
            const selected =
              data.settings.themeColor.toLowerCase() === preset.primary.toLowerCase();
            return (
              <button
                key={preset.id}
                type="button"
                title={preset.name}
                aria-label={preset.name}
                onClick={() =>
                  updateData((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, themeColor: preset.primary }
                  }))
                }
                className={`h-8 w-8 rounded-full border-2 transition-transform cursor-pointer ${
                  selected ? 'scale-110 border-[var(--heading)]' : 'border-transparent'
                }`}
                style={{ backgroundColor: preset.primary }}
              />
            );
          })}
          <input
            type="color"
            aria-label="Custom accent color"
            value={data.settings.themeColor}
            onChange={(e) =>
              updateData((prev) => ({
                ...prev,
                settings: { ...prev.settings, themeColor: e.target.value }
              }))
            }
            className="h-8 w-10 cursor-pointer rounded border border-[var(--border)] bg-transparent p-0.5"
          />
        </div>
      </div>

      {/* Typography & Spacing */}
      <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
          {dict.typographyHeading}
        </h3>

        <div>
          <label
            htmlFor="cv-font-preset"
            className="mb-1 block text-xs font-semibold text-[var(--body)]"
          >
            {dict.fontPreset}
          </label>
          <select
            id="cv-font-preset"
            value={data.settings.customFont ? 'custom' : data.settings.fontPreset}
            onChange={(e) =>
              updateData((prev) => ({
                ...prev,
                settings: { ...prev.settings, fontPreset: e.target.value, customFont: undefined }
              }))
            }
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-2 text-xs text-[var(--heading)]"
          >
            {data.settings.customFont && (
              <option value="custom">{data.settings.customFont.family}</option>
            )}
            {FONT_PRESETS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>
          <div className="mt-3 flex flex-wrap gap-3">
            <label className="relative cursor-pointer overflow-hidden rounded-lg border border-[var(--primary-border)] bg-[var(--primary-soft)] px-3 py-2 text-sm font-semibold text-[var(--primary)] focus-within:ring-2">
              <Upload size={15} className="mr-2 inline" />
              {dict.uploadFont}
              <input
                type="file"
                id="cv-custom-font"
                accept=".ttf,.otf"
                className="absolute inset-0 w-full cursor-pointer opacity-0"
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  event.target.value = '';
                  if (!file) return;
                  try {
                    const customFont = await readCustomFont(file);
                    if (activeDraftId !== useCvStore.getState().activeDraftId) return;
                    updateData((prev) => ({ ...prev, settings: { ...prev.settings, customFont } }));
                  } catch {
                    onToast(dict.badFont);
                  }
                }}
              />
            </label>
            {data.settings.customFont && (
              <button
                className="cursor-pointer text-xs font-semibold text-[var(--danger)]"
                onClick={() =>
                  updateData((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, customFont: undefined }
                  }))
                }
              >
                {dict.removeFont}
              </button>
            )}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">{dict.fontHint}</p>
        </div>

        <label className="block text-xs text-[var(--body)]">
          {dict.fontSize}: <strong>{data.settings.fontSize} pt</strong>
          <input
            type="range"
            min={8.2}
            max={10.8}
            step={0.1}
            value={data.settings.fontSize}
            onChange={(e) =>
              updateData((prev) => ({
                ...prev,
                settings: { ...prev.settings, fontSize: Number(e.target.value) }
              }))
            }
            className="mt-1 w-full"
          />
        </label>

        <label className="block text-xs text-[var(--body)]">
          {dict.lineHeight}: <strong>{data.settings.lineHeight}</strong>
          <input
            type="range"
            min={1.2}
            max={1.7}
            step={0.05}
            value={data.settings.lineHeight}
            onChange={(e) =>
              updateData((prev) => ({
                ...prev,
                settings: { ...prev.settings, lineHeight: Number(e.target.value) }
              }))
            }
            className="mt-1 w-full"
          />
        </label>

        <label className="block text-xs text-[var(--body)]">
          {dict.pageMargin}: <strong>{data.settings.pageMargin} mm</strong>
          <input
            type="range"
            min={8}
            max={20}
            step={1}
            value={data.settings.pageMargin}
            onChange={(e) =>
              updateData((prev) => ({
                ...prev,
                settings: { ...prev.settings, pageMargin: Number(e.target.value) }
              }))
            }
            className="mt-1 w-full"
          />
        </label>

        <div className="flex flex-wrap gap-4 pt-1 text-xs text-[var(--body)]">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={data.settings.showLanguageBars}
              onChange={(e) =>
                updateData((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, showLanguageBars: e.target.checked }
                }))
              }
            />
            <span>{lang === 'km' ? 'របារកម្រិតភាសា' : 'Language bars'}</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={data.settings.showPageNumbers}
              onChange={(e) =>
                updateData((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, showPageNumbers: e.target.checked }
                }))
              }
            />
            <span>{lang === 'km' ? 'លេខទំព័រ' : 'Page numbers'}</span>
          </label>
        </div>
      </div>

      {/* Multi-Draft IndexedDB Management & JSON Backup */}
      <details className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <summary className="cursor-pointer font-semibold text-[var(--heading)]">
          {dict.backupHeading}
        </summary>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <select
              aria-label={dict.drafts}
              value={activeDraftId}
              onChange={(e) => selectDraft(e.target.value)}
              className="flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-2 text-xs text-[var(--heading)]"
            >
              {drafts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => addDraft()}
              title={dict.newDraft}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-2.5 text-xs font-semibold text-[var(--heading)] hover:border-[var(--primary)] cursor-pointer"
            >
              <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dict.newDraft}</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => duplicateActiveDraft()}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 text-xs font-medium text-[var(--body)] hover:text-[var(--heading)] cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dict.duplicateDraft}</span>
            </button>
            {drafts.length > 1 && (
              <button
                type="button"
                onClick={() => removeDraft(activeDraftId)}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{dict.deleteDraft}</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-[var(--border)] pt-3">
          <button
            type="button"
            onClick={async () => {
              const ok = await restoreManualSnapshot();
              onToast(
                ok
                  ? lang === 'km'
                    ? 'បានស្ដារកំណត់ត្រាដែលបានរក្សាទុក។'
                    : 'Restored saved snapshot.'
                  : lang === 'km'
                    ? 'មិនទាន់មានកំណត់ត្រារក្សាទុកនៅឡើយទេ។'
                    : 'No manual snapshot saved yet.'
              );
            }}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-2.5 text-xs font-semibold text-[var(--heading)] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Restore Snapshot</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-2.5 text-xs font-semibold text-[var(--heading)] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{dict.exportJson}</span>
          </button>
          <button
            type="button"
            onClick={() => jsonInputRef.current?.click()}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-2.5 text-xs font-semibold text-[var(--heading)] cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{dict.importJson}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm(dict.confirmReset)) {
                resetActiveToDefault();
                onToast(lang === 'km' ? 'បានកំណត់ត្រឡប់ទៅគំរូដើមវិញ។' : 'Reset to default sample CV.');
              }
            }}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer"
          >
            <span>{dict.resetDefault}</span>
          </button>
          <button
            type="button"
            onClick={async () => {
              if (window.confirm(dict.confirmClearAll)) {
                await clearAllLocalData();
                onToast(
                  lang === 'km'
                    ? 'បានសម្អាតទិន្នន័យក្នុងឧបករណ៍ទាំងអស់។'
                    : 'Cleared all local browser CV data.'
                );
              }
            }}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer"
          >
            <span>{dict.clearAllLocal}</span>
          </button>
        </div>

        <p className="text-[11.5px] leading-relaxed text-[var(--muted)]">{dict.storageNotice}</p>
        <input
          ref={jsonInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleImportJson}
          className="hidden"
        />
      </details>
      <button data-manage-analytics className="cursor-pointer text-sm underline">
        {lang === 'en' ? 'Manage Preferences' : 'គ្រប់គ្រងជម្រើស'}
      </button>
    </div>
  );
}
