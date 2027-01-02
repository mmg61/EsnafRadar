import React, { useEffect, useMemo, useState } from 'react';
import {
  TRANSLATIONS,
  applyAndSaveLanguage,
  getSavedLanguage,
  type UiLanguage,
} from './translations';
import { requestPersistentDeviceStorage } from '../devicePreferences';
import { LanguageContext } from './LanguageContext';

interface LanguageProviderProps {
  children: React.ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [language, setLanguageState] = useState<UiLanguage>(() => getSavedLanguage());

  useEffect(() => {
    applyAndSaveLanguage(language);
  }, [language]);

  useEffect(() => {
    requestPersistentDeviceStorage();

    const syncLanguageFromDevice = () => {
      const latest = getSavedLanguage();
      if (typeof document !== 'undefined') {
        document.documentElement.lang = latest;
      }
      setLanguageState(prev => (prev === latest ? prev : latest));
    };

    window.addEventListener('storage', syncLanguageFromDevice);
    window.addEventListener('pageshow', syncLanguageFromDevice);
    window.addEventListener('focus', syncLanguageFromDevice);
    return () => {
      window.removeEventListener('storage', syncLanguageFromDevice);
      window.removeEventListener('pageshow', syncLanguageFromDevice);
      window.removeEventListener('focus', syncLanguageFromDevice);
    };
  }, []);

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
