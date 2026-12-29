import type { PageType } from '@/config/advertising';

export interface InfoSection {
  heading: string;
  paragraphs: string[];
}

export interface StaticPageEntry {
  slug: 'about' | 'contact' | 'privacy-policy' | 'terms-of-use' | 'cookie-policy' | 'disclaimer';
  pageType: PageType;
  en: {
    title: string;
    description: string;
    sections: InfoSection[];
  };
  km: {
    title: string;
    description: string;
    sections: InfoSection[];
  };
}

export const STATIC_PAGES: Record<StaticPageEntry['slug'], StaticPageEntry> = {
  about: {
    slug: 'about',
    pageType: 'about',
    en: {
      title: 'About ProTools Studio',
      description:
        'How ProTools Studio delivers free, browser-based bilingual document tools with local-first privacy.',
      sections: [
        {
          heading: 'What ProTools Studio Is',
          paragraphs: [
            'ProTools Studio is a static, browser-based productivity tools platform designed to make everyday document tasks—starting with professional CV creation—fast, clear, and free without mandatory registration.',
            'Executive CV Studio provides 10 structured A4 layouts, English and Khmer Unicode typography pairings, real-time pagination, Print A4, PDF export, and editable Microsoft Word (.docx) export directly inside your browser.'
          ]
        },
        {
          heading: 'Browser-First Privacy Architecture',
          paragraphs: [
            'All CV editing, image resizing, multi-draft storage (IndexedDB via Dexie.js), PDF rendering, and Word generation run locally on your own device. No personal CV data is uploaded to external backend servers.'
          ]
        },
        {
          heading: 'Built for English and Khmer Users',
          paragraphs: [
            'Both the website interface and Executive CV Studio support English and Khmer Unicode with carefully tuned Inter, Kantumruy Pro, and Noto Sans Khmer typography so Khmer vowels and stacked consonants render cleanly across desktop and mobile.'
          ]
        }
      ]
    },
    km: {
      title: 'អំពី ProTools Studio',
      description:
        'ស្វែងយល់អំពី ProTools Studio គោលដៅឧបករណ៍ឯកសារឥតគិតថ្លៃលើកម្មវិធីរុករក ការគាំទ្រភាសាខ្មែរ-អង់គ្លេស និងភាពឯកជន។',
      sections: [
        {
          heading: 'អ្វីទៅជា ProTools Studio',
          paragraphs: [
            'ProTools Studio គឺជាវេទិកាឧបករណ៍ផលិតភាពលើកម្មវិធីរុករក ដែលផ្តល់ជូនឧបករណ៍រៀបចំឯកសារឥតគិតថ្លៃ ចាប់ផ្តើមពី Executive CV Studio ដែលមានគំរូខ្នាត A4 ចំនួន ១០ ពុម្ពអក្សរយូនីកូដខ្មែរ-អង់គ្លេស និងការទាញយកជា PDF និង Word (.docx)។'
          ]
        },
        {
          heading: 'ស្ថាបត្យកម្មឯកជនលើកម្មវិធីរុករក',
          paragraphs: [
            'ការកែសម្រួល CV ការរក្សាទុកសេចក្តីព្រាងច្រើនក្នុង IndexedDB ការទាញយក PDF និង Word ដំណើរការផ្ទាល់លើឧបករណ៍របស់អ្នក ដោយមិនបង្ហោះទិន្នន័យផ្ទាល់ខ្លួនទៅម៉ាស៊ីនមេខាងក្រៅឡើយ។'
          ]
        },
        {
          heading: 'គាំទ្រទាំងភាសាខ្មែរ និងអង់គ្លេស',
          paragraphs: [
            'ទាំងផ្ទាំងគេហទំព័រ និងឧបករណ៍បង្កើត CV គាំទ្រអក្សរខ្មែរយូនីកូដដោយប្រើ Kantumruy Pro និង Noto Sans Khmer ឱ្យបង្ហាញច្បាស់ស្អាតលើកុំព្យូទ័រ និងទូរស័ព្ទ។'
          ]
        }
      ]
    }
  },
  contact: {
    slug: 'contact',
    pageType: 'contact',
    en: {
      title: 'Contact Us',
      description: 'How to share feedback, report formatting bugs, or suggest new tools for ProTools Studio.',
      sections: [
        {
          heading: 'Feedback & Technical Reports',
          paragraphs: [
            'We welcome clear bug reports (such as Khmer rendering glitches, A4 pagination issues, or mobile layout problems) and practical suggestions for future browser-based tools.',
            'Owner action before public launch: update this section in src/content/pages.ts with your verified contact email address or public issue tracker URL.'
          ]
        },
        {
          heading: 'Privacy Reminder',
          paragraphs: [
            'When reporting a technical issue, include your device type, browser name, and template used—never attach private identification documents or sensitive personal records.'
          ]
        }
      ]
    },
    km: {
      title: 'ទំនាក់ទំនងមកយើង',
      description: 'របៀបផ្តល់មតិកែលម្អ រាយការណ៍បញ្ហាបច្ចេកទេស ឬស្នើឧបករណ៍ថ្មីៗសម្រាប់ ProTools Studio។',
      sections: [
        {
          heading: 'មតិកែលម្អ និងការរាយការណ៍បញ្ហា',
          paragraphs: [
            'យើងស្វាគមន៍រាល់មតិកែលម្អ ការរាយការណ៍បញ្ហាបង្ហាញអក្សរខ្មែរ ឬការទាញយកឯកសារ និងសំណើឧបករណ៍ថ្មីៗ។',
            'កំណត់ចំណាំសម្រាប់ម្ចាស់គេហទំព័រ៖ សូមបញ្ចូលអ៊ីមែលផ្លូវការ ឬតំណទំនាក់ទំនងរបស់អ្នកនៅក្នុង src/content/pages.ts មុនពេលផ្សព្វផ្សាយជាសាធារណៈ។'
          ]
        },
        {
          heading: 'ការរក្សាភាពឯកជន',
          paragraphs: [
            'សូមបញ្ជាក់ឧបករណ៍ កម្មវិធីរុករក និងគំរូដែលកំពុងប្រើ ដោយមិនចាំបាច់ផ្ញើឯកសារផ្ទាល់ខ្លួនដែលមានព័ត៌មានសម្ងាត់ឡើយ។'
          ]
        }
      ]
    }
  },
  'privacy-policy': {
    slug: 'privacy-policy',
    pageType: 'legal',
    en: {
      title: 'Privacy Policy',
      description:
        'Transparent disclosure of how ProTools Studio handles IndexedDB local drafts, localStorage preferences, analytics, and future advertising.',
      sections: [
        {
          heading: '1. Local-Only Document Processing',
          paragraphs: [
            'Executive CV Studio processes your CV text, profile photo, PDF exports, and Word (.docx) files strictly inside your web browser. Your drafts are stored locally on your device in IndexedDB (via Dexie.js) with safe automatic migration from earlier localStorage drafts.',
            'ProTools Studio does not transmit your CV content, phone numbers, email addresses, home addresses, or uploaded photos to external backend servers, analytics tools, or advertising networks.'
          ]
        },
        {
          heading: '2. Browser Storage & Data Loss Notice',
          paragraphs: [
            'Lightweight non-sensitive preferences (theme mode, interface language, and preferred template) are saved in localStorage. Because drafts remain only in your browser, clearing site data or switching devices removes local drafts—use Export JSON to keep your own portable backup.'
          ]
        },
        {
          heading: '3. Future Advertising & Consent',
          paragraphs: [
            'Advertising is currently disabled (`ADS_ENABLED = false`). If Google AdSense is enabled in the future on eligible English editorial pages, Google and its partners may use cookies subject to applicable regional consent requirements. Ads will never appear inside the CV editor, personal data forms, document previews, export flows, or Khmer-language pages.'
          ]
        }
      ]
    },
    km: {
      title: 'គោលការណ៍ភាពឯកជន',
      description:
        'ការបង្ហាញច្បាស់លាស់អំពីការរក្សាទុកឯកសារក្នុង IndexedDB ការកំណត់ localStorage និងគោលការណ៍ផ្សាយពាណិជ្ជកម្មនាពេលអនាគត។',
      sections: [
        {
          heading: '១. ការដំណើរការឯកសារតែលើឧបករណ៍របស់អ្នក',
          paragraphs: [
            'Executive CV Studio ដំណើរការខ្លឹមសារ CV រូបថត និងការបង្កើត PDF/Word តែក្នុងកម្មវិធីរុករករបស់អ្នកប៉ុណ្ណោះ។ សេចក្តីព្រាងត្រូវបានរក្សាទុកក្នុង IndexedDB លើឧបករណ៍ផ្ទាល់ ហើយមិនផ្ញើទៅម៉ាស៊ីនមេខាងក្រៅ ឬក្រុមហ៊ុនផ្សាយពាណិជ្ជកម្មឡើយ។'
          ]
        },
        {
          heading: '២. កំណត់ចំណាំអំពីការរក្សាទុកក្នុងកម្មវិធីរុករក',
          paragraphs: [
            'ការកំណត់រូបរាងពណ៌ និងភាសាត្រូវបានរក្សាទុកក្នុង localStorage។ ការសម្អាតទិន្នន័យកម្មវិធីរុករក ឬប្តូរឧបករណ៍អាចលុបសេចក្តីព្រាងក្នុងម៉ាស៊ីន សូមទាញយក JSON បម្រុងទុកជាប្រចាំ។'
          ]
        },
        {
          heading: '៣. ការផ្សាយពាណិជ្ជកម្មនាពេលអនាគត',
          paragraphs: [
            'បច្ចុប្បន្នការផ្សាយពាណិជ្ជកម្មត្រូវបានបិទទាំងស្រុង។ ប្រសិនបើបើក Google AdSense នាពេលអនាគត វានឹងពិចារណាតែលើទំព័រអត្ថបទភាសាអង់គ្លេសដែលស្របគោលការណ៍ប៉ុណ្ណោះ ហើយនឹងបិទជានិច្ចលើទំព័រភាសាខ្មែរ និងផ្ទាំងកែសម្រួល CV។'
          ]
        }
      ]
    }
  },
  'terms-of-use': {
    slug: 'terms-of-use',
    pageType: 'legal',
    en: {
      title: 'Terms of Use',
      description: 'Terms governing use of ProTools Studio online tools and educational guides.',
      sections: [
        {
          heading: '1. Ownership of Your Content',
          paragraphs: [
            'You retain 100% ownership of all text, images, and exported documents created with ProTools Studio.'
          ]
        },
        {
          heading: '2. User Verification',
          paragraphs: [
            'You are responsible for checking spelling, dates, formatting, and suitability of exported CVs before submitting them to employers.'
          ]
        },
        {
          heading: '3. Local Persistence & Availability',
          paragraphs: [
            'Because ProTools Studio runs locally without cloud accounts, back up important drafts via Export JSON. The platform is provided on an "as available" basis.'
          ]
        }
      ]
    },
    km: {
      title: 'លក្ខខណ្ឌប្រើប្រាស់',
      description: 'លក្ខខណ្ឌសម្រាប់ការប្រើប្រាស់ឧបករណ៍ និងអត្ថបទណែនាំរបស់ ProTools Studio។',
      sections: [
        {
          heading: '១. កម្មសិទ្ធិលើខ្លឹមសាររបស់អ្នក',
          paragraphs: [
            'អ្នកជាម្ចាស់កម្មសិទ្ធិ ១០០% លើខ្លឹមសារ រូបថត និងឯកសារទាំងអស់ដែលអ្នកបង្កើតតាម ProTools Studio។'
          ]
        },
        {
          heading: '២. ការត្រួតពិនិត្យមុនប្រើប្រាស់',
          paragraphs: [
            'អ្នកប្រើប្រាស់ទទួលខុសត្រូវត្រួតពិនិត្យភាពត្រឹមត្រូវនៃព័ត៌មាន និងទម្រង់ឯកសារ មុនផ្ញើទៅក្រុមហ៊ុន។'
          ]
        },
        {
          heading: '៣. ការរក្សាទុកក្នុងឧបករណ៍',
          paragraphs: [
            'សូមទាញយកឯកសារបម្រុង JSON ជាប្រចាំ ព្រោះសេចក្តីព្រាងរក្សាទុកតែលើកម្មវិធីរុករកបច្ចុប្បន្នប៉ុណ្ណោះ។'
          ]
        }
      ]
    }
  },
  'cookie-policy': {
    slug: 'cookie-policy',
    pageType: 'legal',
    en: {
      title: 'Cookie & Browser Storage Policy',
      description: 'How ProTools Studio uses IndexedDB, localStorage, and optional cookies.',
      sections: [
        {
          heading: '1. Essential Browser Storage',
          paragraphs: [
            'We use localStorage for theme mode (`protools_theme_mode`), interface language (`protools_lang`), and IndexedDB (`ProToolsStudioDB`) for your locally saved CV drafts.'
          ]
        },
        {
          heading: '2. Advertising Cookies (Disabled)',
          paragraphs: [
            'No advertising scripts or advertising cookies are active. Any future Google AdSense activation on eligible English pages will honor required regional consent frameworks.'
          ]
        }
      ]
    },
    km: {
      title: 'គោលការណ៍ខូឃី និងការរក្សាទុកក្នុងកម្មវិធីរុករក',
      description: 'របៀបដែល ProTools Studio ប្រើប្រាស់ IndexedDB, localStorage និងខូឃី។',
      sections: [
        {
          heading: '១. ការរក្សាទុកចាំបាច់ក្នុងកម្មវិធីរុករក',
          paragraphs: [
            'យើងប្រើ localStorage សម្រាប់ចងចាំរូបរាងពណ៌ និងភាសា ព្រមទាំង IndexedDB សម្រាប់រក្សាទុកសេចក្តីព្រាង CV លើឧបករណ៍របស់អ្នកផ្ទាល់។'
          ]
        },
        {
          heading: '២. ខូឃីផ្សាយពាណិជ្ជកម្ម (បិទបច្ចុប្បន្ន)',
          paragraphs: [
            'បច្ចុប្បន្នមិនមានស្គ្រីប ឬខូឃីផ្សាយពាណិជ្ជកម្មណាមួយដំណើរការលើគេហទំព័រនេះឡើយ។'
          ]
        }
      ]
    }
  },
  disclaimer: {
    slug: 'disclaimer',
    pageType: 'legal',
    en: {
      title: 'Disclaimer',
      description: 'General informational disclaimer for ProTools Studio tools and career guides.',
      sections: [
        {
          heading: 'General Information & Utility Notice',
          paragraphs: [
            'ProTools Studio tools and educational articles are provided for practical document preparation and general information. We do not guarantee job offers, interview invitations, or specific third-party software behavior.'
          ]
        }
      ]
    },
    km: {
      title: 'ការបដិសេធការទទួលខុសត្រូវ',
      description: 'ការបញ្ជាក់ទូទៅអំពីការប្រើប្រាស់ឧបករណ៍ និងអត្ថបទណែនាំរបស់ ProTools Studio។',
      sections: [
        {
          heading: 'គោលបំណងជំនួយឯកសារ និងព័ត៌មានទូទៅ',
          paragraphs: [
            'ឧបករណ៍ និងអត្ថបទណែនាំលើ ProTools Studio រៀបចំឡើងសម្រាប់ជួយរៀបចំឯកសារ និងផ្តល់ចំណេះដឹងទូទៅ ដោយមិនធានាលទ្ធផលការងារ ឬការសម្ភាសន៍ឡើយ។'
          ]
        }
      ]
    }
  }
};
