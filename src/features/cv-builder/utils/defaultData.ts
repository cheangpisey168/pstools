import type {
  CvData,
  CvTemplateMeta,
  FontPreset,
  ThemePreset
} from '@/features/cv-builder/types/cv';

export const DEFAULT_PROFILE_PHOTO =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="380" viewBox="0 0 320 380">' +
      '<defs>' +
      '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#e2e8f0"/>' +
      '<stop offset="100%" stop-color="#cbd5e1"/>' +
      '</linearGradient>' +
      '<linearGradient id="suit" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#1e3a5f"/>' +
      '<stop offset="100%" stop-color="#0f2544"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<rect width="320" height="380" fill="url(#bg)"/>' +
      '<circle cx="160" cy="136" r="54" fill="#64748b"/>' +
      '<path d="M58 380 C62 276 106 232 160 232 C214 232 258 276 262 380 Z" fill="url(#suit)"/>' +
      '<path d="M134 236 L160 286 L186 236 Z" fill="#f8fafc"/>' +
      '<path d="M153 252 L160 286 L167 252 L160 242 Z" fill="#2b4c7e"/>' +
      '</svg>'
  );

export const FONT_PRESETS: readonly FontPreset[] = [
  {
    id: 'inter-khmer',
    label: 'Inter + Noto Sans Khmer (Corporate)',
    heading: "'Inter', 'Noto Sans Khmer', 'Segoe UI', sans-serif",
    body: "'Inter', 'Noto Sans Khmer', 'Segoe UI', sans-serif",
    wordAscii: 'Calibri',
    wordKhmer: 'Noto Sans Khmer',
    description: 'Clean international corporate sans-serif with full Khmer Unicode support'
  },
  {
    id: 'jakarta-kantumruy',
    label: 'Plus Jakarta Sans + Kantumruy Pro (Modern)',
    heading: "'Plus Jakarta Sans', 'Kantumruy Pro', 'Noto Sans Khmer', sans-serif",
    body: "'Plus Jakarta Sans', 'Kantumruy Pro', 'Noto Sans Khmer', sans-serif",
    wordAscii: 'Segoe UI',
    wordKhmer: 'Kantumruy Pro',
    description: 'Contemporary geometric UI sans paired with modern Khmer typography'
  },
  {
    id: 'merriweather-serif',
    label: 'Merriweather + Source Sans + Noto Serif Khmer (Executive)',
    heading: "'Merriweather', 'Noto Serif Khmer', Georgia, serif",
    body: "'Source Sans 3', 'Noto Sans Khmer', 'Segoe UI', sans-serif",
    wordAscii: 'Georgia',
    wordKhmer: 'Noto Serif Khmer',
    description: 'Editorial serif headings with highly legible corporate body copy'
  },
  {
    id: 'ibm-plex-tech',
    label: 'IBM Plex Sans + Mono + Noto Sans Khmer (Tech)',
    heading: "'IBM Plex Sans', 'Noto Sans Khmer', 'Segoe UI', sans-serif",
    body: "'IBM Plex Sans', 'Noto Sans Khmer', 'Segoe UI', sans-serif",
    wordAscii: 'Segoe UI',
    wordKhmer: 'Noto Sans Khmer',
    description: 'Precision engineering typography suited for software roles'
  },
  {
    id: 'source-battambang',
    label: 'Source Sans 3 + Battambang (ATS Classic)',
    heading: "'Source Sans 3', 'Battambang', 'Noto Sans Khmer', Arial, sans-serif",
    body: "'Source Sans 3', 'Battambang', 'Noto Sans Khmer', Arial, sans-serif",
    wordAscii: 'Arial',
    wordKhmer: 'Battambang',
    description: 'Classic recruiter-friendly readability across English and Khmer'
  }
];

export const THEME_PRESETS: readonly ThemePreset[] = [
  { id: 'classic-navy', name: 'Classic Navy', primary: '#1B365D', secondary: '#2B4C7E', tint: '#F3F6FA' },
  { id: 'midnight-navy', name: 'Midnight Executive', primary: '#0F2544', secondary: '#234473', tint: '#F2F5F9' },
  { id: 'royal-slate', name: 'Corporate Slate', primary: '#1E3A5F', secondary: '#335C81', tint: '#F4F7FA' },
  { id: 'deep-charcoal', name: 'Executive Charcoal', primary: '#1F2937', secondary: '#374151', tint: '#F5F6F8' },
  { id: 'ocean-steel', name: 'Deep Steel Blue', primary: '#16425B', secondary: '#2F6690', tint: '#F2F7F9' }
];

