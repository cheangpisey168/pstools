import type { Locale } from './site';

export interface NavItem {
  key: 'home' | 'tools' | 'guides' | 'about';
  href: string;
}

export function getMainNav(locale: Locale): NavItem[] {
  return [
    { key: 'home', href: `/${locale}/` },
    { key: 'tools', href: `/${locale}/tools/` },
    { key: 'guides', href: `/${locale}/guides/` },
    { key: 'about', href: `/${locale}/about/` }
  ];
}

export function getFooterLinks(locale: Locale) {
  return {
    product: [
      { labelKey: 'footer.allTools', href: `/${locale}/tools/` },
      { labelKey: 'footer.cvBuilder', href: `/${locale}/tools/cv-builder/` }
    ],
    resources: [
      { labelKey: 'footer.guides', href: `/${locale}/guides/` },
      { labelKey: 'footer.faq', href: `/${locale}/#faq` }
    ],
    company: [
      { labelKey: 'footer.about', href: `/${locale}/about/` },
      { labelKey: 'footer.contact', href: `/${locale}/contact/` }
    ],
    legal: [
      { labelKey: 'footer.privacy', href: `/${locale}/privacy-policy/` },
      { labelKey: 'footer.terms', href: `/${locale}/terms-of-use/` },
      { labelKey: 'footer.cookies', href: `/${locale}/cookie-policy/` },
      { labelKey: 'footer.disclaimer', href: `/${locale}/disclaimer/` }
    ]
  };
}
