import React, { createContext, useContext, useEffect, useState } from 'react';
import { Language } from '../types';
import { en } from '../locales/en';
import { ar } from '../locales/ar';

interface LanguageContextValue {
  lang: Language;
  dir: 'ltr' | 'rtl';
  t: typeof en;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
}

const LANG_KEY = 'ab_portfolio_lang';
const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{
  defaultLanguage?: Language;
  children: React.ReactNode;
}> = ({ defaultLanguage = 'en', children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    const stored = localStorage.getItem(LANG_KEY);
    if (stored === 'ar' || stored === 'en') return stored;
    return defaultLanguage;
  });

  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const setLang = (next: Language) => {
    setLangState(next);
    localStorage.setItem(LANG_KEY, next);
  };

  const toggleLang = () => setLang(lang === 'en' ? 'ar' : 'en');

  return (
    <LanguageContext.Provider
      value={{
        lang,
        dir,
        t: lang === 'ar' ? (ar as unknown as typeof en) : en,
        setLang,
        toggleLang
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
