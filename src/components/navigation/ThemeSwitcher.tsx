import { track } from '@/lib/analytics';
import * as React from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import {
  applyThemeMode,
  getStoredThemeMode,
  type ThemeMode
} from '@/lib/storage/preferences';

interface ThemeSwitcherProps {
  labels: {
    label: string;
    light: string;
    dark: string;
    system: string;
  };
  compact?: boolean;
}

export function ThemeSwitcher({ labels, compact = false }: ThemeSwitcherProps) {
  const [mode, setMode] = React.useState<ThemeMode>('light');
  const [resolved, setResolved] = React.useState<'light' | 'dark'>('light');
  const [open, setOpen] = React.useState(false);
  const wrapRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const initial = getStoredThemeMode();
    setMode(initial);
    setResolved(applyThemeMode(initial, false));

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onMediaChange = () => {
      const current = getStoredThemeMode();
      if (current === 'system') {
        setResolved(applyThemeMode('system', false));
      }
    };
    media.addEventListener('change', onMediaChange);
    return () => media.removeEventListener('change', onMediaChange);
  }, []);

  React.useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  function select(next: ThemeMode) {
    if (next !== mode) track('theme_change', next);
    setMode(next);
    setResolved(applyThemeMode(next, true));
    setOpen(false);
  }

  const options: { value: ThemeMode; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
    { value: 'light', label: labels.light, Icon: Sun },
    { value: 'dark', label: labels.dark, Icon: Moon },
    { value: 'system', label: labels.system, Icon: Monitor }
  ];

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={labels.label}
        title={labels.label}
        className={`inline-flex items-center justify-center rounded-[10px] border border-[var(--border)] bg-[var(--surface)] text-[var(--heading)] transition-colors hover:bg-[var(--surface-elevated)] cursor-pointer ${
          compact ? 'min-h-[38px] min-w-[38px] p-1.5' : 'min-h-[44px] min-w-[44px] p-2'
        }`}
      >
        {resolved === 'dark' ? (
          <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
        ) : (
          <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
        )}
      </button>

      {open && (
        <div
          role="menu"
          aria-label={labels.label}
          className="absolute right-0 top-[calc(100%+8px)] z-50 flex min-w-[152px] flex-col gap-0.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-[var(--shadow-md)]"
        >
          {options.map(({ value, label, Icon }) => {
            const active = mode === value;
            return (
              <button
                key={value}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => select(value)}
                className={`flex min-h-[40px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)] font-semibold'
                    : 'text-[var(--body)] hover:bg-[var(--surface-elevated)] hover:text-[var(--heading)]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
