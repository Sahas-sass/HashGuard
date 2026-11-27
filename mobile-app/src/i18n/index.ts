// i18next setup: English, Sinhala, Tamil. The language is chosen once per
// app session (see language.ts); switching reloads the app.
//
// Sinhala and Tamil texts are first drafts and must be reviewed by native
// speakers before real use, especially safety and support wording.
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { appLanguage } from './language';
import en from './locales/en.json';
import si from './locales/si.json';
import ta from './locales/ta.json';

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, si: { translation: si }, ta: { translation: ta } },
  lng: appLanguage,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  returnNull: false,
});

export default i18n;
