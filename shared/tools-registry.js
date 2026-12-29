/**
 * Single Source of Truth for all tools in your Multi-Tool Hub.
 *
 * HOW TO ADD A NEW TOOL LATER:
 * 1. Create a folder under `tools/your-new-tool/` with its own `index.html`.
 * 2. Add (or update) one entry in the `tools` array below with `status: 'live'`.
 * 3. Commit & push to GitHub — Cloudflare Pages updates automatically!
 */
window.TOOLHUB_REGISTRY = {
  brand: {
    name: 'ProTools Studio',
    shortMark: 'PT',
    tagline: 'Free Online Document & Productivity Tools',
    description:
      'Fast, privacy-first browser tools you can use immediately for free. Choose a tool below to get started—all processing runs locally on your device.'
  },
  categories: [
    { id: 'all', label: 'All Tools' },
    { id: 'career', label: 'Career' },
    { id: 'business', label: 'Business' },
    { id: 'utilities', label: 'Utilities' }
  ],
  tools: [
    {
      id: 'cv-studio',
      name: 'Executive CV Studio',
      category: 'career',
      status: 'live',
      badge: 'Live • Free',
      url: 'tools/cv-studio/',
      icon: 'CV',
      accent: '#1b365d',
      summary:
        'Design international A4 resumes with 10 executive templates, English & Khmer Unicode typography, live pagination, PDF export, and editable Microsoft Word (.docx) export.',
      features: ['10 Templates', 'A4 PDF & Word (.docx)', 'Khmer & English', 'ATS-Ready']
    },
    {
      id: 'cover-letter',
      name: 'Cover Letter Builder',
      category: 'career',
      status: 'coming-soon',
      badge: 'Coming Soon',
      url: '',
      icon: 'CL',
      accent: '#24578a',
      summary:
        'Create clean, recruiter-ready cover letters styled to match your CV templates with instant A4 PDF and Word export.',
      features: ['Matching CV Styles', 'A4 Print & PDF', 'Templates']
    },
    {
      id: 'invoice-maker',
      name: 'Invoice & Quotation Maker',
      category: 'business',
      status: 'coming-soon',
      badge: 'Coming Soon',
      url: '',
      icon: 'IN',
      accent: '#16425b',
      summary:
        'Generate professional multi-currency invoices, quotations, and receipts (USD / KHR) with automatic totals and PDF download.',
      features: ['USD & KHR Ready', 'Auto Tax & Totals', 'PDF Export']
    },
    {
      id: 'pdf-utilities',
      name: 'Quick PDF & Image Tools',
      category: 'utilities',
      status: 'coming-soon',
      badge: 'Coming Soon',
      url: '',
      icon: 'PF',
      accent: '#1f2937',
      summary:
        'Merge, compress, and convert documents or profile photos right in your browser with zero file uploads to external servers.',
      features: ['100% Client-Side', 'Fast & Private', 'No Watermark']
    }
  ]
};
