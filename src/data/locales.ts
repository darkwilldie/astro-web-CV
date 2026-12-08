import translations from './translations.json';

export const locales = {
  en: { label: 'English', shortLabel: 'EN', home: '/', contact: '/contact', contactTitle: 'Contact Me', emailLabel: 'Email' },
  zh: { label: '简体中文', shortLabel: '中文', home: '/zh', contact: '/zh/contact', contactTitle: '联系我', emailLabel: '邮箱' },
  ja: { label: '日本語', shortLabel: '日本語', home: '/ja', contact: '/ja/contact', contactTitle: '連絡先', emailLabel: 'メール' },
} as const;

export type Locale = keyof typeof locales;
export type Translations = (typeof translations)[Locale];

export const localizedPaths = ['zh', 'ja'] as const;
export { translations };
