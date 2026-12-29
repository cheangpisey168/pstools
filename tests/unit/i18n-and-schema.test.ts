import { describe, expect, it } from 'vitest';
import en from '@/i18n/en.json';
import km from '@/i18n/km.json';
import { switchLocalePath } from '@/i18n';
import { normalizeCvData, personalFormSchema } from '@/lib/validation/cvSchema';
import { GUIDES } from '@/content/guides/data';
import { CV_TEMPLATES } from '@/features/cv-builder/utils/defaultData';

describe('i18n & CV Validation', () => {
  it('keeps top-level translation keys aligned between en and km', () => {
    expect(Object.keys(km).sort()).toEqual(Object.keys(en).sort());
    expect(Object.keys(km.cv).sort()).toEqual(Object.keys(en.cv).sort());
  });

  it('switches localized URLs cleanly', () => {
    expect(switchLocalePath('/en/guides/', 'km')).toBe('/km/guides/');
    expect(switchLocalePath('/km/tools/cv-builder/', 'en')).toBe('/en/tools/cv-builder/');
    expect(switchLocalePath('/', 'km')).toBe('/km/');
  });

  it('preserves all 10 CV templates and 8 bilingual educational guides', () => {
    expect(CV_TEMPLATES).toHaveLength(10);
    expect(GUIDES).toHaveLength(8);
  });

  it('normalizes legacy V1 CV payloads safely without data loss', () => {
    const legacyPayload = {
      version: 2,
      personal: {
        fullName: 'Sokha Dara',
        jobTitle: 'Product Designer',
        email: 'sokha@example.com'
      },
      settings: {
        template: 'navy-sidebar'
      }
    };
    const merged = normalizeCvData(legacyPayload);
    expect(merged).not.toBeNull();
    expect(merged?.personal.fullName).toBe('Sokha Dara');
    expect(merged?.settings.template).toBe('navy-sidebar');
    expect(merged?.sectionsOrder.length).toBeGreaterThan(0);
  });

  it('validates personal form emails via Zod', () => {
    const bad = personalFormSchema.safeParse({
      fullName: 'Alex Morgan',
      jobTitle: '',
      phone: '',
      email: 'not-an-email',
      location: '',
      linkedin: '',
      linkedinUrl: '',
      github: '',
      githubUrl: '',
      website: ''
    });
    expect(bad.success).toBe(false);
  });
});
