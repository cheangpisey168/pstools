import { track } from '@/lib/analytics';
import { useEffect, useRef, useState } from 'react';
import { Download, Share2, X } from 'lucide-react';
import type { Locale } from '@/config/site';

export function ExportDialog({
  file,
  lang,
  close
}: {
  file: File;
  lang: Locale;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [url, setUrl] = useState('');
  const [failed, setFailed] = useState(false);
  const km = lang === 'km';
  const canShare = typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] });
  useEffect(() => {
    const src = URL.createObjectURL(file);
    setUrl(src);
    const element = dialog.current!;
    element.showModal();
    return () => {
      element.close();
      // Some mobile browsers start reading after the download prompt closes.
      window.setTimeout(() => URL.revokeObjectURL(src), 60000);
    };
  }, [file]);

  const measured = useRef(false);
  function recordDelivery() {
    if (measured.current) return;
    measured.current = true;
    track(file.type === 'application/pdf' ? 'cv_pdf_export' : 'cv_word_export');
  }

  async function share() {
    try {
      await navigator.share({ files: [file] });
      recordDelivery();
      close();
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setFailed(true);
    }
  }
  return (
    <dialog
      ref={dialog}
      onCancel={close}
      aria-labelledby="export-title"
      className="no-print m-auto w-[min(92vw,400px)] rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-[var(--body)] shadow-xl backdrop:bg-black/40"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 id="export-title" className="text-lg">
          {km ? 'ឯកសាររួចរាល់ហើយ' : 'Your file is ready'}
        </h2>
        <button
          className="grid size-10 cursor-pointer place-items-center"
          onClick={close}
          aria-label={km ? 'បិទ' : 'Close'}
        >
          <X size={19} />
        </button>
      </div>
      <p className="mt-2 break-all text-sm">{file.name}</p>
      {canShare && (
        <p className="mt-3 text-sm">
          {km
            ? 'លើ iPhone ឬ iPad ចុច Share រួចជ្រើស Save to Files។'
            : 'On iPhone or iPad, tap Share and choose Save to Files.'}
        </p>
      )}
      {failed && (
        <p role="alert" className="mt-2 text-sm text-[var(--danger)]">
          {km ? 'សូមចុចទាញយក។' : 'Sharing failed. Use Download instead.'}
        </p>
      )}
      <div className="mt-5 grid gap-2">
        {url && (
          <a
            href={url}
            onClick={recordDelivery}
            download={file.name}
            className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] font-semibold text-[var(--on-primary)]"
          >
            <Download size={18} />
            {km ? 'ទាញយក' : 'Download'}
          </a>
        )}
        {canShare && (
          <button
            onClick={share}
            className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] font-semibold"
          >
            <Share2 size={18} />
            {km ? 'ចែករំលែក' : 'Share'}
          </button>
        )}
      </div>
    </dialog>
  );
}
