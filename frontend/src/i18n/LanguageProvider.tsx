import React, { useEffect, useMemo, useState } from 'react';
import {
  TRANSLATIONS,
  applyAndSaveLanguage,
  getSavedLanguage,
  type UiLanguage,
} from './translations';
import { LanguageContext } from './LanguageContext';

interface LanguageProviderProps {
  children: React.ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [language, setLanguageState] = useState<UiLanguage>(() => getSavedLanguage());

  useEffect(() => {
    applyAndSaveLanguage(language);
  }, [language]);

  const value = useMemo(
    () => ({
      language,
      setLanguage: (next: UiLanguage) => {
        setLanguageState(next);
        applyAndSaveLanguage(next);
      },
      t: TRANSLATIONS[language],
    }),
    [language]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};
