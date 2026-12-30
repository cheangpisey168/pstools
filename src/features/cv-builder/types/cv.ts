export type TemplateId =
  | 'modern-corporate'
  | 'minimalist-ats'
  | 'software-engineer'
  | 'executive-professional'
  | 'elegant-two-column'
  | 'harvard-classic'
  | 'swiss-clean-grid'
  | 'navy-sidebar'
  | 'right-sidebar'
  | 'nordic-timeline';

export type PhotoShape = 'rounded' | 'circle' | 'square';
export type SectionPlacement = 'main' | 'sidebar';

export interface FontPreset {
  id: string;
  label: string;
  heading: string;
  body: string;
  wordAscii: string;
  wordKhmer: string;
  description: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  tint: string;
}

export interface CvTemplateMeta {
  id: TemplateId;
  name: string;
  shortName: string;
  badge: string;
  layout: string;
  description: string;
}

export interface CvSettings {
  template: TemplateId;
  themeColor: string;
  fontPreset: string;
  customFont?: { family: string; source: string };
  fontSize: number;
  lineHeight: number;
  pageMargin: number;
  showPhoto: boolean;
  photoShape: PhotoShape;
  photoPosition: string;
  showLanguageBars: boolean;
  showPageNumbers: boolean;
}

export interface CvPersonal {
  fullName: string;
  jobTitle: string;
  phone: string;
  email: string;
  location: string;
  linkedin: string;
  linkedinUrl: string;
  github: string;
  githubUrl: string;
  website: string;
  photo: string;
}

export interface CvExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  bullets: string[];
}

export interface CvTechnicalSkillGroup {
  id: string;
  category: string;
  items: string[];
}

export interface CvProjectItem {
  id: string;
  title: string;
  organization: string;
  period: string;
  technologies: string;
  link: string;
  description: string;
}

export interface CvEducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  details: string;
}

export interface CvCertificationItem {
  id: string;
  title: string;
  issuer: string;
  period: string;
  details: string;
}

export interface CvLanguageItem {
  id: string;
  name: string;
  proficiency: string;
  level: number;
}

export interface CvReferenceItem {
  id: string;
  name: string;
  role: string;
  organization: string;
  contact: string;
}

export interface CvReferences {
  mode: 'on-request' | 'list';
  note: string;
  items: CvReferenceItem[];
}

export interface CvCustomSectionData {
  content: string;
  bullets: string[];
}

export interface CvSectionConfig {
  id: string;
  type:
    | 'summary'
    | 'experience'
    | 'technicalSkills'
    | 'professionalSkills'
    | 'projects'
    | 'education'
    | 'certifications'
    | 'languages'
    | 'references'
    | 'custom';
  title: string;
  visible: boolean;
  placement: SectionPlacement;
}

export interface CvData {
  version: number;
  settings: CvSettings;
  personal: CvPersonal;
  summary: string;
  experience: CvExperienceItem[];
  technicalSkills: CvTechnicalSkillGroup[];
  professionalSkills: string[];
  projects: CvProjectItem[];
  education: CvEducationItem[];
  certifications: CvCertificationItem[];
  languages: CvLanguageItem[];
  references: CvReferences;
  customSections: Record<string, CvCustomSectionData>;
  sectionsOrder: CvSectionConfig[];
}

export interface CvDraftRecord {
  id: string;
  title: string;
  updatedAt: number;
  createdAt: number;
  data: CvData;
}

export interface CvSnapshotRecord {
  id: string;
  draftId: string;
  savedAt: number;
  data: CvData;
}