export const CV_TEMPLATES: readonly CvTemplateMeta[] = [
  {
    id: 'modern-corporate',
    name: 'Modern Corporate',
    shortName: 'Modern Corporate',
    badge: 'Popular',
    layout: 'banner',
    description: 'Authoritative navy header band, clean contact strip, and crisp international corporate hierarchy.'
  },
  {
    id: 'minimalist-ats',
    name: 'Minimalist ATS-Friendly',
    shortName: 'Minimalist ATS',
    badge: '100% ATS',
    layout: 'single',
    description: 'Strictly single-column, text-first structure engineered for flawless Applicant Tracking System parsing.'
  },
  {
    id: 'software-engineer',
    name: 'Software Engineer / IT',
    shortName: 'Software / IT',
    badge: 'Tech Stack',
    layout: 'tech',
    description: 'Technical precision layout highlighting architecture, categorized stack pills, and chronological impact.'
  },
  {
    id: 'executive-professional',
    name: 'Executive Professional',
    shortName: 'Executive',
    badge: 'Leadership',
    layout: 'executive',
    description: 'Refined editorial letterhead, classic double-rule dividers, and high-trust executive typography.'
  },
  {
    id: 'elegant-two-column',
    name: 'Elegant Two-Column',
    shortName: 'Two-Column',
    badge: 'Balanced',
    layout: 'left-light',
    description: 'Asymmetric 31/69 light sidebar layout maximizing scanability while maintaining clean A4 printing.'
  },
  {
    id: 'harvard-classic',
    name: 'Harvard Classic',
    shortName: 'Harvard Classic',
    badge: '100% ATS',
    layout: 'harvard',
    description: 'Timeless Ivy League & global recruitment standard with centered serif masthead and crisp section rules.'
  },
  {
    id: 'swiss-clean-grid',
    name: 'Swiss Clean Grid',
    shortName: 'Swiss Grid',
    badge: 'Minimalist',
    layout: 'swiss',
    description: 'Architectural Swiss typographic grid placing section titles in a calm left rail beside clean content.'
  },
  {
    id: 'navy-sidebar',
    name: 'Executive Navy Sidebar',
    shortName: 'Navy Sidebar',
    badge: 'Top Choice',
    layout: 'left-dark',
    description: 'High-contrast deep navy left sidebar paired with a luminous white main column for strong visual presence.'
  },
  {
    id: 'right-sidebar',
    name: 'Right-Sidebar Modern',
    shortName: 'Right Sidebar',
    badge: 'Consulting',
    layout: 'right-light',
    description: 'Leads with experience on the left 68% column while organizing profile, skills, and education on the right.'
  },
  {
    id: 'nordic-timeline',
    name: 'Nordic Timeline Minimal',
    shortName: 'Nordic Timeline',
    badge: 'Modern Clean',
    layout: 'timeline',
    description: 'Scandinavian minimalism with refined circular timeline nodes, airy spacing, and crisp visual rhythm.'
  }
];

