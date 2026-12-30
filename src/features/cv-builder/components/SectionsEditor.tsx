import * as React from 'react';
import { ArrowDown, ArrowUp, ChevronDown, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import type { Locale } from '@/config/site';
import { getDictionary } from '@/i18n';
import { useCvStore } from '@/features/cv-builder/stores/useCvStore';
import type { CvSectionConfig, SectionPlacement } from '@/features/cv-builder/types/cv';

interface SectionsEditorProps {
  lang: Locale;
}

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function SectionsEditor({ lang }: SectionsEditorProps) {
  const dict = getDictionary(lang).cv;
  const data = useCvStore((s) => s.data);
  const updateData = useCvStore((s) => s.updateData);
  const twoColumns = ['elegant-two-column', 'navy-sidebar', 'right-sidebar'].includes(data.settings.template);
  const [openId, setOpenId] = React.useState<string>('experience');

  const inputCls =
    'w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1.5 text-sm text-[var(--heading)] focus:border-[var(--primary)] focus:outline-none';
  const textareaCls =
    'w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-2 text-sm text-[var(--heading)] focus:border-[var(--primary)] focus:outline-none';

  function moveSection(index: number, delta: number) {
    updateData((prev) => {
      const next = [...prev.sectionsOrder];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      const item = next[index]!;
      next[index] = next[target]!;
      next[target] = item;
      return { ...prev, sectionsOrder: next };
    });
  }

  function toggleVisibility(id: string) {
    updateData((prev) => ({
      ...prev,
      sectionsOrder: prev.sectionsOrder.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s))
    }));
  }

  function updateSectionMeta(id: string, patch: Partial<CvSectionConfig>) {
    updateData((prev) => ({
      ...prev,
      sectionsOrder: prev.sectionsOrder.map((s) => (s.id === id ? { ...s, ...patch } : s))
    }));
  }

  function addCustomSection() {
    const id = uid('custom');
    updateData((prev) => ({
      ...prev,
      customSections: {
        ...prev.customSections,
        [id]: { content: '', bullets: ['Add a highlight or achievement here.'] }
      },
      sectionsOrder: [
        ...prev.sectionsOrder,
        { id, type: 'custom', title: 'Additional Information', visible: true, placement: 'main' }
      ]
    }));
    setOpenId(id);
  }

  function removeCustomSection(id: string) {
    updateData((prev) => {
      const restCustom = { ...prev.customSections };
      delete restCustom[id];
      return {
        ...prev,
        customSections: restCustom,
        sectionsOrder: prev.sectionsOrder.filter((s) => s.id !== id)
      };
    });
  }

  function renderSectionBody(sec: CvSectionConfig) {
    switch (sec.type) {
      case 'summary':
        return (
          <textarea
            rows={4}
            className={textareaCls}
            value={data.summary}
            onChange={(e) => updateData((prev) => ({ ...prev, summary: e.target.value }))}
          />
        );

      case 'experience':
        return (
          <div className="space-y-3">
            {data.experience.map((exp, idx) => (
              <div key={exp.id} className="space-y-2 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--heading)]">
                    #{idx + 1} {exp.role || 'Role'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateData((prev) => ({
                        ...prev,
                        experience: prev.experience.filter((_, i) => i !== idx)
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{dict.remove}</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    className={inputCls}
                    placeholder="Role / Title"
                    value={exp.role}
                    onChange={(e) =>
                      updateData((prev) => ({
                        ...prev,
                        experience: prev.experience.map((it, i) => (i === idx ? { ...it, role: e.target.value } : it))
                      }))
                    }
                  />
                  <input
                    className={inputCls}
                    placeholder="Company"
                    value={exp.company}
                    onChange={(e) =>
                      updateData((prev) => ({
                        ...prev,
                        experience: prev.experience.map((it, i) => (i === idx ? { ...it, company: e.target.value } : it))
                      }))
                    }
                  />
                  <input
                    className={inputCls}
                    placeholder="Period (e.g. 2023 – Present)"
                    value={exp.period}
                    onChange={(e) =>
                      updateData((prev) => ({
                        ...prev,
                        experience: prev.experience.map((it, i) => (i === idx ? { ...it, period: e.target.value } : it))
                      }))
                    }
                  />
                  <input
                    className={inputCls}
                    placeholder="Location (optional)"
                    value={exp.location}
                    onChange={(e) =>
                      updateData((prev) => ({
                        ...prev,
                        experience: prev.experience.map((it, i) => (i === idx ? { ...it, location: e.target.value } : it))
                      }))
                    }
                  />
                </div>
                <textarea
                  rows={4}
                  className={textareaCls}
                  placeholder="One bullet point per line..."
                  value={exp.bullets.join('\n')}
                  onChange={(e) =>
                    updateData((prev) => ({
                      ...prev,
                      experience: prev.experience.map((it, i) =>
                        i === idx ? { ...it, bullets: e.target.value.split(/\r?\n/) } : it
                      )
                    }))
                  }
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                updateData((prev) => ({
                  ...prev,
                  experience: [
                    ...prev.experience,
                    { id: uid('exp'), role: 'Position Title', company: 'Company Name', period: '2024 – Present', location: '', bullets: ['Describe key responsibilities and outcomes.'] }
                  ]
                }))
              }
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-dashed border-[var(--border-strong)] px-3 py-1.5 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary-soft)] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dict.addItem}</span>
            </button>
          </div>
        );

      case 'technicalSkills':
        return (
          <div className="space-y-3">
            {data.technicalSkills.map((grp, idx) => (
              <div key={grp.id} className="space-y-2 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] p-3">
                <div className="flex items-center gap-2">
                  <input
                    className={inputCls}
                    placeholder="Category (e.g. Languages)"
                    value={grp.category}
                    onChange={(e) =>
                      updateData((prev) => ({
                        ...prev,
                        technicalSkills: prev.technicalSkills.map((it, i) =>
                          i === idx ? { ...it, category: e.target.value } : it
                        )
                      }))
                    }
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateData((prev) => ({
                        ...prev,
                        technicalSkills: prev.technicalSkills.filter((_, i) => i !== idx)
                      }))
                    }
                    className="rounded p-1.5 text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer"
                    aria-label={dict.remove}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <input
                  className={inputCls}
                  placeholder="Comma-separated skills (e.g. TypeScript, React, SQL)"
                  value={grp.items.join(', ')}
                  onChange={(e) =>
                    updateData((prev) => ({
                      ...prev,
                      technicalSkills: prev.technicalSkills.map((it, i) =>
                        i === idx
                          ? {
                              ...it,
                              items: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean)
                            }
                          : it
                      )
                    }))
                  }
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                updateData((prev) => ({
                  ...prev,
                  technicalSkills: [...prev.technicalSkills, { id: uid('ts'), category: 'Tools', items: ['Git'] }]
                }))
              }
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-dashed border-[var(--border-strong)] px-3 py-1.5 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary-soft)] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dict.addItem}</span>
            </button>
          </div>
        );

      case 'professionalSkills':
        return (
          <textarea
            rows={5}
            className={textareaCls}
            placeholder="One professional skill per line..."
            value={data.professionalSkills.join('\n')}
            onChange={(e) =>
              updateData((prev) => ({
                ...prev,
                professionalSkills: e.target.value.split(/\r?\n/)
              }))
            }
          />
        );

      case 'projects':
        return (
          <div className="space-y-3">
            {data.projects.map((proj, idx) => (
              <div key={proj.id} className="space-y-2 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--heading)]">#{idx + 1} {proj.title || 'Project'}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateData((prev) => ({ ...prev, projects: prev.projects.filter((_, i) => i !== idx) }))
                    }
                    className="text-xs text-[var(--danger)] hover:underline cursor-pointer"
                  >
                    {dict.remove}
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    className={inputCls}
                    placeholder="Project Title"
                    value={proj.title}
                    onChange={(e) =>
                      updateData((prev) => ({
                        ...prev,
                        projects: prev.projects.map((it, i) => (i === idx ? { ...it, title: e.target.value } : it))
                      }))
                    }
                  />
                  <input
                    className={inputCls}
                    placeholder="Organization"
                    value={proj.organization}
                    onChange={(e) =>
                      updateData((prev) => ({
                        ...prev,
                        projects: prev.projects.map((it, i) => (i === idx ? { ...it, organization: e.target.value } : it))
                      }))
                    }
                  />
                  <input
                    className={inputCls}
                    placeholder="Period"
                    value={proj.period}
                    onChange={(e) =>
                      updateData((prev) => ({
                        ...prev,
                        projects: prev.projects.map((it, i) => (i === idx ? { ...it, period: e.target.value } : it))
                      }))
                    }
                  />
                  <input
                    className={inputCls}
                    placeholder="Technologies"
                    value={proj.technologies}
                    onChange={(e) =>
                      updateData((prev) => ({
                        ...prev,
                        projects: prev.projects.map((it, i) => (i === idx ? { ...it, technologies: e.target.value } : it))
                      }))
                    }
                  />
                </div>
                <textarea
                  rows={3}
                  className={textareaCls}
                  placeholder="Project summary..."
                  value={proj.description}
                  onChange={(e) =>
                    updateData((prev) => ({
                      ...prev,
                      projects: prev.projects.map((it, i) => (i === idx ? { ...it, description: e.target.value } : it))
                    }))
                  }
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                updateData((prev) => ({
                  ...prev,
                  projects: [
                    ...prev.projects,
                    { id: uid('proj'), title: 'New Project', organization: '', period: '2025', technologies: '', link: '', description: '' }
                  ]
                }))
              }
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-dashed border-[var(--border-strong)] px-3 py-1.5 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary-soft)] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dict.addItem}</span>
            </button>
          </div>
        );

      case 'education':
        return (
          <div className="space-y-3">
            {data.education.map((edu, idx) => (
              <div key={edu.id} className="space-y-2 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] p-3">
                <div className="flex justify-between">
                  <span className="text-xs font-bold text-[var(--heading)]">#{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateData((prev) => ({ ...prev, education: prev.education.filter((_, i) => i !== idx) }))
                    }
                    className="text-xs text-[var(--danger)] hover:underline cursor-pointer"
                  >
                    {dict.remove}
                  </button>
                </div>
                <input
                  className={inputCls}
                  placeholder="Degree"
                  value={edu.degree}
                  onChange={(e) =>
                    updateData((prev) => ({
                      ...prev,
                      education: prev.education.map((it, i) => (i === idx ? { ...it, degree: e.target.value } : it))
                    }))
                  }
                />
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    className={inputCls}
                    placeholder="Institution"
                    value={edu.institution}
                    onChange={(e) =>
                      updateData((prev) => ({
                        ...prev,
                        education: prev.education.map((it, i) => (i === idx ? { ...it, institution: e.target.value } : it))
                      }))
                    }
                  />
                  <input
                    className={inputCls}
                    placeholder="Period"
                    value={edu.period}
                    onChange={(e) =>
                      updateData((prev) => ({
                        ...prev,
                        education: prev.education.map((it, i) => (i === idx ? { ...it, period: e.target.value } : it))
                      }))
                    }
                  />
                </div>
                <input
                  className={inputCls}
                  placeholder="Details / Honors (optional)"
                  value={edu.details}
                  onChange={(e) =>
                    updateData((prev) => ({
                      ...prev,
                      education: prev.education.map((it, i) => (i === idx ? { ...it, details: e.target.value } : it))
                    }))
                  }
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                updateData((prev) => ({
                  ...prev,
                  education: [...prev.education, { id: uid('edu'), degree: 'Degree', institution: 'University', period: '2020 – 2024', details: '' }]
                }))
              }
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-dashed border-[var(--border-strong)] px-3 py-1.5 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary-soft)] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dict.addItem}</span>
            </button>
          </div>
        );

      case 'certifications':
        return (
          <div className="space-y-3">
            {data.certifications.map((cert, idx) => (
              <div key={cert.id} className="space-y-2 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] p-3">
                <div className="flex justify-between">
                  <span className="text-xs font-bold text-[var(--heading)]">#{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateData((prev) => ({ ...prev, certifications: prev.certifications.filter((_, i) => i !== idx) }))
                    }
                    className="text-xs text-[var(--danger)] hover:underline cursor-pointer"
                  >
                    {dict.remove}
                  </button>
                </div>
                <input
                  className={inputCls}
                  placeholder="Certification Title"
                  value={cert.title}
                  onChange={(e) =>
                    updateData((prev) => ({
                      ...prev,
                      certifications: prev.certifications.map((it, i) => (i === idx ? { ...it, title: e.target.value } : it))
                    }))
                  }
                />
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    className={inputCls}
                    placeholder="Issuer"
                    value={cert.issuer}
                    onChange={(e) =>
                      updateData((prev) => ({
                        ...prev,
                        certifications: prev.certifications.map((it, i) => (i === idx ? { ...it, issuer: e.target.value } : it))
                      }))
                    }
                  />
                  <input
                    className={inputCls}
                    placeholder="Year / Period"
                    value={cert.period}
                    onChange={(e) =>
                      updateData((prev) => ({
                        ...prev,
                        certifications: prev.certifications.map((it, i) => (i === idx ? { ...it, period: e.target.value } : it))
                      }))
                    }
                  />
                </div>
                <input
                  className={inputCls}
                  placeholder="Details"
                  value={cert.details}
                  onChange={(e) =>
                    updateData((prev) => ({
                      ...prev,
                      certifications: prev.certifications.map((it, i) => (i === idx ? { ...it, details: e.target.value } : it))
                    }))
                  }
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                updateData((prev) => ({
                  ...prev,
                  certifications: [...prev.certifications, { id: uid('cert'), title: 'Certification', issuer: '', period: '2025', details: '' }]
                }))
              }
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-dashed border-[var(--border-strong)] px-3 py-1.5 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary-soft)] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dict.addItem}</span>
            </button>
          </div>
        );

      case 'languages':
        return (
          <div className="space-y-3">
            {data.languages.map((item, idx) => (
              <div key={item.id} className="space-y-2 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] p-3">
                <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
                  <input
                    className={inputCls}
                    placeholder="Language"
                    value={item.name}
                    onChange={(e) =>
                      updateData((prev) => ({
                        ...prev,
                        languages: prev.languages.map((it, i) => (i === idx ? { ...it, name: e.target.value } : it))
                      }))
                    }
                  />
                  <input
                    className={inputCls}
                    placeholder="Proficiency"
                    value={item.proficiency}
                    onChange={(e) =>
                      updateData((prev) => ({
                        ...prev,
                        languages: prev.languages.map((it, i) => (i === idx ? { ...it, proficiency: e.target.value } : it))
                      }))
                    }
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateData((prev) => ({ ...prev, languages: prev.languages.filter((_, i) => i !== idx) }))
                    }
                    className="rounded p-1.5 text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer"
                    aria-label={dict.remove}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <label className="block text-xs text-[var(--muted)]">
                  Level: {item.level}%
                  <input
                    type="range"
                    min={10}
                    max={100}
                    step={5}
                    value={item.level}
                    onChange={(e) =>
                      updateData((prev) => ({
                        ...prev,
                        languages: prev.languages.map((it, i) =>
                          i === idx ? { ...it, level: Number(e.target.value) } : it
                        )
                      }))
                    }
                    className="mt-1 w-full"
                  />
                </label>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                updateData((prev) => ({
                  ...prev,
                  languages: [...prev.languages, { id: uid('lang'), name: 'Language', proficiency: 'Conversational', level: 70 }]
                }))
              }
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-dashed border-[var(--border-strong)] px-3 py-1.5 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary-soft)] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dict.addItem}</span>
            </button>
          </div>
        );

      case 'references':
        return (
          <div className="space-y-3">
            <select
              className={inputCls}
              value={data.references.mode}
              onChange={(e) =>
                updateData((prev) => ({
                  ...prev,
                  references: { ...prev.references, mode: e.target.value as 'on-request' | 'list' }
                }))
              }
            >
              <option value="on-request">Available upon request (single line)</option>
              <option value="list">List specific referees</option>
            </select>
            {data.references.mode === 'on-request' ? (
              <input
                className={inputCls}
                value={data.references.note}
                onChange={(e) =>
                  updateData((prev) => ({
                    ...prev,
                    references: { ...prev.references, note: e.target.value }
                  }))
                }
              />
            ) : (
              <div className="space-y-2">
                {data.references.items.map((ref, idx) => (
                  <div key={ref.id} className="space-y-2 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] p-3">
                    <div className="flex justify-between">
                      <span className="text-xs font-bold">#{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateData((prev) => ({
                            ...prev,
                            references: {
                              ...prev.references,
                              items: prev.references.items.filter((_, i) => i !== idx)
                            }
                          }))
                        }
                        className="text-xs text-[var(--danger)] cursor-pointer"
                      >
                        {dict.remove}
                      </button>
                    </div>
                    <input
                      className={inputCls}
                      placeholder="Referee Name"
                      value={ref.name}
                      onChange={(e) =>
                        updateData((prev) => ({
                          ...prev,
                          references: {
                            ...prev.references,
                            items: prev.references.items.map((it, i) => (i === idx ? { ...it, name: e.target.value } : it))
                          }
                        }))
                      }
                    />
                    <input
                      className={inputCls}
                      placeholder="Role & Organization"
                      value={ref.role}
                      onChange={(e) =>
                        updateData((prev) => ({
                          ...prev,
                          references: {
                            ...prev.references,
                            items: prev.references.items.map((it, i) => (i === idx ? { ...it, role: e.target.value } : it))
                          }
                        }))
                      }
                    />
                    <input
                      className={inputCls}
                      placeholder="Phone / Email"
                      value={ref.contact}
                      onChange={(e) =>
                        updateData((prev) => ({
                          ...prev,
                          references: {
                            ...prev.references,
                            items: prev.references.items.map((it, i) => (i === idx ? { ...it, contact: e.target.value } : it))
                          }
                        }))
                      }
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    updateData((prev) => ({
                      ...prev,
                      references: {
                        ...prev.references,
                        items: [...prev.references.items, { id: uid('ref'), name: '', role: '', organization: '', contact: '' }]
                      }
                    }))
                  }
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-dashed border-[var(--border-strong)] px-3 py-1.5 text-xs font-semibold text-[var(--primary)] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{dict.addItem}</span>
                </button>
              </div>
            )}
          </div>
        );

      case 'custom': {
        const custom = data.customSections[sec.id] || { content: '', bullets: [] };
        return (
          <div className="space-y-2">
            <textarea
              rows={3}
              className={textareaCls}
              placeholder="Paragraph text (optional)..."
              value={custom.content}
              onChange={(e) =>
                updateData((prev) => ({
                  ...prev,
                  customSections: {
                    ...prev.customSections,
                    [sec.id]: { ...custom, content: e.target.value }
                  }
                }))
              }
            />
            <textarea
              rows={3}
              className={textareaCls}
              placeholder="Bullet points (one per line)..."
              value={custom.bullets.join('\n')}
              onChange={(e) =>
                updateData((prev) => ({
                  ...prev,
                  customSections: {
                    ...prev.customSections,
                    [sec.id]: { ...custom, bullets: e.target.value.split(/\r?\n/) }
                  }
                }))
              }
            />
            <button
              type="button"
              onClick={() => removeCustomSection(sec.id)}
              className="text-xs font-semibold text-[var(--danger)] hover:underline cursor-pointer"
            >
              {dict.remove}
            </button>
          </div>
        );
      }
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-[var(--body)]">{lang === 'km' ? 'ចុចលើផ្នែកដើម្បីកែ។ ប្រើព្រួញដើម្បីប្ដូរលំដាប់ និងរូបភ្នែកដើម្បីបង្ហាញ ឬលាក់។' : 'Open a section to edit it. Use the arrows to reorder sections and the eye to show or hide them.'}</p>
      {data.sectionsOrder.map((sec, index) => {
        const isOpen = openId === sec.id;
        return (
          <div
            key={sec.id}
            className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]"
          >
            <div className="flex items-center justify-between gap-2 px-3 py-2.5">
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? '' : sec.id)}
                aria-expanded={isOpen}
                className="flex flex-1 items-center gap-2 text-left text-sm font-semibold text-[var(--heading)] cursor-pointer"
              >
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[var(--muted)] transition-transform ${
                    isOpen ? 'rotate-180 text-[var(--primary)]' : ''
                  }`}
                  aria-hidden="true"
                />
                <span className={sec.visible ? '' : 'line-through opacity-50'}>{sec.title}</span>
              </button>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveSection(index, -1)}
                  disabled={index === 0}
                  aria-label="Move section up"
                  className="rounded p-2 text-[var(--muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--heading)] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(index, 1)}
                  disabled={index === data.sectionsOrder.length - 1}
                  aria-label="Move section down"
                  className="rounded p-2 text-[var(--muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--heading)] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleVisibility(sec.id)}
                  aria-label={sec.visible ? 'Hide section' : 'Show section'}
                  className="rounded p-2 text-[var(--muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--heading)] cursor-pointer"
                >
                  {sec.visible ? <Eye className="h-3.5 w-3.5" aria-hidden="true" /> : <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />}
                </button>
              </div>
            </div>

            {isOpen && (
              <div className="space-y-3 border-t border-[var(--border)] p-3">
                <div className="grid grid-cols-[1fr_auto] gap-2">
                  <input
                    aria-label="Section title"
                    className={inputCls}
                    value={sec.title}
                    onChange={(e) => updateSectionMeta(sec.id, { title: e.target.value })}
                  />
                  {twoColumns && <select
                    aria-label="Column placement"
                    className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-1.5 text-xs text-[var(--heading)]"
                    value={sec.placement}
                    onChange={(e) =>
                      updateSectionMeta(sec.id, { placement: e.target.value as SectionPlacement })
                    }
                  >
                    <option value="main">{lang === 'km' ? 'ជួរមេ' : 'Main'}</option>
                    <option value="sidebar">{lang === 'km' ? 'ជួរចំហៀង' : 'Sidebar'}</option>
                  </select>}
                </div>
                {renderSectionBody(sec)}
              </div>
            )}
          </div>
        );
      })}

      <button
        type="button"
        onClick={addCustomSection}
        className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--primary)] hover:bg-[var(--primary-soft)] cursor-pointer"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        <span>{dict.addCustomSection}</span>
      </button>
    </div>
  );
}
