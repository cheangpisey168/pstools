import * as React from 'react';
import { User } from 'lucide-react';
import type { Locale } from '@/config/site';

type PreviewVariant = 'corporate' | 'ats' | 'sidebar';

interface HeroCvPreviewProps {
  lang: Locale;
  titleBar: string;
  footerBadge: string;
}

export function HeroCvPreview({ lang, titleBar, footerBadge }: HeroCvPreviewProps) {
  const [variant, setVariant] = React.useState<PreviewVariant>('corporate');
  const isKm = lang === 'km';

  const tabs: { id: PreviewVariant; label: string }[] = [
    { id: 'corporate', label: 'Modern Corporate' },
    { id: 'ats', label: 'Minimalist ATS' },
    { id: 'sidebar', label: 'Navy Sidebar' }
  ];

  return (
    <div className="relative rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[var(--muted)]">{titleBar}</span>
        <div
          role="tablist"
          aria-label="Sample CV template preview"
          className="inline-flex gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5"
        >
          {tabs.map((tab) => {
            const active = variant === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setVariant(tab.id)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--primary)] text-[var(--on-primary)]'
                    : 'text-[var(--body)] hover:text-[var(--heading)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Realistic crisp A4 sheet representation (always light document paper) */}
      <div
        className="overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-[var(--shadow-lg)]"
        style={{ colorScheme: 'light' }}
      >
        {variant === 'corporate' && (
          <div className="p-5">
            <div className="mb-4 flex items-center justify-between gap-3 rounded-lg bg-[#1B365D] px-4 py-3.5 text-white">
              <div>
                <div className="text-base font-bold leading-tight text-white">Alex Morgan</div>
                <div className="mt-0.5 text-xs text-slate-200">
                  {isKm ? 'វិស្វករសូហ្វវែរជាន់ខ្ពស់ • Senior Full-Stack Engineer' : 'Senior Full-Stack Software Engineer'}
                </div>
              </div>
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-white/25 bg-white/15">
                <User className="h-5 w-5 text-white" aria-hidden="true" />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1.45fr_0.85fr]">
              <div>
                <div className="mb-2 border-b border-slate-200 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#1B365D]">
                  {isKm ? 'បទពិសោធន៍ការងារ / Experience' : 'Work Experience'}
                </div>
                <div className="text-xs font-bold text-slate-900">Senior Software Engineer</div>
                <div className="mb-1.5 text-[10.5px] text-slate-500">Horizon Digital Systems • 2023 – Present</div>
                <div className="mb-1.5 h-1.5 w-[92%] rounded bg-slate-200" />
                <div className="mb-3 h-1.5 w-[76%] rounded bg-slate-200" />
                <div className="text-xs font-bold text-slate-900">Web Application Developer</div>
                <div className="mb-1.5 text-[10.5px] text-slate-500">CloudBridge Solutions • 2020 – 2023</div>
                <div className="mb-1.5 h-1.5 w-[88%] rounded bg-slate-200" />
                <div className="h-1.5 w-[64%] rounded bg-slate-200" />
              </div>
              <div>
                <div className="mb-2 border-b border-slate-200 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#1B365D]">
                  {isKm ? 'ជំនាញ / Skills' : 'Technical Skills'}
                </div>
                <div className="mb-3 flex flex-wrap gap-1">
                  {['TypeScript', 'React', 'PHP', 'SQL', 'Figma'].map((s) => (
                    <span
                      key={s}
                      className="rounded border border-blue-100 bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-[#1B365D]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
                <div className="mb-2 border-b border-slate-200 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#1B365D]">
                  {isKm ? 'ភាសា / Languages' : 'Languages'}
                </div>
                <div className="text-[10.5px] text-slate-600">English • Fluent</div>
                <div className="text-[10.5px] text-slate-600">Khmer (ភាសាខ្មែរ) • Native</div>
              </div>
            </div>
          </div>
        )}

        {variant === 'ats' && (
          <div className="p-5">
            <div className="mb-3 border-b-2 border-slate-800 pb-3 text-center">
              <div className="text-base font-bold text-slate-900">ALEX MORGAN</div>
              <div className="text-[11px] text-slate-600">
                Senior Full-Stack Engineer • Phnom Penh / Remote • alex.morgan@example.com
              </div>
            </div>
            <div className="space-y-3">
              <div>
                <div className="mb-1 border-b border-slate-200 pb-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-900">
                  Professional Profile
                </div>
                <div className="mb-1 h-1.5 w-[96%] rounded bg-slate-200" />
                <div className="h-1.5 w-[82%] rounded bg-slate-200" />
              </div>
              <div>
                <div className="mb-1 border-b border-slate-200 pb-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-900">
                  Work Experience
                </div>
                <div className="flex justify-between text-xs font-bold text-slate-900">
                  <span>Senior Software Engineer — Horizon Digital</span>
                  <span className="font-normal text-slate-500">2023 – Present</span>
                </div>
                <div className="mt-1.5 mb-1 h-1.5 w-[92%] rounded bg-slate-200" />
                <div className="h-1.5 w-[78%] rounded bg-slate-200" />
              </div>
              <div>
                <div className="mb-1 border-b border-slate-200 pb-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-900">
                  Education &amp; Languages
                </div>
                <div className="text-[11px] text-slate-700">
                  B.Sc. Computer Science • English (Fluent), Khmer (ភាសាខ្មែរ - Native)
                </div>
              </div>
            </div>
          </div>
        )}

        {variant === 'sidebar' && (
          <div className="grid grid-cols-[0.38fr_0.62fr]">
            <div className="bg-[#0F2544] p-4 text-white">
              <div className="mb-3 grid h-11 w-11 place-items-center rounded-lg bg-white/15">
                <User className="h-5 w-5 text-white" aria-hidden="true" />
              </div>
              <div className="text-sm font-bold text-white">Alex Morgan</div>
              <div className="mb-3 text-[10px] text-blue-200">Senior Engineer</div>
              <div className="mb-1 text-[9.5px] font-bold uppercase tracking-wider text-blue-200">Skills</div>
              <div className="mb-3 space-y-1 text-[10px] text-slate-200">
                <div>TypeScript • React</div>
                <div>PHP • Laravel • SQL</div>
              </div>
              <div className="mb-1 text-[9.5px] font-bold uppercase tracking-wider text-blue-200">Languages</div>
              <div className="text-[10px] text-slate-200">English • Khmer</div>
            </div>
            <div className="p-4">
              <div className="mb-1.5 border-b border-slate-200 pb-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0F2544]">
                Work Experience
              </div>
              <div className="text-xs font-bold text-slate-900">Senior Software Engineer</div>
              <div className="mb-1.5 text-[10px] text-slate-500">Horizon Digital Systems • 2023 – Present</div>
              <div className="mb-1.5 h-1.5 w-[94%] rounded bg-slate-200" />
              <div className="mb-3 h-1.5 w-[80%] rounded bg-slate-200" />
              <div className="text-xs font-bold text-slate-900">Web Developer</div>
              <div className="mb-1.5 text-[10px] text-slate-500">CloudBridge Solutions • 2020 – 2023</div>
              <div className="mb-1.5 h-1.5 w-[88%] rounded bg-slate-200" />
              <div className="h-1.5 w-[70%] rounded bg-slate-200" />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-2 text-[11px] font-medium text-slate-500">
          <span>{footerBadge}</span>
          <span>10 Templates</span>
        </div>
      </div>
    </div>
  );
}
