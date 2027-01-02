import { createContext, useContext } from 'react';
import { TRANSLATIONS, type TranslationDict, type UiLanguage } from './translations';

export interface LanguageContextValue {
  language: UiLanguage;
  setLanguage: (lang: UiLanguage) => void;
  t: TranslationDict;
}

export const LanguageContext = createContext<LanguageContextValue>({
  language: 'tr',
  setLanguage: () => {},
  t: TRANSLATIONS.tr,
});

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
