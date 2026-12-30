import { useRef, useState, useEffect } from 'react';
import { GripVertical } from 'lucide-react';
import type { Locale } from '@/config/site';

const key = 'pt-cv-editor-width';
const minWidth = 320;

export function EditorDivider({ lang }: { lang: Locale }) {
  const divider = useRef<HTMLDivElement>(null);
  const drag = useRef<{ pointer: number; x: number; width: number } | null>(null);
  const [width, setWidth] = useState(445);
  const [maximum, setMaximum] = useState(640);
  const preference = useRef<number | null>(null);

  useEffect(() => {
    const workspace = divider.current!.parentElement!;
    try {
      const saved = Number(localStorage.getItem(key));
      if (Number.isFinite(saved) && saved >= minWidth) preference.current = saved;
    } catch {
      /* Session only */
    }
    function fit() {
      const max = Math.max(minWidth, workspace.clientWidth - 380);
      const preferred = preference.current ?? (workspace.clientWidth >= 1280 ? 445 : 400);
      const next = Math.min(preferred, max);
      setWidth(next);
      setMaximum(max);
      workspace.style.setProperty('--editor-width', next + 'px');
    }
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(workspace);
    return () => observer.disconnect();
  }, []);

  function resize(value: number) {
    const next = Math.min(maximum, Math.max(minWidth, Math.round(value)));
    preference.current = next;
    setWidth(next);
    divider.current!.parentElement!.style.setProperty('--editor-width', next + 'px');
  }

  function save() {
    try {
      if (preference.current !== null) localStorage.setItem(key, String(preference.current));
    } catch {
      /* Storage may be unavailable. */
    }
  }

  const label = lang === 'km' ? 'ប្ដូរទទឹងផ្ទាំងកែសម្រួល' : 'Resize editor';
  return (
    <div
      ref={divider}
      className="editor-divider no-print"
      role="separator"
      tabIndex={0}
      aria-orientation="vertical"
      aria-controls="editor-panel"
      aria-label={label}
      aria-valuenow={width}
      aria-valuemin={minWidth}
      aria-valuemax={maximum}
      title={
        lang === 'km'
          ? 'អូសដើម្បីប្ដូរទទឹង។ ចុចពីរដងដើម្បីកំណត់ឡើងវិញ។'
          : 'Drag to resize · Double-click to reset'
      }
      onPointerDown={(event) => {
        if (event.button !== 0 || !event.isPrimary) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { pointer: event.pointerId, x: event.clientX, width };
      }}
      onPointerMove={(event) => {
        const start = drag.current;
        if (start?.pointer === event.pointerId) resize(start.width + event.clientX - start.x);
      }}
      onLostPointerCapture={() => {
        drag.current = null;
        save();
      }}
      onDoubleClick={() => {
        resize(window.innerWidth >= 1280 ? 445 : 400);
        save();
      }}
      onKeyDown={(event) => {
        const step = event.shiftKey ? 50 : 10;
        switch (event.key) {
          case 'ArrowLeft':
            resize(width - step);
            break;
          case 'ArrowRight':
            resize(width + step);
            break;
          case 'Home':
            resize(minWidth);
            break;
          case 'End':
            resize(maximum);
            break;
          default:
            return;
        }
        event.preventDefault();
        save();
      }}
    >
      <GripVertical size={17} aria-hidden="true" />
    </div>
  );
}
