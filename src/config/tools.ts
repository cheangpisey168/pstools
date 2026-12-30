import type { Locale } from './site';

export type ToolCategory = 'career' | 'business' | 'pdf' | 'image' | 'utilities';
export type ToolAvailability = 'live' | 'coming-soon';
export type ToolIconName = 'file-user' | 'file-text' | 'receipt' | 'files' | 'image' | 'calculator';

export interface ToolDefinition {
  id: string;
  slug: string;
  category: ToolCategory;
  icon: ToolIconName;
  status: ToolAvailability;
  featured: boolean;
  supportedLanguages: readonly Locale[];
  route: Record<Locale, string>;
  titleKey: string;
  descriptionKey: string;
  seo: Record<Locale, { title: string; description: string }>;
  verifiedFeatures?: Record<Locale, readonly string[]>;
}

export const TOOLS_REGISTRY: readonly ToolDefinition[] = [
  {
    id: 'cv-builder',
    slug: 'cv-builder',
    category: 'career',
    icon: 'file-user',
    status: 'live',
    featured: true,
    supportedLanguages: ['en', 'km'],
    route: {
      en: '/en/tools/cv-builder/',
      km: '/km/tools/cv-builder/'
    },
    titleKey: 'tools.cvBuilder.name',
    descriptionKey: 'tools.cvBuilder.description',
    seo: {
      en: {
        title: 'Executive CV Studio — Free A4 CV Builder (PDF & Word Export) | PS Tools',
        description:
          'Create professional A4 resumes in English and Khmer Unicode with 10 executive templates, live pagination, PDF export, and editable Microsoft Word (.docx) export.'
      },
      km: {
        title: 'Executive CV Studio — ឧបករណ៍បង្កើត CV ខ្នាត A4 (PDF & Word) | PS Tools',
        description:
          'បង្កើតប្រវត្តិរូបសង្ខេបខ្នាត A4 ទាំងភាសាខ្មែរ និងអង់គ្លេស ជាមួយគំរូ ១០ ប្រភេទ មើលទំព័រផ្ទាល់ និងទាញយកជា PDF ឬ Word (.docx) ដោយឥតគិតថ្លៃ។'
      }
    },
    verifiedFeatures: {
      en: [
        '10 executive and ATS-friendly A4 templates',
        'English & Khmer Unicode typography presets',
        'Real-time A4 auto-pagination preview',
        'High-resolution PDF & Print A4 output',
        'Editable Microsoft Word (.docx) export',
        'Local IndexedDB multi-draft saving + JSON backup'
      ],
      km: [
        'គំរូ CV វិជ្ជាជីវៈ និង ATS ខ្នាត A4 ចំនួន ១០',
        'ពុម្ពអក្សរយូនីកូដខ្មែរ និងអង់គ្លេសត្រឹមត្រូវ',
        'មើលទម្រង់ A4 ផ្ទាល់ និងបែងចែកទំព័រស្វ័យប្រវត្តិ',
        'ទាញយក PDF គុណភាពច្បាស់ និងបោះពុម្ព A4',
        'ទាញយកឯកសារ Microsoft Word (.docx) កែសម្រួលបាន',
        'រក្សាទុកច្រើនសេចក្តីព្រាងក្នុងឧបករណ៍ + JSON បម្រុង'
      ]
    }
  },
  {
    id: 'cover-letter',
    slug: 'cover-letter',
    category: 'career',
    icon: 'file-text',
    status: 'coming-soon',
    featured: false,
    supportedLanguages: ['en', 'km'],
    route: { en: '/en/tools/', km: '/km/tools/' },
    titleKey: 'upcoming.coverLetter.name',
    descriptionKey: 'upcoming.coverLetter.description',
    seo: {
      en: { title: 'Cover Letter Builder — Coming Soon', description: 'Matching cover letters.' },
      km: { title: 'Cover Letter Builder — នឹងមកដល់ឆាប់ៗ', description: 'លិខិតអម CV។' }
    }
  },
  {
    id: 'invoice-maker',
    slug: 'invoice-maker',
    category: 'business',
    icon: 'receipt',
    status: 'coming-soon',
    featured: false,
    supportedLanguages: ['en', 'km'],
    route: { en: '/en/tools/', km: '/km/tools/' },
    titleKey: 'upcoming.invoiceMaker.name',
    descriptionKey: 'upcoming.invoiceMaker.description',
    seo: {
      en: { title: 'Invoice & Quotation Maker — Coming Soon', description: 'USD/KHR invoices.' },
      km: { title: 'ឧបករណ៍បង្កើតវិក្កយបត្រ — នឹងមកដល់ឆាប់ៗ', description: 'វិក្កយបត្រ USD/KHR។' }
    }
  },
  {
    id: 'pdf-image-tools',
    slug: 'pdf-image-tools',
    category: 'pdf',
    icon: 'files',
    status: 'coming-soon',
    featured: false,
    supportedLanguages: ['en', 'km'],
    route: { en: '/en/tools/', km: '/km/tools/' },
    titleKey: 'upcoming.pdfTools.name',
    descriptionKey: 'upcoming.pdfTools.description',
    seo: {
      en: { title: 'PDF & Image Tools — Coming Soon', description: 'Browser PDF utilities.' },
      km: { title: 'ឧបករណ៍ PDF និងរូបភាព — នឹងមកដល់ឆាប់ៗ', description: 'ឧបករណ៍ជំនួយ PDF។' }
    }
  }
];

export function getLiveTools(): ToolDefinition[] {
  return TOOLS_REGISTRY.filter((t) => t.status === 'live');
}

export function getUpcomingTools(): ToolDefinition[] {
  return TOOLS_REGISTRY.filter((t) => t.status === 'coming-soon');
}

export function getFeaturedTool(): ToolDefinition | undefined {
  return TOOLS_REGISTRY.find((t) => t.status === 'live' && t.featured) ?? getLiveTools()[0];
}

export const categories = [...new Set(TOOLS_REGISTRY.map(tool => tool.category))];
