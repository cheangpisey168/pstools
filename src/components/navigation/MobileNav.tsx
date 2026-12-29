import * as React from 'react';
import { Menu, X } from 'lucide-react';
import type { Locale } from '@/config/site';
import { ThemeSwitcher } from './ThemeSwitcher';

interface MobileNavItem {
  key: string;
  label: string;
  href: string;
  active: boolean;
}

interface MobileNavProps {
  lang: Locale;
  items: MobileNavItem[];
  enPath: string;
  kmPath: string;
  createCvHref: string;
  labels: {
    openMenu: string;
    closeMenu: string;
    createCv: string;
    languageLabel: string;
    themeLabel: string;
    themeLight: string;
    themeDark: string;
    themeSystem: string;
  };
}

export function MobileNav({
  lang,
  items,
  enPath,
  kmPath,
  createCvHref,
  labels
}: MobileNavProps) {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 768) setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="pt-mobile-drawer"
        aria-label={open ? labels.closeMenu : labels.openMenu}
        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] border border-[var(--border)] bg-[var(--surface)] text-[var(--heading)] hover:bg-[var(--surface-elevated)] cursor-pointer"
      >
        {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
      </button>

      {open && (
        <div
          id="pt-mobile-drawer"
          className="fixed inset-x-0 top-[68px] z-50 border-b border-[var(--border)] bg-[var(--surface)] px-4 pb-6 pt-4 shadow-[var(--shadow-lg)]"
        >
          <nav aria-label="Mobile navigation" className="mb-4 flex flex-col gap-1">
            {items.map((item) => (
              <a
                key={item.key}
                href={item.href}
                aria-current={item.active ? 'page' : undefined}
                onClick={() => setOpen(false)}
                className={`flex min-h-[44px] items-center rounded-lg px-3.5 py-2 text-[15px] font-medium transition-colors ${
                  item.active
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)] font-semibold'
                    : 'text-[var(--body)] hover:bg-[var(--surface-elevated)] hover:text-[var(--heading)]'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <a
            href={createCvHref}
            onClick={() => setOpen(false)}
            className="mb-4 flex min-h-[44px] w-full items-center justify-center rounded-[10px] bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-[var(--on-primary)] hover:bg-[var(--primary-hover)]"
          >
            {labels.createCv}
          </a>

          <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
            <div
              role="group"
              aria-label={labels.languageLabel}
              className="inline-flex items-center gap-1 rounded-[10px] border border-[var(--border)] bg-[var(--surface-elevated)] p-1"
            >
              <a
                href={enPath}
                lang="en"
                aria-current={lang === 'en' ? 'true' : undefined}
                className={`inline-flex min-h-[36px] items-center rounded-md px-3 text-sm font-semibold ${
                  lang === 'en'
                    ? 'bg-[var(--surface)] text-[var(--heading)] shadow-xs'
                    : 'text-[var(--body)]'
                }`}
              >
                English
              </a>
              <a
                href={kmPath}
                lang="km"
                aria-current={lang === 'km' ? 'true' : undefined}
                className={`inline-flex min-h-[36px] items-center rounded-md px-3 text-sm font-semibold ${
                  lang === 'km'
                    ? 'bg-[var(--surface)] text-[var(--heading)] shadow-xs'
                    : 'text-[var(--body)]'
                }`}
                style={{ fontFamily: 'var(--font-kh-body)' }}
              >
                ខ្មែរ
              </a>
            </div>

            <ThemeSwitcher
              labels={{
                label: labels.themeLabel,
                light: labels.themeLight,
                dark: labels.themeDark,
                system: labels.themeSystem
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
