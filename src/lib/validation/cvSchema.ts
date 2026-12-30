import { z } from 'zod';
import type { CvData } from '@/features/cv-builder/types/cv';
import { createDefaultCvData } from '@/features/cv-builder/utils/defaultData';

// Avoid Zod v4's Function('') JIT probe so strict CSP (without 'unsafe-eval') never logs violations.
z.config({ jitless: true });

export const personalFormSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required'),
  jobTitle: z.string().trim(),
  phone: z.string().trim(),
  email: z
    .string()
    .trim()
    .refine((v) => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), {
      message: 'Please enter a valid email address'
    }),
  location: z.string().trim(),
  linkedin: z.string().trim(),
  linkedinUrl: z.string().trim(),
  github: z.string().trim(),
  githubUrl: z.string().trim(),
  website: z.string().trim()
});

export type PersonalFormValues = z.infer<typeof personalFormSchema>;

const templateIdSchema = z.enum([
  'modern-corporate',
  'minimalist-ats',
  'software-engineer',
  'executive-professional',
  'elegant-two-column',
  'harvard-classic',
  'swiss-clean-grid',
  'navy-sidebar',
  'right-sidebar',
  'nordic-timeline'
]);

const looseCvDataSchema = z.object({
  version: z.number().optional(),
  settings: z
    .object({
      template: templateIdSchema.optional(),
      themeColor: z.string().optional(),
      fontPreset: z.string().optional(),
      customFont: z.object({
        family: z.string().trim().min(1).max(128),
        source: z.string().max(7000000).regex(/^data:font\/(ttf|otf);base64,[A-Za-z0-9+/]+=*$/)
      }).optional(),
      fontSize: z.number().min(7.5).max(12).optional(),
      lineHeight: z.number().min(1.15).max(2.0).optional(),
      pageMargin: z.number().min(8).max(22).optional(),
      showPhoto: z.boolean().optional(),
      photoShape: z.enum(['rounded', 'circle', 'square']).optional(),
      photoPosition: z.string().optional(),
      showLanguageBars: z.boolean().optional(),
      showPageNumbers: z.boolean().optional()
    })
    .optional(),
  personal: z.record(z.string(), z.unknown()).optional(),
  summary: z.string().optional(),
  experience: z.array(z.record(z.string(), z.unknown())).optional(),
  technicalSkills: z.array(z.record(z.string(), z.unknown())).optional(),
  professionalSkills: z.array(z.string()).optional(),
  projects: z.array(z.record(z.string(), z.unknown())).optional(),
  education: z.array(z.record(z.string(), z.unknown())).optional(),
  certifications: z.array(z.record(z.string(), z.unknown())).optional(),
  languages: z.array(z.record(z.string(), z.unknown())).optional(),
  references: z.record(z.string(), z.unknown()).optional(),
  customSections: z.record(z.string(), z.unknown()).optional(),
  sectionsOrder: z.array(z.record(z.string(), z.unknown())).optional()
});

/**
 * Safely validates and merges any partial/legacy CV JSON object (e.g. from V1 localStorage
 * or user JSON import) with current defaults so older user data never breaks V2.
 */
export function normalizeCvData(raw: unknown): CvData | null {
  const parsed = looseCvDataSchema.safeParse(raw);
  if (!parsed.success) return null;

  const base = createDefaultCvData();
  const src = raw as Partial<CvData>;

  const merged: CvData = {
    ...base,
    ...src,
    version: 2,
    settings: {
      ...base.settings,
      ...(src.settings || {})
    },
    personal: {
      ...base.personal,
      ...(src.personal || {})
    },
    references: {
      ...base.references,
      ...(src.references || {}),
      items: Array.isArray(src.references?.items) ? src.references.items : base.references.items
    },
    customSections: {
      ...(src.customSections || {})
    },
    experience: Array.isArray(src.experience) ? src.experience : base.experience,
    technicalSkills: Array.isArray(src.technicalSkills) ? src.technicalSkills : base.technicalSkills,
    professionalSkills: Array.isArray(src.professionalSkills)
      ? src.professionalSkills
      : base.professionalSkills,
    projects: Array.isArray(src.projects) ? src.projects : base.projects,
    education: Array.isArray(src.education) ? src.education : base.education,
    certifications: Array.isArray(src.certifications) ? src.certifications : base.certifications,
    languages: Array.isArray(src.languages) ? src.languages : base.languages,
    sectionsOrder: Array.isArray(src.sectionsOrder) && src.sectionsOrder.length > 0
      ? src.sectionsOrder
      : base.sectionsOrder
  };

  return merged;
}
