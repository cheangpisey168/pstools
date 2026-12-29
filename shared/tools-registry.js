/**
 * Central Tool Registry for ProTools Studio (Bilingual EN / KM)
 * Uses semantic SVG icon keys (Lucide-compatible) instead of letter badges.
 */
window.TOOLHUB_REGISTRY = {
  brand: {
    name: 'ProTools Studio',
    url: 'https://protools-studio.pages.dev'
  },
  categories: [
    { id: 'all', en: 'All Tools', km: 'ឧបករណ៍ទាំងអស់' },
    { id: 'career', en: 'Career', km: 'ការងារ' },
    { id: 'business', en: 'Business', km: 'អាជីវកម្ម' },
    { id: 'utilities', en: 'Utilities', km: 'ជំនួយឯកសារ' }
  ],
  tools: [
    {
      id: 'cv-studio',
      icon: 'file-user',
      category: 'career',
      status: 'live',
      editorUrl: '/tools/cv-studio/',
      overviewUrl: {
        en: '/en/tools/cv-builder/',
        km: '/km/tools/cv-builder/'
      },
      en: {
        name: 'Executive CV Studio',
        badge: 'Available Free',
        summary:
          'Build international and Cambodian A4 resumes with 10 executive templates, English & Khmer Unicode typography, live pagination, PDF export, and editable Word (.docx) export.',
        features: ['10 A4 Templates', 'PDF & Word (.docx)', 'Khmer & English Unicode']
      },
      km: {
        name: 'Executive CV Studio',
        badge: 'ប្រើប្រាស់ឥតគិតថ្លៃ',
        summary:
          'បង្កើតប្រវត្តិរូបសង្ខេបខ្នាត A4 ជាមួយគំរូ ១០ ប្រភេទ ពុម្ពអក្សរយូនីកូដខ្មែរ-អង់គ្លេស មើលទំព័រផ្ទាល់ និងទាញយកជា PDF ឬ Word (.docx)។',
        features: ['គំរូ A4 ចំនួន ១០', 'ទាញយក PDF និង Word', 'យូនីកូដខ្មែរ និងអង់គ្លេស']
      }
    },
    {
      id: 'cover-letter',
      icon: 'file-text',
      category: 'career',
      status: 'coming-soon',
      en: {
        name: 'Cover Letter Builder',
        badge: 'Planned',
        summary: 'Create matching cover letters styled alongside your CV templates with A4 PDF and Word export.'
      },
      km: {
        name: 'ឧបករណ៍បង្កើត Cover Letter',
        badge: 'ក្នុងផែនការ',
        summary: 'សរសេរលិខិតអម CV ដែលស៊ីគ្នាជាមួយគំរូ CV របស់អ្នក ព្រមទាំងទាញយក PDF និង Word។'
      }
    },
    {
      id: 'invoice-maker',
      icon: 'receipt',
      category: 'business',
      status: 'coming-soon',
      en: {
        name: 'Invoice & Quotation Maker',
        badge: 'Planned',
        summary: 'Prepare clean USD and KHR invoices, quotations, and receipts directly in your browser.'
      },
      km: {
        name: 'ឧបករណ៍បង្កើតវិក្កយបត្រ និងសម្រង់តម្លៃ',
        badge: 'ក្នុងផែនការ',
        summary: 'បង្កើតវិក្កយបត្រ និងសម្រង់តម្លៃជា USD ឬ KHR ដោយផ្ទាល់លើកម្មវិធីរុករក។'
      }
    },
    {
      id: 'pdf-utilities',
      icon: 'files',
      category: 'utilities',
      status: 'coming-soon',
      en: {
        name: 'PDF & Image Tools',
        badge: 'Planned',
        summary: 'Client-side document and image utilities that run privately inside your browser.'
      },
      km: {
        name: 'ឧបករណ៍ PDF និងរូបភាព',
        badge: 'ក្នុងផែនការ',
        summary: 'ឧបករណ៍ជំនួយឯកសារ និងរូបភាពដែលដំណើរការផ្ទាល់ក្នុងកម្មវិធីរុករកយ៉ាងឯកជន។'
      }
    }
  ]
};
