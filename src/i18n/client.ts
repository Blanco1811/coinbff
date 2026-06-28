'use client';

import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './locales/en/translation.json';
import he from './locales/he/translation.json';
import es from './locales/es/translation.json';
import fr from './locales/fr/translation.json';
import de from './locales/de/translation.json';
import ru from './locales/ru/translation.json';

export const SUPPORTED_LANGUAGES = ['en', 'he', 'es', 'fr', 'de', 'ru'];

// Initialize i18next with English to match server-rendered HTML.
// The actual browser language detection happens in LanguageProvider
// after hydration to avoid hydration mismatch errors.
i18next
  .use(initReactI18next)
  .init({
    lng: 'en',
    fallbackLng: 'en',
    ns: ['translation'],
    defaultNS: 'translation',
    supportedLngs: SUPPORTED_LANGUAGES,
    interpolation: {
      escapeValue: false
    },
    resources: {
      en: { translation: en },
      he: { translation: he },
      es: { translation: es },
      fr: { translation: fr },
      de: { translation: de },
      ru: { translation: ru },
    },
  });

export default i18next;
