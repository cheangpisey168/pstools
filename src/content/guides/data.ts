import type { Locale } from '@/config/site';

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface GuideLocaleContent {
  title: string;
  description: string;
  excerpt: string;
  sections: GuideSection[];
  callout: {
    title: string;
    text: string;
  };
}

export interface GuideEntry {
  slug: string;
  category: Record<Locale, string>;
  accent: string;
  en: GuideLocaleContent;
  km: GuideLocaleContent;
}

export const GUIDES: readonly GuideEntry[] = [
  {
    slug: 'how-to-write-a-professional-cv',
    category: { en: 'CV Fundamentals', km: 'មូលដ្ឋានសរសេរ CV' },
    accent: '#2563EB',
    en: {
      title: 'How to Write a Professional CV',
      description:
        'A practical step-by-step guide to structuring a clear, recruiter-ready A4 CV for roles in Cambodia and international companies.',
      excerpt:
        'Organize your header, professional summary, work experience bullets, skills, and education cleanly on A4 pages.',
      sections: [
        {
          heading: '1. Start with a Clear, Scannable Header',
          paragraphs: [
            'Recruiters typically scan the top quarter of your CV first to confirm your name, target role, and contact details. Include only essential details: full name, job title, phone number, professional email address, city or remote status, and optional LinkedIn or GitHub links.',
            'For corporate roles in Cambodia and parts of Asia, a neat neutral-background headshot is still common, whereas many international employers prefer text-only headers. In Executive CV Studio you can toggle the photo on or off with one click.'
          ]
        },
        {
          heading: '2. Lead with a Focused Professional Summary',
          paragraphs: [
            'Write three to four concrete lines summarizing your domain, years of relevant experience, core tools, and practical strengths. Avoid vague objectives that could apply to any applicant.'
          ]
        },
        {
          heading: '3. Structure Experience Around Actions and Real Scope',
          paragraphs: [
            'List roles in reverse chronological order. Under each position, write three to five concise bullets starting with strong verbs such as Built, Designed, Maintained, Coordinated, or Delivered.'
          ],
          bullets: [
            'Keep each bullet to one or two lines for fast reading on screen and printed A4 paper.',
            'Describe what you actually built, managed, or improved—never fabricate metrics.',
            'Use consistent date formats (for example, Mar 2023 – Present) across every role.'
          ]
        },
        {
          heading: '4. Group Skills Clearly and Check A4 Pagination',
          paragraphs: [
            'Separate technical tools from professional strengths so hiring managers can verify your capabilities in seconds. Keep early-career CVs to one clean A4 page and experienced resumes to two balanced A4 pages without stranded section headings.'
          ]
        }
      ],
      callout: {
        title: 'Final Pre-Send Check',
        text: 'Inspect your exported PDF at 100% zoom, confirm zero typos in your email and phone number, and save the file with your name (for example, Alex_Morgan_CV.pdf).'
      }
    },
    km: {
      title: 'របៀបសរសេរ CV ប្រកបដោយវិជ្ជាជីវៈ',
      description:
        'មគ្គុទ្ទេសក៍ជាក់ស្តែងអំពីការរៀបចំរចនាសម្ព័ន្ធ CV ខ្នាត A4 ឱ្យច្បាស់លាស់ និងងាយស្រួលអាន សម្រាប់ការដាក់ពាក្យការងារនៅកម្ពុជា និងក្រុមហ៊ុនអន្តរជាតិ។',
      excerpt:
        'ស្វែងយល់ពីការរៀបចំក្បាលទំព័រ សង្ខេបប្រវត្តិ បទពិសោធន៍ការងារ ជំនាញ និងការសិក្សា ឱ្យមានរបៀបរៀបរយលើទំព័រ A4។',
      sections: [
        {
          heading: '១. ចាប់ផ្តើមដោយក្បាលទំព័រច្បាស់លាស់ និងងាយទាក់ទង',
          paragraphs: [
            'អ្នកជ្រើសរើសបុគ្គលិកតែងពិនិត្យផ្នែកខាងលើនៃ CV មុនគេ ដើម្បីដឹងឈ្មោះ តួនាទីគោលដៅ និងព័ត៌មានទំនាក់ទំនង។ សូមដាក់ឈ្មោះពេញ តួនាទី លេខទូរស័ព្ទ អ៊ីមែលវិជ្ជាជីវៈ ទីតាំងស្នាក់នៅ និងតំណ LinkedIn ឬ GitHub ប្រសិនបើមាន។',
            'នៅក្នុង Executive CV Studio អ្នកអាចបើក ឬបិទរូបថតប្រវត្តិរូបបានភ្លាមៗ ទៅតាមតម្រូវការរបស់ក្រុមហ៊ុនក្នុងស្រុក ឬអន្តរជាតិ។'
          ]
        },
        {
          heading: '២. សរសេរសង្ខេបប្រវត្តិឱ្យខ្លី និងចំគោលដៅ',
          paragraphs: [
            'សង្ខេបក្នុង ៣ ទៅ ៤ បន្ទាត់ អំពីជំនាញស្នូល រយៈពេលបទពិសោធន៍ និងតម្លៃដែលអ្នកអាចចូលរួមជួយក្រុមហ៊ុនបាន ជំនួសឱ្យពាក្យទូទៅដែលមិនបញ្ជាក់ជំនាញ។'
          ]
        },
        {
          heading: '៣. រៀបរាប់បទពិសោធន៍ការងារដោយផ្តោតលើសកម្មភាពពិត',
          paragraphs: [
            'ដាក់ការងារចុងក្រោយនៅខាងលើគេ ហើយសរសេរ ៣ ទៅ ៥ ចំណុចខ្លីៗក្រោមតួនាទីនីមួយៗ ដោយបញ្ជាក់ការងារជាក់ស្តែងដែលអ្នកបានអនុវត្ត។'
          ],
          bullets: [
            'រក្សាចំណុចនីមួយៗត្រឹម ១ ទៅ ២ បន្ទាត់ ដើម្បីងាយស្រួលអានលើទំព័រ A4។',
            'សរសេរតែលទ្ធផល និងបទពិសោធន៍ពិតប្រាកដ កុំបំប៉ោងតួលេខ។',
            'រក្សាទម្រង់ខែ-ឆ្នាំឱ្យដូចគ្នាទាំងអស់នៅទូទាំង CV។'
          ]
        },
        {
          heading: '៤. បែងចែកជំនាញជាក្រុម និងពិនិត្យទំព័រ A4 មុនទាញយក',
          paragraphs: [
            'បំបែកជំនាញបច្ចេកទេស និងជំនាញវិជ្ជាជីវៈដាច់ពីគ្នា ហើយពិនិត្យទម្រង់ A4 ផ្ទាល់ដើម្បីធានាថាទំព័រមានតុល្យភាពស្អាត មុនពេលទាញយក PDF ឬ Word។'
          ]
        }
      ],
      callout: {
        title: 'ការត្រួតពិនិត្យមុនផ្ញើ CV',
        text: 'បើកឯកសារ PDF ដែលបានទាញយក ពិនិត្យលេខទូរស័ព្ទ អ៊ីមែល អក្ខរាវិរុទ្ធ និងដាក់ឈ្មោះឯកសារឱ្យមានឈ្មោះអ្នកច្បាស់លាស់។'
      }
    }
  },
  {
    slug: 'how-to-write-a-cv-without-work-experience',
    category: { en: 'Early Career', km: 'ការងារដំបូង' },
    accent: '#0EA5E9',
    en: {
      title: 'How to Write a CV Without Work Experience',
      description:
        'Practical ways for students, fresh graduates, and career starters to build a strong one-page A4 CV without formal job history.',
      excerpt:
        'Turn university coursework, projects, internships, volunteering, and real skills into a credible first-job CV.',
      sections: [
        {
          heading: '1. Place Education Near the Top',
          paragraphs: [
            'When you do not yet have full-time employment history, Education is your strongest anchor. Put it directly below your summary and include your degree, university, study period, and relevant courses or academic projects.'
          ]
        },
        {
          heading: '2. Highlight Academic, Personal, and Volunteer Projects',
          paragraphs: [
            'Hiring managers look for proof that you can learn tools, collaborate, and finish tasks reliably. Document capstone projects, student club coordination, community volunteering, or part-time family business support.'
          ],
          bullets: [
            'Tech example: Built an inventory web app using TypeScript, HTML, CSS, and SQL for a university final project.',
            'Business example: Coordinated registration and attendance tracking for a 120-student campus seminar.',
            'Service example: Assisted daily customer support and stock records during semester breaks.'
          ]
        },
        {
          heading: '3. List Only Skills You Can Demonstrate',
          paragraphs: [
            'Include office software (Excel, Word, PowerPoint), Khmer and English communication, customer service, or technical tools you can genuinely use in a practical test or interview.'
          ]
        },
        {
          heading: '4. Aim for One Balanced A4 Page',
          paragraphs: [
            'Use the Sections tab in Executive CV Studio to reorder Education and Projects above Experience, or hide unused sections so your first-job CV fills one clean A4 page without awkward gaps.'
          ]
        }
      ],
      callout: {
        title: 'Recommended Layouts for Fresh Graduates',
        text: 'Try Minimalist ATS-Friendly or Harvard Classic for a focused one-page A4 structure.'
      }
    },
    km: {
      title: 'របៀបសរសេរ CV សម្រាប់អ្នកមិនទាន់មានបទពិសោធន៍ការងារ',
      description:
        'វិធីជាក់ស្តែងសម្រាប់និស្សិត និងអ្នកទើបបញ្ចប់ការសិក្សា ក្នុងការរៀបចំ CV ១ ទំព័រឱ្យមានទំនុកចិត្ត ទោះមិនទាន់មានការងារពេញម៉ោង។',
      excerpt:
        'ប្រែក្លាយគម្រោងសិក្សា ការហាត់ការ ការងារស្ម័គ្រចិត្ត និងជំនាញជាក់ស្តែង ឱ្យទៅជា CV ដ៏ល្អសម្រាប់ការងារដំបូង។',
      sections: [
        {
          heading: '១. ដាក់ផ្នែកការសិក្សានៅខាងលើគេ',
          paragraphs: [
            'ប្រសិនបើអ្នកមិនទាន់មានប្រវត្តិការងារពេញម៉ោង សូមដាក់ផ្នែកការសិក្សាបន្ទាប់ពីសង្ខេបប្រវត្តិ ដោយបញ្ជាក់ជំនាញ សាកលវិទ្យាល័យ ឆ្នាំសិក្សា និងមុខវិជ្ជាពាក់ព័ន្ធ។'
          ]
        },
        {
          heading: '២. បង្ហាញគម្រោងសិក្សា ការហាត់ការ និងការងារស្ម័គ្រចិត្ត',
          paragraphs: [
            'ក្រុមហ៊ុនតែងចង់ឃើញភស្តុតាងថាអ្នកអាចធ្វើការជាក្រុម និងបញ្ចប់កិច្ចការបាន។ សូមប្រើផ្នែក Projects ដើម្បីរៀបរាប់គម្រោងបញ្ចប់ការសិក្សា ឬសកម្មភាពសង្គមដែលអ្នកធ្លាប់ចូលរួម។'
          ],
          bullets: [
            'ផ្នែកព័ត៌មានវិទ្យា៖ បង្ហាញគេហទំព័រ ឬកម្មវិធីដែលអ្នកធ្លាប់សរសេរនៅសាលា។',
            'ផ្នែកគ្រប់គ្រង និងទីផ្សារ៖ បង្ហាញការរៀបចំកម្មវិធីសាលា ឬការគ្រប់គ្រងថវិកាសមាគមនិស្សិត។',
            'ការងារក្រៅម៉ោង៖ បញ្ជាក់ការជួយលក់ដូរ ឬបម្រើអតិថិជនដែលបង្ហាញពីទំនួលខុសត្រូវ។'
          ]
        },
        {
          heading: '៣. រាយតែជំនាញពិតប្រាកដដែលអ្នកអាចប្រើបាន',
          paragraphs: [
            'ដាក់កម្មវិធីការិយាល័យ (Word, Excel, PowerPoint) ភាសាខ្មែរ-អង់គ្លេស និងជំនាញបច្ចេកទេសដែលអ្នកពិតជាអាចបង្ហាញបានពេលសម្ភាសន៍។'
          ]
        },
        {
          heading: '៤. រក្សា CV ត្រឹម ១ ទំព័រ A4 ស្អាត',
          paragraphs: [
            'ចូលផ្ទាំង «ផ្នែកនានា» ក្នុង Executive CV Studio ដើម្បីលើកផ្នែកការសិក្សា និងគម្រោងឡើងលើ ហើយបិទផ្នែកដែលមិនទាន់ប្រើ។'
          ]
        }
      ],
      callout: {
        title: 'គំរូ CV សមស្របសម្រាប់និស្សិត',
        text: 'សាកល្បងគំរូ Minimalist ATS-Friendly ឬ Harvard Classic សម្រាប់ទម្រង់ ១ ទំព័រ A4 ច្បាស់លាស់។'
      }
    }
  },
  {
    slug: 'how-to-create-a-khmer-unicode-cv',
    category: { en: 'Khmer Unicode', km: 'អក្សរខ្មែរយូនីកូដ' },
    accent: '#15803D',
    en: {
      title: 'How to Create a Khmer Unicode CV',
      description:
        'Prevent clipped Khmer vowels, broken subscripts, and font fallback issues when writing and exporting Khmer or bilingual CVs.',
      excerpt:
        'Pick reliable Khmer Unicode font pairings, set proper line height, mix Khmer and English cleanly, and verify exports.',
      sections: [
        {
          heading: '1. Always Type in Standard Khmer Unicode (Never Legacy Limon)',
          paragraphs: [
            'Legacy non-Unicode fonts such as Limon break on phones, browsers, and modern HR portals. Always use a standard Khmer Unicode keyboard so your text stays readable, searchable, and copyable across devices.'
          ]
        },
        {
          heading: '2. Pair Balanced Khmer and English Fonts',
          paragraphs: [
            'Khmer stacked consonants (ជើងអក្សរ) and superscript/subscript vowels need slightly taller line metrics than Latin letters. Executive CV Studio ships five tested pairings—including Inter + Noto Sans Khmer, Plus Jakarta Sans + Kantumruy Pro, Merriweather + Noto Serif Khmer, and Source Sans 3 + Battambang.'
          ]
        },
        {
          heading: '3. Use Generous Line Height and Left Alignment',
          paragraphs: [
            'Avoid forced text justification and artificial letter-spacing on Khmer paragraphs—they separate attached vowels or create uneven spacing. Keep body text left-aligned with clean vertical line spacing so diacritics never collide.'
          ]
        },
        {
          heading: '4. Choose PDF for Guaranteed Khmer Rendering',
          paragraphs: [
            'Exporting to PDF guarantees every Khmer glyph looks identical on the recruiter’s screen even if their computer lacks Kantumruy Pro or Noto Sans Khmer. If an employer requests Word (.docx), open the exported file in Microsoft Word to confirm page breaks before submitting.'
          ]
        }
      ],
      callout: {
        title: 'Independent Interface Language',
        text: 'Switching ProTools Studio between English and ខ្មែរ only changes menus and buttons—your CV text stays untouched.'
      }
    },
    km: {
      title: 'របៀបបង្កើត CV ជាអក្សរខ្មែរយូនីកូដឱ្យស្អាត',
      description:
        'របៀបជៀសវាងការដាច់ស្រៈ ត្រួតជើងអក្សរ និងបញ្ហាពុម្ពអក្សរ ពេលសរសេរ និងទាញយក CV ភាសាខ្មែរ ឬពីរភាសា។',
      excerpt:
        'ជ្រើសរើសពុម្ពអក្សរយូនីកូដខ្មែរត្រឹមត្រូវ កំណត់កម្ពស់បន្ទាត់សមរម្យ លាយអក្សរខ្មែរ-អង់គ្លេសឱ្យស្អាត និងពិនិត្យពេលទាញយក។',
      sections: [
        {
          heading: '១. ប្រើអក្សរខ្មែរយូនីកូដស្តង់ដារជានិច្ច (កុំប្រើ Limon)',
          paragraphs: [
            'ពុម្ពអក្សរចាស់ដូចជា Limon មិនដំណើរការត្រឹមត្រូវលើទូរស័ព្ទ និងគេហទំព័រដាក់ពាក្យការងារទំនើបទេ។ ការប្រើខ្មែរយូនីកូដធានាថាឯកសាររបស់អ្នកអានបានត្រឹមត្រូវគ្រប់ឧបករណ៍។'
          ]
        },
        {
          heading: '២. ជ្រើសរើសគូពុម្ពអក្សរខ្មែរ និងអង់គ្លេសដែលស៊ីគ្នា',
          paragraphs: [
            'Executive CV Studio មានគូពុម្ពអក្សរ ៥ ប្រភេទដូចជា Inter + Noto Sans Khmer, Plus Jakarta Sans + Kantumruy Pro និង Source Sans 3 + Battambang ដែលជួយឱ្យអក្សរខ្មែរ និងអង់គ្លេសមានទំហំសមល្មមស្អាត។'
          ]
        },
        {
          heading: '៣. ប្រើកម្ពស់បន្ទាត់សមរម្យ និងតម្រឹមខាងឆ្វេង',
          paragraphs: [
            'ជៀសវាងការតម្រឹមស្មើសងខាង (Justify) ឬបន្ថែមគម្លាតតួអក្សរលើអក្សរខ្មែរ ព្រោះវាអាចធ្វើឱ្យដាច់ស្រៈ ឬមានចន្លោះធំៗខុសធម្មតា។'
          ]
        },
        {
          heading: '៤. ប្រើ PDF ដើម្បីធានាទ្រង់ទ្រាយអក្សរខ្មែរ ១០០%',
          paragraphs: [
            'ឯកសារ PDF រក្សារូបរាងពុម្ពអក្សរខ្មែរដូចដើមគ្រប់កុំព្យូទ័រ។ ប្រសិនបើក្រុមហ៊ុនត្រូវការ Word (.docx) សូមបើកពិនិត្យក្នុង Microsoft Word ម្តងទៀតមុនផ្ញើ។'
          ]
        }
      ],
      callout: {
        title: 'ប្តូរភាសាកម្មវិធីដោយមិនប៉ះពាល់ខ្លឹមសារ CV',
        text: 'ការប្តូរភាសារវាង English និង ខ្មែរ ប្តូរតែផ្ទាំងម៉ឺនុយប៉ុណ្ណោះ ខ្លឹមសារ CV ដែលអ្នកបានវាយនៅរក្សាដដែល។'
      }
    }
  },
  {
    slug: 'common-cv-mistakes-to-avoid',
    category: { en: 'Job Applications', km: 'ការដាក់ពាក្យការងារ' },
    accent: '#DC2626',
    en: {
      title: 'Common CV Mistakes to Avoid',
      description:
        'Spot and fix frequent formatting, content, and export mistakes that weaken qualified job applications.',
      excerpt:
        'Eliminate walls of text, broken page breaks, overly decorative charts, generic summaries, and contact typos.',
      sections: [
        {
          heading: '1. Sending the Same Unedited CV Everywhere',
          paragraphs: [
            'Keep one master CV draft in Executive CV Studio, duplicate it for a specific job opening, and tune your job title line, summary, and top skills to match the actual requirements of that role.'
          ]
        },
        {
          heading: '2. Over-Designed Layouts That Hurt Scanability',
          paragraphs: [
            'Heavy graphics, neon colors, and arbitrary skill-bar percentages distract recruiters and can confuse Applicant Tracking Systems. Clean typography and calm corporate colors read faster and look more senior.'
          ]
        },
        {
          heading: '3. Dense Multi-Line Paragraphs',
          paragraphs: [
            'Long blocks of prose are skipped during initial screening. Break responsibilities into concise bullet points with clear vertical spacing.'
          ]
        },
        {
          heading: '4. Unchecked Page Breaks and Contact Typos',
          paragraphs: [
            'Always preview all A4 pages before exporting so two orphan lines do not spill onto an extra page, and verify every digit of your phone number and email spelling.'
          ]
        }
      ],
      callout: {
        title: 'Manage Multiple Tailored Drafts Locally',
        text: 'In ProTools Studio V2, you can save multiple local CV drafts inside IndexedDB and export JSON backups anytime.'
      }
    },
    km: {
      title: 'កំហុសទូទៅក្នុងការសរសេរ CV ដែលគួរជៀសវាង',
      description:
        'ស្វែងយល់ពីកំហុសញឹកញាប់ខាងទម្រង់ ខ្លឹមសារ និងការទាញយកឯកសារ CV ព្រមទាំងវិធីកែលម្អឱ្យកាន់តែល្អ។',
      excerpt:
        'ជៀសវាងកថាខណ្ឌវែងពេក ការបែងចែកទំព័រដាច់កណ្តាល ការតុបតែងច្រើនហួសហេតុ និងកំហុសអក្ខរាវិរុទ្ធលេខទូរស័ព្ទ។',
      sections: [
        {
          heading: '១. ផ្ញើ CV តែមួយដូចគ្នាទៅគ្រប់តួនាទី',
          paragraphs: [
            'រក្សាទុក CV មេមួយក្នុង Executive CV Studio រួចចម្លងបង្កើតសេចក្តីព្រាងថ្មី ដើម្បីកែចំណងជើងតួនាទី និងជំនាញឱ្យត្រូវនឹងការងារនីមួយៗ។'
          ]
        },
        {
          heading: '២. តុបតែងពណ៌ឆើត និងក្រាហ្វិកច្រើនពេក',
          paragraphs: [
            'ការរចនាសាមញ្ញ ច្បាស់លាស់ និងប្រើពណ៌វិជ្ជាជីវៈ ងាយស្រួលអានទាំងសម្រាប់អ្នកជ្រើសរើស និងប្រព័ន្ធ ATS។'
          ]
        },
        {
          heading: '៣. សរសេរកថាខណ្ឌវែងណែនពេក',
          paragraphs: [
            'បំបែកបទពិសោធន៍ការងារជាចំណុចខ្លីៗ (Bullet points) ដើម្បីឱ្យអ្នកអានមើលឃើញស្នាដៃសំខាន់ៗភ្លាមៗ។'
          ]
        },
        {
          heading: '៤. មិនពិនិត្យការបែងចែកទំព័រ និងកំហុសលេខទូរស័ព្ទ',
          paragraphs: [
            'ពិនិត្យទម្រង់ទំព័រ A4 ទាំងអស់មុនទាញយក កុំឱ្យមាន ២-៣ បន្ទាត់លោតទៅទំព័រថ្មីតែឯង ហើយផ្ទៀងផ្ទាត់អ៊ីមែល និងលេខទូរស័ព្ទឱ្យច្បាស់។'
          ]
        }
      ],
      callout: {
        title: 'រក្សាទុកសេចក្តីព្រាងច្រើនក្នុងឧបករណ៍',
        text: 'ProTools Studio V2 អាចរក្សាទុកសេចក្តីព្រាង CV ច្រើនតាម IndexedDB និងទាញយក JSON បម្រុងទុកបានគ្រប់ពេល។'
      }
    }
  },
  {
    slug: 'pdf-vs-word-cv-formats',
    category: { en: 'Export & Formats', km: 'ការទាញយកឯកសារ' },
    accent: '#4F46E5',
    en: {
      title: 'PDF vs Word (.docx) CV Formats',
      description:
        'Know when to send a PDF versus an editable Microsoft Word (.docx) file, and how to export crisp A4 documents cleanly.',
      excerpt:
        'Compare PDF and Word for ATS portals, Khmer Unicode stability, direct emails, and print interviews.',
      sections: [
        {
          heading: '1. When PDF Is the Best Option',
          paragraphs: [
            'PDF locks margins, columns, colors, and Khmer or English fonts so your CV looks identical on Windows, macOS, and mobile devices.'
          ],
          bullets: [
            'Best for direct email applications and company career portals.',
            'Best for bilingual Khmer + English CVs where custom web fonts must stay intact.',
            'Best for two-column or executive letterhead templates.'
          ]
        },
        {
          heading: '2. When Microsoft Word (.docx) Is Needed',
          paragraphs: [
            'Some recruitment agencies and HR portals explicitly request a .docx copy so recruiters can add notes or ingest text into older internal tools. Executive CV Studio exports a native editable .docx file directly inside your browser.'
          ]
        },
        {
          heading: '3. Print A4 (Vector ATS PDF) vs One-Click Export PDF',
          paragraphs: [
            'Use Print A4 → Save as PDF when applying to strict automated ATS portals that extract selectable text directly from PDFs. Use Export PDF for a quick one-click multi-page A4 download that preserves exact visual layout.'
          ]
        }
      ],
      callout: {
        title: 'ATS Submission Tip',
        text: 'For strict ATS career portals, pick Minimalist ATS-Friendly or Harvard Classic and submit either Print A4 → Save as PDF or Export Word (.docx).'
      }
    },
    km: {
      title: 'ប្រៀបធៀបឯកសារ CV ជា PDF និង Word (.docx)',
      description:
        'ដឹងច្បាស់ថាពេលណាគួរប្រើ PDF ពេលណាគួរប្រើ Microsoft Word (.docx) និងរបៀបទាញយកខ្នាត A4 ឱ្យច្បាស់ស្អាត។',
      excerpt:
        'ប្រៀបធៀប PDF និង Word សម្រាប់ប្រព័ន្ធ ATS អក្សរខ្មែរយូនីកូដ ការផ្ញើអ៊ីមែល និងការបោះពុម្ព។',
      sections: [
        {
          heading: '១. ពេលណាគួរប្រើឯកសារ PDF',
          paragraphs: [
            'ឯកសារ PDF រក្សាគម្លាត ពណ៌ និងពុម្ពអក្សរខ្មែរ-អង់គ្លេសឱ្យដូចដើម ១០០% លើគ្រប់កុំព្យូទ័រ និងទូរស័ព្ទ។'
          ],
          bullets: [
            'ល្អបំផុតសម្រាប់ផ្ញើតាមអ៊ីមែល និងគេហទំព័រដាក់ពាក្យការងារ។',
            'ល្អបំផុតសម្រាប់ CV ភាសាខ្មែរ ឬពីរភាសា។',
            'ល្អបំផុតសម្រាប់គំរូ ២ ជួរឈរ។'
          ]
        },
        {
          heading: '២. ពេលណាគួរប្រើ Word (.docx)',
          paragraphs: [
            'ភ្នាក់ងារជ្រើសរើសបុគ្គលិក ឬអង្គការមួយចំនួនតម្រូវឱ្យផ្ញើឯកសារ .docx ដើម្បីកែសម្រួលបន្ថែម។ Executive CV Studio អាចទាញយក .docx ផ្ទាល់ពីកម្មវិធីរុករកបានភ្លាមៗ។'
          ]
        },
        {
          heading: '៣. ភាពខុសគ្នារវាង «បោះពុម្ព A4» និង «ទាញយក PDF»',
          paragraphs: [
            'ប្រើ «បោះពុម្ព A4 → Save as PDF» ដើម្បីបានអក្សរ Vector ដែលប្រព័ន្ធ ATS ស្គាល់ច្បាស់ ឬប្រើ «ទាញយក PDF» ដើម្បីទាញយក PDF ខ្នាត A4 ដោយចុចតែម្តង។'
          ]
        }
      ],
      callout: {
        title: 'គន្លឹះសម្រាប់ប្រព័ន្ធ ATS',
        text: 'សម្រាប់គេហទំព័រដែលស្កេន CV ស្វ័យប្រវត្តិ សូមជ្រើស Minimalist ATS-Friendly ឬ Harvard Classic រួចប្រើ Print A4 → Save as PDF ឬ Export Word (.docx)។'
      }
    }
  },
  {
    slug: 'how-to-describe-work-experience',
    category: { en: 'Experience', km: 'បទពិសោធន៍ការងារ' },
    accent: '#0D9488',
    en: {
      title: 'How to Describe Work Experience Effectively',
      description:
        'Turn everyday job duties into crisp, credible CV bullet points using the Action + Context + Outcome structure.',
      excerpt:
        'Write stronger experience bullets that communicate ownership, tools used, and practical results without exaggeration.',
      sections: [
        {
          heading: '1. Use the Action + Context + Outcome Formula',
          paragraphs: [
            'Weak bullet: "Responsible for company website updates."',
            'Stronger bullet: "Maintained corporate web portals in PHP and JavaScript, resolving cross-browser layout bugs and supporting weekly feature releases."'
          ]
        },
        {
          heading: '2. Allocate Space by Relevance',
          paragraphs: [
            'Give your current or most relevant role four to six specific bullets, and trim older or unrelated roles to two or three concise highlights so recruiters focus on where you are headed.'
          ]
        },
        {
          heading: '3. Mention Real Tools and Collaboration Naturally',
          paragraphs: [
            'Integrate the software, frameworks, or processes you used directly inside your bullets (for example, MySQL queries, client demos, user training, or QA testing) so your skills section is backed by concrete proof.'
          ]
        }
      ],
      callout: {
        title: 'Avoid Vague Verbs',
        text: 'Replace passive openers like "Helped with" or "Was responsible for" with direct verbs such as Built, Designed, Managed, Tested, Trained, or Coordinated.'
      }
    },
    km: {
      title: 'របៀបសរសេរបទពិសោធន៍ការងារឱ្យមានប្រសិទ្ធភាព',
      description:
        'ប្រែក្លាយភារកិច្ចការងារប្រចាំថ្ងៃទៅជាចំណុចលេចធ្លោក្នុង CV ដោយប្រើរូបមន្ត សកម្មភាព + បរិបទ + លទ្ធផល។',
      excerpt:
        'សរសេរចំណុចបទពិសោធន៍ការងារដែលបង្ហាញពីទំនួលខុសត្រូវ ឧបករណ៍ដែលបានប្រើ និងលទ្ធផលពិតប្រាកដ។',
      sections: [
        {
          heading: '១. ប្រើរូបមន្ត «សកម្មភាព + បរិបទ + លទ្ធផល»',
          paragraphs: [
            'ជំនួសឱ្យការសរសេរខ្លីពេកថា «ទទួលខុសត្រូវគេហទំព័រ» សូមសរសេរថា «ថែទាំ និងអភិវឌ្ឍគេហទំព័រក្រុមហ៊ុនដោយប្រើ PHP និង JavaScript ដោះស្រាយបញ្ហាការបង្ហាញលើកម្មវិធីរុករកផ្សេងៗ និងគាំទ្រការដាក់ឱ្យប្រើប្រាស់ប្រចាំសប្តាហ៍។»'
          ]
        },
        {
          heading: '២. បែងចែកព័ត៌មានតាមកម្រិតភាពពាក់ព័ន្ធ',
          paragraphs: [
            'ផ្តល់ ៤ ទៅ ៦ ចំណុចសម្រាប់តួនាទីចុងក្រោយ ឬពាក់ព័ន្ធបំផុត ហើយសង្ខេបការងារចាស់ៗត្រឹម ២ ទៅ ៣ ចំណុច។'
          ]
        },
        {
          heading: '៣. បញ្ចូលឧបករណ៍ និងការសហការពិតប្រាកដក្នុងចំណុចនីមួយៗ',
          paragraphs: [
            'បញ្ជាក់បច្ចេកវិទ្យា កម្មវិធី ឬការបណ្តុះបណ្តាលអតិថិជនដែលអ្នកបានធ្វើ ដើម្បីឱ្យជំនាញរបស់អ្នកមានភស្តុតាងច្បាស់លាស់។'
          ]
        }
      ],
      callout: {
        title: 'ប្រើកិរិយាស័ព្ទសកម្មច្បាស់លាស់',
        text: 'ចាប់ផ្តើមចំណុចនីមួយៗដោយពាក្យបង្ហាញសកម្មភាពពិត ដូចជា អភិវឌ្ឍ រចនា គ្រប់គ្រង សាកល្បង បណ្តុះបណ្តាល ឬសម្របសម្រួល។'
      }
    }
  },
  {
    slug: 'how-to-write-a-professional-summary',
    category: { en: 'Profile Writing', km: 'សង្ខេបប្រវត្តិ' },
    accent: '#7C3AED',
    en: {
      title: 'How to Write a Professional Summary That Stands Out',
      description:
        'Craft a concise 3-to-4-line CV summary tailored to experienced professionals, career switchers, or fresh graduates.',
      excerpt:
        'Learn the exact 3-part formula for a clear professional profile with real before-and-after examples.',
      sections: [
        {
          heading: '1. The 3-Part Summary Formula',
          paragraphs: [
            'A strong CV summary fits cleanly into three to four lines at the top of page one using three ingredients:'
          ],
          bullets: [
            'Identity & scope: Your role title and years of relevant experience (or degree/focus if a graduate).',
            'Core capabilities: Two or three key technical or domain strengths directly tied to the target job.',
            'Working style / value: How you help teams deliver reliable outcomes.'
          ]
        },
        {
          heading: '2. Real Example (Experienced Professional)',
          paragraphs: [
            '"Senior Full-Stack Engineer with 5+ years of experience building scalable web applications, REST APIs, and responsive dashboards using TypeScript, PHP, and SQL. Combines clean system architecture with close product collaboration to ship dependable software."'
          ]
        },
        {
          heading: '3. Real Example (Fresh Graduate)',
          paragraphs: [
            '"Computer Science graduate with hands-on project experience building web interfaces and relational database systems using JavaScript, HTML, CSS, and MySQL. Eager to contribute clean code, careful QA testing, and fast learning to a collaborative engineering team."'
          ]
        }
      ],
      callout: {
        title: 'Keep It Honest and Specific',
        text: 'Skip empty buzzwords like "hardworking guru" or "passionate ninja". Concrete roles, real tools, and plain language earn far more trust.'
      }
    },
    km: {
      title: 'របៀបសរសេរសង្ខេបប្រវត្តិវិជ្ជាជីវៈ (Professional Summary) ឱ្យទាក់ទាញ',
      description:
        'រៀបចំសង្ខេបប្រវត្តិប្រវែង ៣ ទៅ ៤ បន្ទាត់ឱ្យច្បាស់លាស់ សម្រាប់អ្នកមានបទពិសោធន៍ អ្នកប្តូរអាជីព ឬនិស្សិតទើបបញ្ចប់ការសិក្សា។',
      excerpt:
        'ស្វែងយល់ពីរូបមន្ត ៣ ផ្នែកសម្រាប់សរសេរ Professional Summary ព្រមទាំងឧទាហរណ៍ជាក់ស្តែង។',
      sections: [
        {
          heading: '១. រូបមន្ត ៣ ផ្នែកសម្រាប់សង្ខេបប្រវត្តិដ៏ល្អ',
          paragraphs: [
            'សង្ខេបប្រវត្តិដ៏មានប្រសិទ្ធភាពគួរមានប្រវែង ៣ ទៅ ៤ បន្ទាត់ ដោយរួមបញ្ចូល៖'
          ],
          bullets: [
            'តួនាទី និងរយៈពេលបទពិសោធន៍ (ឬជំនាញសិក្សាសម្រាប់និស្សិតថ្មី)។',
            'ជំនាញស្នូល ២ ឬ ៣ ដែលត្រូវនឹងការងារគោលដៅ។',
            'របៀបធ្វើការ និងតម្លៃដែលអ្នកអាចផ្តល់ជូនក្រុមការងារ។'
          ]
        },
        {
          heading: '២. ឧទាហរណ៍សម្រាប់អ្នកមានបទពិសោធន៍',
          paragraphs: [
            '«វិស្វករសូហ្វវែរ Full-Stack ដែលមានបទពិសោធន៍ជាង ៥ ឆ្នាំ ក្នុងការអភិវឌ្ឍកម្មវិធីគេហទំព័រ REST API និងផ្ទាំងគ្រប់គ្រងទិន្នន័យដោយប្រើ TypeScript, PHP និង SQL។ ផ្តោតលើរចនាសម្ព័ន្ធប្រព័ន្ធស្ថិរភាព និងការសហការច្បាស់លាស់ជាមួយក្រុមផលិតផល។»'
          ]
        },
        {
          heading: '៣. ឧទាហរណ៍សម្រាប់និស្សិតទើបបញ្ចប់ការសិក្សា',
          paragraphs: [
            '«និស្សិតបញ្ចប់ការសិក្សាផ្នែកព័ត៌មានវិទ្យា ដែលមានបទពិសោធន៍គម្រោងសិក្សាក្នុងការបង្កើតគេហទំព័រ និងមូលដ្ឋានទិន្នន័យដោយប្រើ JavaScript, HTML, CSS និង MySQL។ ត្រៀមខ្លួនចូលរួមរៀនសូត្រលឿន និងសហការជាមួយក្រុមអភិវឌ្ឍកម្មវិធី។»'
          ]
        }
      ],
      callout: {
        title: 'សរសេរឱ្យជាក់លាក់ និងស្មោះត្រង់',
        text: 'ប្រើភាសាសាមញ្ញ ច្បាស់លាស់ និងបញ្ជាក់ជំនាញពិតប្រាកដ ជំនួសឱ្យពាក្យសរសើរខ្លួនឯងទូទៅពេក។'
      }
    }
  },
  {
    slug: 'how-to-choose-the-right-cv-template',
    category: { en: 'Templates & Design', km: 'គំរូ និងការរចនា' },
    accent: '#2563EB',
    en: {
      title: 'How to Choose the Right CV Template for Your Industry',
      description:
        'Match your career stage and target industry to the best layout among the 10 A4 templates in Executive CV Studio.',
      excerpt:
        'Compare single-column ATS templates, corporate banners, technical layouts, and two-column executive designs.',
      sections: [
        {
          heading: '1. Single-Column ATS Templates (Best for Automated Portals & Finance/Law)',
          paragraphs: [
            'If you are applying through large corporate career portals, banks, NGOs, or international recruitment systems, choose Minimalist ATS-Friendly or Harvard Classic. Strictly single-column layouts keep reading order unambiguous for both software parsers and human reviewers.'
          ]
        },
        {
          heading: '2. Corporate & Executive Templates (Best for Management & Client-Facing Roles)',
          paragraphs: [
            'Modern Corporate, Executive Professional, and Executive Navy Sidebar present a strong visual hierarchy with calm navy or slate accents—ideal for direct email submissions and leadership interviews.'
          ]
        },
        {
          heading: '3. Tech & Consulting Layouts (Best for Engineering, Product & Design)',
          paragraphs: [
            'Software Engineer / IT highlights categorized technical skill pills cleanly near the top, while Swiss Clean Grid, Right-Sidebar Modern, and Nordic Timeline Minimal showcase structured progression with generous whitespace.'
          ]
        },
        {
          heading: '4. Test Multiple Templates Without Retyping',
          paragraphs: [
            'Inside Executive CV Studio, your CV data is separated from template styling. You can switch between all 10 templates in one click and watch A4 pagination update instantly before exporting.'
          ]
        }
      ],
      callout: {
        title: 'Golden Rule of CV Design',
        text: 'Choose the template that makes your most relevant experience easiest to scan in 10 seconds—not the one with the most colors.'
      }
    },
    km: {
      title: 'របៀបជ្រើសរើសគំរូ CV ឱ្យស័ក្តិសមនឹងវិស័យការងាររបស់អ្នក',
      description:
        'ជ្រើសរើសគំរូ CV ដែលសមស្របបំផុតក្នុងចំណោមគំរូ A4 ទាំង ១០ នៃ Executive CV Studio ទៅតាមវិស័យ និងបទពិសោធន៍របស់អ្នក។',
      excerpt:
        'ប្រៀបធៀបគំរូ ATS ១ ជួរឈរ គំរូក្រុមហ៊ុន គំរូបច្ចេកវិទ្យា និងគំរូ ២ ជួរឈរសម្រាប់ថ្នាក់ដឹកនាំ។',
      sections: [
        {
          heading: '១. គំរូ ATS ១ ជួរឈរ (ល្អសម្រាប់ធនាគារ អង្គការ និងប្រព័ន្ធដាក់ពាក្យអនឡាញ)',
          paragraphs: [
            'ជ្រើសរើស Minimalist ATS-Friendly ឬ Harvard Classic នៅពេលដាក់ពាក្យតាមគេហទំព័រក្រុមហ៊ុនធំៗ ព្រោះរចនាសម្ព័ន្ធ ១ ជួរឈរជួយឱ្យប្រព័ន្ធស្កេន CV អានព័ត៌មានបានត្រឹមត្រូវ ១០០%។'
          ]
        },
        {
          heading: '២. គំរូក្រុមហ៊ុន និងថ្នាក់ដឹកនាំ',
          paragraphs: [
            'Modern Corporate, Executive Professional និង Executive Navy Sidebar បង្ហាញភាពថ្លៃថ្នូរ និងឋានានុក្រមច្បាស់លាស់ ស័ក្តិសមសម្រាប់តួនាទីគ្រប់គ្រង និងការផ្ញើផ្ទាល់តាមអ៊ីមែល។'
          ]
        },
        {
          heading: '៣. គំរូបច្ចេកវិទ្យា និងការប្រឹក្សា',
          paragraphs: [
            'Software Engineer / IT ជួយបង្ហាញបណ្តុំជំនាញបច្ចេកវិទ្យាបានច្បាស់ ខណៈ Swiss Clean Grid, Right-Sidebar Modern និង Nordic Timeline Minimal មានភាពទំនើប និងចន្លោះអានធំទូលាយ។'
          ]
        },
        {
          heading: '៤. សាកល្បងប្តូរគំរូទាំង ១០ ដោយមិនបាច់វាយឡើងវិញ',
          paragraphs: [
            'ក្នុង Executive CV Studio អ្នកអាចចុចប្តូរគំរូទាំង ១០ បានភ្លាមៗ ដោយទិន្នន័យរបស់អ្នកនៅរក្សាដដែលទាំងអស់។'
          ]
        }
      ],
      callout: {
        title: 'គោលការណ៍សំខាន់នៃការជ្រើសគំរូ CV',
        text: 'ជ្រើសរើសគំរូណាដែលធ្វើឱ្យអ្នកជ្រើសរើសមើលឃើញបទពិសោធន៍សំខាន់បំផុតរបស់អ្នកក្នុងរយៈពេល ១០ វិនាទី។'
      }
    }
  }
];

export function getGuideBySlug(slug: string): GuideEntry | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
