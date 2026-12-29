/**
 * Accurate, transparent About, Contact, and Legal pages for ProTools Studio (EN & KM).
 * Strictly reflects actual implemented behavior—no fabricated addresses, companies, or guarantees.
 */

export const STATIC_PAGES = {
  about: {
    adsEligible: { en: true, km: false },
    en: {
      title: 'About ProTools Studio',
      description:
        'Learn about ProTools Studio, our browser-based approach to free document tools, Khmer and English Unicode support, and privacy-first design.',
      sections: [
        {
          heading: 'What ProTools Studio Is',
          paragraphs: [
            'ProTools Studio is a browser-based productivity and document tools platform built to make everyday tasks—starting with professional CV creation—fast, clear, and accessible without requiring paid software or mandatory account sign-up.',
            'Our first live tool, Executive CV Studio, combines 10 structured A4 templates, live pagination, English and Khmer Unicode font pairings, native print formatting, high-resolution PDF export, and editable Microsoft Word (.docx) export directly in your browser.'
          ]
        },
        {
          heading: 'How Our Tools Work',
          paragraphs: [
            'Every live tool on ProTools Studio is engineered to run directly inside your web browser. When you edit a CV, upload a profile photo, or generate a PDF or Word document, processing happens locally on your own device.',
            'Your work saves automatically inside your browser’s local storage, and you can export or import a JSON backup file whenever you want to keep a copy or switch devices.'
          ]
        },
        {
          heading: 'Built for Both English and Khmer Users',
          paragraphs: [
            'Many online document tools struggle with Khmer Unicode vowels, stacked consonants, or awkward line breaks. ProTools Studio treats Khmer and English typography as first-class priorities—pairing Inter with Noto Sans Khmer and Kantumruy Pro across both the website interface and exported documents.'
          ]
        },
        {
          heading: 'Our Roadmap',
          paragraphs: [
            'We plan to expand ProTools Studio gradually with additional browser-based utilities such as a Cover Letter Builder, an Invoice & Quotation Maker, and everyday PDF and image tools—publishing each one only after it is genuinely functional and tested.'
          ]
        }
      ]
    },
    km: {
      title: 'អំពី ProTools Studio',
      description:
        'ស្វែងយល់អំពី ProTools Studio គោលដៅនៃឧបករណ៍ឯកសារឥតគិតថ្លៃលើកម្មវិធីរុករក ការគាំទ្រអក្សរខ្មែរ-អង់គ្លេស និងការគោរពភាពឯកជន។',
      sections: [
        {
          heading: 'អ្វីទៅជា ProTools Studio',
          paragraphs: [
            'ProTools Studio គឺជាវេទិកាឧបករណ៍ឯកសារ និងផលិតភាពលើកម្មវិធីរុករក ដែលបង្កើតឡើងដើម្បីជួយសម្រួលការងារប្រចាំថ្ងៃ—ចាប់ផ្តើមពីការបង្កើតប្រវត្តិរូបសង្ខេប (CV)—ឱ្យកាន់តែងាយស្រួល ស្អាត និងប្រើប្រាស់បានដោយឥតគិតថ្លៃ។',
            'ឧបករណ៍ដំបូងដែលអាចប្រើបានឥឡូវនេះគឺ Executive CV Studio ដែលមានគំរូខ្នាត A4 ចំនួន ១០ ប្រភេទ មើលទំព័រផ្ទាល់ គាំទ្រអក្សរយូនីកូដខ្មែរ និងអង់គ្លេស ព្រមទាំងទាញយកជាឯកសារ PDF និង Microsoft Word (.docx)។'
          ]
        },
        {
          heading: 'របៀបដំណើរការឧបករណ៍របស់យើង',
          paragraphs: [
            'ឧបករណ៍ទាំងអស់ដំណើរការដោយផ្ទាល់ក្នុងកម្មវិធីរុករកលើឧបករណ៍របស់អ្នក។ ការសរសេរ CV ការដាក់រូបថត និងការបង្កើតឯកសារ PDF ឬ Word កើតឡើងលើម៉ាស៊ីនរបស់អ្នកផ្ទាល់។',
            'ទិន្នន័យត្រូវបានរក្សាទុកស្វ័យប្រវត្តិក្នុងកម្មវិធីរុករក ហើយអ្នកអាចទាញយកឯកសារ JSON បម្រុងទុកគ្រប់ពេល។'
          ]
        },
        {
          heading: 'រចនាឡើងសម្រាប់អ្នកប្រើប្រាស់ទាំងភាសាខ្មែរ និងអង់គ្លេស',
          paragraphs: [
            'ProTools Studio ផ្តល់អាទិភាពដល់ការបង្ហាញអក្សរខ្មែរយូនីកូដឱ្យច្បាស់ស្អាត ដោយប្រើពុម្ពអក្សរ Kantumruy Pro និង Noto Sans Khmer រួមជាមួយ Inter សម្រាប់ភាសាអង់គ្លេស។'
          ]
        },
        {
          heading: 'ទិសដៅអភិវឌ្ឍនាពេលអនាគត',
          paragraphs: [
            'យើងមានផែនការបន្ថែមឧបករណ៍មានប្រយោជន៍ផ្សេងទៀតជាបន្តបន្ទាប់ ដូចជាឧបករណ៍បង្កើត Cover Letter វិក្កយបត្រ និងឧបករណ៍ជំនួយ PDF/រូបភាព ដោយដាក់ឱ្យប្រើតែឧបករណ៍ដែលដំណើរការពេញលេញ និងបានសាកល្បងត្រឹមត្រូវប៉ុណ្ណោះ។'
          ]
        }
      ]
    }
  },
  contact: {
    adsEligible: { en: false, km: false },
    en: {
      title: 'Contact Us',
      description: 'How to share feedback, report formatting bugs, or suggest new tools for ProTools Studio.',
      sections: [
        {
          heading: 'Feedback, Bug Reports & Tool Suggestions',
          paragraphs: [
            'We welcome clear bug reports (for example, Khmer typography glitches, A4 page break issues, or mobile layout problems) as well as practical suggestions for new browser-based tools.',
            'Before publishing this site publicly, you can add your official support email address or GitHub Issues link right here in content/pages.mjs so visitors have a verified channel to reach you.'
          ]
        },
        {
          heading: 'What to Include When Reporting a Technical Issue',
          paragraphs: [
            'To help diagnose issues quickly, please include your device type (desktop or mobile), browser name (Chrome, Edge, Safari, Firefox), the language and template you were using, and a brief description of what happened. Never send private personal documents or sensitive identification numbers.'
          ]
        }
      ]
    },
    km: {
      title: 'ទំនាក់ទំនងមកយើង',
      description: 'របៀបផ្តល់មតិកែលម្អ រាយការណ៍បញ្ហាបច្ចេកទេស ឬស្នើឧបករណ៍ថ្មីៗសម្រាប់ ProTools Studio។',
      sections: [
        {
          heading: 'មតិកែលម្អ ការរាយការណ៍បញ្ហា និងសំណើឧបករណ៍ថ្មី',
          paragraphs: [
            'យើងស្វាគមន៍រាល់មតិកែលម្អ ការរាយការណ៍បញ្ហាបង្ហាញអក្សរខ្មែរ បញ្ហាទាញយកឯកសារ ឬសំណើបន្ថែមឧបករណ៍ថ្មីៗដែលមានប្រយោជន៍សម្រាប់ការងារប្រចាំថ្ងៃ។',
            'ម្ចាស់គេហទំព័រអាចបញ្ចូលអាសយដ្ឋានអ៊ីមែលផ្លូវការ ឬតំណ GitHub នៅក្នុងឯកសារ content/pages.mjs មុនពេលផ្សព្វផ្សាយជាសាធារណៈ។'
          ]
        },
        {
          heading: 'ព័ត៌មានគួរភ្ជាប់ពេលរាយការណ៍បញ្ហា',
          paragraphs: [
            'សូមបញ្ជាក់ប្រភេទឧបករណ៍ (កុំព្យូទ័រ ឬទូរស័ព្ទ) កម្មវិធីរុករក (Chrome, Edge, Safari, Firefox) ភាសា និងគំរូដែលកំពុងប្រើ ព្រមទាំងការពិពណ៌នាខ្លីអំពីបញ្ហា។ សូមកុំផ្ញើឯកសារផ្ទាល់ខ្លួនដែលមានព័ត៌មានសម្ងាត់ឡើយ។'
          ]
        }
      ]
    }
  },
  'privacy-policy': {
    adsEligible: { en: false, km: false },
    en: {
      title: 'Privacy Policy',
      description:
        'Accurate disclosure of how ProTools Studio handles local browser storage, personal CV content, optional analytics, and future advertising.',
      sections: [
        {
          heading: '1. Local-First Handling of Your Documents',
          paragraphs: [
            'Executive CV Studio runs directly inside your web browser. The CV details you enter (such as your name, contact information, work history, education, and uploaded profile photo) are stored locally in your browser’s localStorage on your own device so your work persists across refreshes.',
            'ProTools Studio does not upload your CV text, personal contact details, or uploaded profile photos to an external server or database. PDF and Word (.docx) files are generated locally inside your browser.'
          ]
        },
        {
          heading: '2. Browser Preferences Stored Locally',
          paragraphs: [
            'We store simple non-sensitive preferences in your browser’s localStorage: your selected display theme (Light, Dark, or System), your preferred interface language (English or Khmer), and your locally saved CV draft or manual snapshot. You can clear this data at any time using the Reset button inside CV Studio or through your browser’s site data settings.'
          ]
        },
        {
          heading: '3. Anonymous Usage Analytics (Optional)',
          paragraphs: [
            'If enabled by the site operator in shared/analytics.js, ProTools Studio may use Google Analytics 4 (GA4) to understand aggregate site traffic and anonymous feature usage (such as page visits, selected tool, template switches, and PDF/Word export clicks).',
            'We do not send personal CV text, names, emails, phone numbers, addresses, or uploaded images to analytics providers.'
          ]
        },
        {
          heading: '4. Third-Party Fonts and Future Advertising',
          paragraphs: [
            'Public pages load English and Khmer web fonts (Inter, Kantumruy Pro, Noto Sans Khmer) so typography displays consistently across devices.',
            'Advertising is currently disabled across the entire website. If Google AdSense is enabled in the future on eligible English editorial pages, Google and its partners may use cookies in accordance with Google’s Publisher Policies and applicable regional consent requirements. Ads will never be placed inside the CV editor, personal data forms, document previews, export screens, or Khmer-language pages.'
          ]
        },
        {
          heading: '5. Your Control Over Your Data',
          paragraphs: [
            'Because your documents live in your browser, you maintain direct control: you can export a local JSON backup, delete your profile photo, reset the CV to default sample text, or clear browser storage at any time.'
          ]
        }
      ]
    },
    km: {
      title: 'គោលការណ៍ភាពឯកជន',
      description:
        'ការបង្ហាញជាក់ស្តែងអំពីរបៀបដែល ProTools Studio គ្រប់គ្រងទិន្នន័យក្នុងកម្មវិធីរុករក ព័ត៌មាន CV ការវិភាគចរាចរណ៍ និងការផ្សាយពាណិជ្ជកម្មនាពេលអនាគត។',
      sections: [
        {
          heading: '១. ការរក្សាទុកឯកសារលើឧបករណ៍របស់អ្នកផ្ទាល់',
          paragraphs: [
            'Executive CV Studio ដំណើរការដោយផ្ទាល់នៅក្នុងកម្មវិធីរុករករបស់អ្នក។ ព័ត៌មាន CV ដែលអ្នកបញ្ចូល (ឈ្មោះ លេខទូរស័ព្ទ អ៊ីមែល បទពិសោធន៍ការងារ និងរូបថត) ត្រូវបានរក្សាទុកតែក្នុង localStorage លើឧបករណ៍របស់អ្នកប៉ុណ្ណោះ។',
            'ProTools Studio មិនបង្ហោះខ្លឹមសារ CV ឬរូបថតផ្ទាល់ខ្លួនរបស់អ្នកទៅម៉ាស៊ីនមេខាងក្រៅទេ។ ឯកសារ PDF និង Word (.docx) ត្រូវបានបង្កើតដោយផ្ទាល់ក្នុងកម្មវិធីរុករករបស់អ្នក។'
          ]
        },
        {
          heading: '២. ការកំណត់ចំណូលចិត្តដែលរក្សាទុកក្នុងកម្មវិធីរុករក',
          paragraphs: [
            'យើងរក្សាទុកតែការកំណត់សាមញ្ញដូចជា រូបរាងពណ៌ (ភ្លឺ/ងងឹត/តាមប្រព័ន្ធ) ភាសាគេហទំព័រ (អង់គ្លេស/ខ្មែរ) និងទិន្នន័យ CV ដែលអ្នកបានរក្សាទុកលើឧបករណ៍។ អ្នកអាចលុប ឬកំណត់ឡើងវិញបានគ្រប់ពេលតាមប៊ូតុង Reset ឬការកំណត់របស់កម្មវិធីរុករក។'
          ]
        },
        {
          heading: '៣. ការវិភាគការប្រើប្រាស់ដោយមិនបង្ហាញអត្តសញ្ញាណ',
          paragraphs: [
            'ប្រសិនបើម្ចាស់គេហទំព័របើកដំណើរការ Google Analytics 4 (GA4) គេហទំព័រអាចប្រមូលតែស្ថិតិទូទៅអំពីការចូលមើលទំព័រ និងសកម្មភាពប៊ូតុង (ដូចជាការជ្រើសរើសគំរូ ឬការចុចទាញយក PDF/Word) ដោយមិនផ្ញើខ្លឹមសារ CV ឬព័ត៌មានផ្ទាល់ខ្លួនណាមួយឡើយ។'
          ]
        },
        {
          heading: '៤. ការផ្សាយពាណិជ្ជកម្មនាពេលអនាគត',
          paragraphs: [
            'បច្ចុប្បន្នមិនមានការផ្សាយពាណិជ្ជកម្មដំណើរការលើគេហទំព័រនេះទេ។ ប្រសិនបើមានការបើក Google AdSense នាពេលអនាគត វានឹងត្រូវពិចារណាតែលើទំព័រមាតិកាភាសាអង់គ្លេសដែលស្របតាមគោលការណ៍ Google ប៉ុណ្ណោះ ហើយនឹងត្រូវបិទទាំងស្រុងលើទំព័រភាសាខ្មែរ ផ្ទាំងកែសម្រួល CV និងទំព័រទាញយកឯកសារ។'
          ]
        }
      ]
    }
  },
  'terms-of-use': {
    adsEligible: { en: false, km: false },
    en: {
      title: 'Terms of Use',
      description: 'Terms governing use of ProTools Studio online tools and educational guides.',
      sections: [
        {
          heading: '1. Permitted Use',
          paragraphs: [
            'ProTools Studio provides free browser-based document tools and educational articles for personal and professional use. You retain full ownership of all text, photos, and documents you create using our tools.'
          ]
        },
        {
          heading: '2. Accuracy and Responsibility',
          paragraphs: [
            'You are solely responsible for reviewing the accuracy, spelling, formatting, and suitability of any CV or document you export before submitting it to an employer or third party.'
          ]
        },
        {
          heading: '3. Local Storage Notice',
          paragraphs: [
            'Because documents are stored in your local browser rather than on a cloud server, clearing your browser cache or switching devices may remove unsaved local drafts. We recommend exporting a JSON backup and saving your exported PDF/DOCX copies regularly.'
          ]
        },
        {
          heading: '4. Service Availability',
          paragraphs: [
            'ProTools Studio is provided on an "as available" basis without warranties of uninterrupted availability. Features, templates, and guides may be updated or improved over time.'
          ]
        }
      ]
    },
    km: {
      title: 'លក្ខខណ្ឌប្រើប្រាស់',
      description: 'លក្ខខណ្ឌសម្រាប់ការប្រើប្រាស់ឧបករណ៍អនឡាញ និងអត្ថបទណែនាំរបស់ ProTools Studio។',
      sections: [
        {
          heading: '១. ការប្រើប្រាស់ដែលអនុញ្ញាត',
          paragraphs: [
            'ProTools Studio ផ្តល់ជូនឧបករណ៍ឯកសារលើកម្មវិធីរុករក និងអត្ថបទណែនាំដោយឥតគិតថ្លៃសម្រាប់ការប្រើប្រាស់ផ្ទាល់ខ្លួន និងការងារវិជ្ជាជីវៈ។ អ្នកជាម្ចាស់កម្មសិទ្ធិទាំងស្រុងលើខ្លឹមសារ រូបថត និងឯកសារដែលអ្នកបង្កើត។'
          ]
        },
        {
          heading: '២. ទំនួលខុសត្រូវលើភាពត្រឹមត្រូវ',
          paragraphs: [
            'អ្នកប្រើប្រាស់មានទំនួលខុសត្រូវក្នុងការត្រួតពិនិត្យភាពត្រឹមត្រូវនៃអក្ខរាវិរុទ្ធ ព័ត៌មានផ្ទាល់ខ្លួន និងទម្រង់ឯកសារ មុនពេលផ្ញើទៅក្រុមហ៊ុន ឬភាគីទីបី។'
          ]
        },
        {
          heading: '៣. ការរក្សាទុកទិន្នន័យលើឧបករណ៍',
          paragraphs: [
            'ដោយសារទិន្នន័យរក្សាទុកក្នុងកម្មវិធីរុករកផ្ទាល់ ការលុបទិន្នន័យកម្មវិធីរុករកអាចធ្វើឱ្យបាត់បង់សេចក្តីព្រាង CV។ សូមទាញយកឯកសារបម្រុង JSON ឬឯកសារ PDF/Word ទុកជាប្រចាំ។'
          ]
        }
      ]
    }
  },
  'cookie-policy': {
    adsEligible: { en: false, km: false },
    en: {
      title: 'Cookie & Local Storage Policy',
      description: 'How ProTools Studio uses browser localStorage and optional third-party cookies.',
      sections: [
        {
          heading: '1. Essential Browser Storage (localStorage)',
          paragraphs: [
            'ProTools Studio uses browser localStorage to remember your chosen theme mode (Light, Dark, or System), selected interface language (English or Khmer), and your locally saved CV data inside Executive CV Studio. This storage stays on your device and is not transmitted to our servers.'
          ]
        },
        {
          heading: '2. Analytics Cookies (Optional)',
          paragraphs: [
            'Only if Google Analytics 4 is configured by the site operator in shared/analytics.js may analytics cookies be set to measure aggregate visitor counts and anonymous feature interactions.'
          ]
        },
        {
          heading: '3. Advertising Cookies (Currently Disabled)',
          paragraphs: [
            'No advertising scripts or advertising cookies are currently active on ProTools Studio. If Google AdSense is enabled in the future on eligible English content pages, required consent notices will be integrated for regions where consent is mandated.'
          ]
        },
        {
          heading: '4. Managing Your Browser Storage',
          paragraphs: [
            'You can inspect, block, or clear cookies and localStorage at any time through your browser settings.'
          ]
        }
      ]
    },
    km: {
      title: 'គោលការណ៍ខូឃី និងការរក្សាទុកក្នុងកម្មវិធីរុករក',
      description: 'របៀបដែល ProTools Studio ប្រើប្រាស់ localStorage និងខូឃីក្នុងកម្មវិធីរុករក។',
      sections: [
        {
          heading: '១. ការរក្សាទុកចាំបាច់ក្នុងកម្មវិធីរុករក (localStorage)',
          paragraphs: [
            'ProTools Studio ប្រើ localStorage ដើម្បីចងចាំរូបរាងពណ៌ ភាសាគេហទំព័រ និងសេចក្តីព្រាង CV នៅក្នុងឧបករណ៍របស់អ្នកផ្ទាល់។ ទិន្នន័យនេះមិនត្រូវបានផ្ញើទៅម៉ាស៊ីនមេខាងក្រៅទេ។'
          ]
        },
        {
          heading: '២. ខូឃីវិភាគចរាចរណ៍',
          paragraphs: [
            'ខូឃីវិភាគអាចដំណើរការតែនៅពេលម្ចាស់គេហទំព័របញ្ចូលលេខកូដ Google Analytics 4 ក្នុង shared/analytics.js ប៉ុណ្ណោះ សម្រាប់វាស់ស្ទង់ចំនួនអ្នកចូលមើលជាទូទៅ។'
          ]
        },
        {
          heading: '៣. ខូឃីផ្សាយពាណិជ្ជកម្ម (បិទបច្ចុប្បន្ន)',
          paragraphs: [
            'បច្ចុប្បន្នមិនមានស្គ្រីប ឬខូឃីផ្សាយពាណិជ្ជកម្មណាមួយដំណើរការលើ ProTools Studio ឡើយ។'
          ]
        }
      ]
    }
  },
  disclaimer: {
    adsEligible: { en: false, km: false },
    en: {
      title: 'Disclaimer',
      description: 'General information disclaimer for ProTools Studio tools and career guides.',
      sections: [
        {
          heading: 'Informational & Utility Purpose',
          paragraphs: [
            'The tools and educational guides provided on ProTools Studio are offered for general informational and document-preparation purposes. While we aim for accurate formatting and practical career guidance, we cannot guarantee employment outcomes, interview invitations, or specific third-party software compatibility.'
          ]
        },
        {
          heading: 'Independent Platform',
          paragraphs: [
            'ProTools Studio is an independent browser-based tools project. Any references to third-party file formats or services (such as PDF, Microsoft Word, Google Fonts, or Cloudflare Pages) belong to their respective owners and do not imply endorsement.'
          ]
        }
      ]
    },
    km: {
      title: 'ការបដិសេធការទទួលខុសត្រូវ',
      description: 'ការបញ្ជាក់ទូទៅអំពីការប្រើប្រាស់ឧបករណ៍ និងអត្ថបទណែនាំរបស់ ProTools Studio។',
      sections: [
        {
          heading: 'គោលបំណងផ្តល់ព័ត៌មាន និងឧបករណ៍ជំនួយ',
          paragraphs: [
            'ឧបករណ៍ និងអត្ថបទណែនាំលើ ProTools Studio ត្រូវបានរៀបចំឡើងសម្រាប់ជំនួយដល់ការរៀបចំឯកសារ និងព័ត៌មានទូទៅ។ យើងខិតខំផ្តល់ទម្រង់ស្អាត និងដំបូន្មានមានប្រយោជន៍ ប៉ុន្តែមិនអាចធានាលទ្ធផលនៃការជ្រើសរើសការងារ ឬការសម្ភាសន៍ឡើយ។'
          ]
        },
        {
          heading: 'វេទិកាឯករាជ្យ',
          paragraphs: [
            'ProTools Studio ជាគម្រោងឧបករណ៍ឯករាជ្យ។ ឈ្មោះទម្រង់ឯកសារ ឬសេវាកម្មភាគីទីបី (ដូចជា PDF ឬ Microsoft Word) ជាកម្មសិទ្ធិរបស់ម្ចាស់ដើមរៀងៗខ្លួន។'
          ]
        }
      ]
    }
  }
};