export function createDefaultCvData(): CvData {
  return {
    version: 2,
    settings: {
      template: 'modern-corporate',
      themeColor: '#1B365D',
      fontPreset: 'inter-khmer',
      fontSize: 9.3,
      lineHeight: 1.4,
      pageMargin: 13,
      showPhoto: true,
      photoShape: 'rounded',
      photoPosition: 'top',
      showLanguageBars: true,
      showPageNumbers: true
    },
    personal: {
      fullName: 'Alex Morgan',
      jobTitle: 'Senior Full-Stack Software Engineer',
      phone: '+1 (555) 234-5678',
      email: 'alex.morgan@example.com',
      location: 'Phnom Penh / Remote',
      linkedin: 'linkedin.com/in/alexmorgan',
      linkedinUrl: '',
      github: 'github.com/alexmorgan',
      githubUrl: '',
      website: '',
      photo: DEFAULT_PROFILE_PHOTO
    },
    summary:
      'Results-driven Senior Full-Stack Software Engineer with 5+ years of experience architecting and delivering scalable web applications, RESTful APIs, and responsive user interfaces. Combines clean system design with strong product sense to turn complex business requirements into reliable, high-performing digital products.',
    experience: [
      {
        id: 'exp-horizon',
        role: 'Senior Software Engineer',
        company: 'Horizon Digital Systems',
        period: 'Mar 2023 – Present',
        location: 'Remote',
        bullets: [
          'Architected and delivered full-stack web applications serving 50,000+ monthly active users with 99.9% uptime.',
          'Designed and maintained high-throughput REST APIs, reducing median server response latency by 35%.',
          'Led code reviews, automated QA workflows, and cross-browser accessibility standards across a 6-engineer team.',
          'Collaborated closely with product managers and UI/UX designers to ship iterative feature releases on schedule.'
        ]
      },
      {
        id: 'exp-cloudbridge',
        role: 'Web Application Developer',
        company: 'CloudBridge Solutions',
        period: 'Jun 2020 – Feb 2023',
        location: 'Hybrid',
        bullets: [
          'Built custom client portals and internal workflow dashboards using modern JavaScript, PHP, and relational SQL databases.',
          'Managed full software delivery lifecycles including requirements gathering, testing, deployment, and post-launch support.',
          'Improved legacy query performance and front-end bundle sizes, cutting page load times by over 40%.',
          'Conducted live product demonstrations and onboarding training sessions for enterprise client teams.'
        ]
      }
    ],
    technicalSkills: [
      {
        id: 'ts-core',
        category: 'Languages & Databases',
        items: ['JavaScript (ES6+)', 'TypeScript', 'PHP', 'SQL', 'HTML5', 'CSS3', 'PostgreSQL', 'MySQL']
      },
      {
        id: 'ts-frameworks',
        category: 'Frameworks & Libraries',
        items: ['React', 'Vue.js', 'Node.js', 'Laravel', 'Tailwind CSS']
      },
      {
        id: 'ts-tools',
        category: 'Cloud & Engineering Tools',
        items: ['Git & GitHub', 'Cloudflare Pages', 'REST APIs', 'Figma', 'CI/CD Pipelines']
      }
    ],
    professionalSkills: [
      'Full-Stack System Architecture',
      'API Design & Performance Tuning',
      'Cross-Functional Team Leadership',
      'Code Quality & Automated Testing',
      'Technical Documentation & Mentoring',
      'Client Demos & Stakeholder Communication'
    ],
    projects: [
      {
        id: 'proj-portal',
        title: 'Enterprise Analytics & Operations Portal',
        organization: 'Horizon Digital Systems',
        period: '2023 – Present',
        technologies: 'TypeScript, React, Node.js, PostgreSQL',
        link: '',
        description:
          'Built a unified operations dashboard featuring real-time reporting, role-based access control, and automated PDF/Excel exports for regional business teams.'
      },
      {
        id: 'proj-crm',
        title: 'Modular Client Management Platform',
        organization: 'CloudBridge Solutions',
        period: '2021 – 2023',
        technologies: 'PHP, Laravel, MySQL, Tailwind CSS',
        link: '',
        description:
          'Delivered a customizable CRM and invoicing suite used by 15+ SME clients, streamlining contract tracking, customer support, and monthly billing.'
      }
    ],
    education: [
      {
        id: 'edu-bsc',
        degree: 'Bachelor of Science in Computer Science',
        institution: 'National University of Technology',
        period: '2016 – 2020',
        details: 'Graduated with Honors — Focus on Software Engineering & Database Systems'
      }
    ],
    certifications: [
      {
        id: 'cert-cloud',
        title: 'Cloud Architecture & Web Security Fundamentals',
        issuer: 'Global Engineering Academy',
        period: '2022',
        details: 'Modern cloud deployment, HTTPS security best practices, and scalable API architecture.'
      }
    ],
    languages: [
      { id: 'lang-en', name: 'English', proficiency: 'Fluent / Professional', level: 95 },
      { id: 'lang-km', name: 'Khmer (ភាសាខ្មែរ)', proficiency: 'Native / Bilingual', level: 100 }
    ],
    references: {
      mode: 'on-request',
      note: 'Available upon request.',
      items: []
    },
    customSections: {},
    sectionsOrder: [
      { id: 'summary', type: 'summary', title: 'Professional Profile', visible: true, placement: 'main' },
      { id: 'experience', type: 'experience', title: 'Work Experience', visible: true, placement: 'main' },
      { id: 'technicalSkills', type: 'technicalSkills', title: 'Technical Skills', visible: true, placement: 'sidebar' },
      { id: 'professionalSkills', type: 'professionalSkills', title: 'Professional Skills', visible: true, placement: 'sidebar' },
      { id: 'projects', type: 'projects', title: 'Projects & Key Achievements', visible: true, placement: 'main' },
      { id: 'education', type: 'education', title: 'Education', visible: true, placement: 'sidebar' },
      { id: 'certifications', type: 'certifications', title: 'Certifications & Training', visible: true, placement: 'sidebar' },
      { id: 'languages', type: 'languages', title: 'Languages', visible: true, placement: 'sidebar' },
      { id: 'references', type: 'references', title: 'References', visible: true, placement: 'sidebar' }
    ]
  };
}
