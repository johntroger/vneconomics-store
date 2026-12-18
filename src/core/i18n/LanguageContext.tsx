import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  getLanguage,
  setLanguage as setLangService,
  subscribeLanguage,
  t as translate,
  tx as translateInline,
  toggleLanguage as toggleLangService,
  type SupportedLanguage,
} from './i18nService';
import { LOCALE_DATA_LOADED_EVENT, preloadLocaleData } from './localeDataService';

interface LanguageContextValue {
  lang: SupportedLanguage;
  isVi: boolean;
  isEn: boolean;
  isZh: boolean;
  dataRev: number;
  setLanguage: (lang: SupportedLanguage) => void;
  toggleLanguage: () => void;
  t: (key: string, params?: Record<string, string | number>, fallback?: string) => string;
  tx: <T>(variants: { vi: T; en: T; zh?: T }) => T;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<SupportedLanguage>(() => getLanguage());
  const [dataRev, setDataRev] = useState(0);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
    }
    if (lang !== 'vi') {
      void preloadLocaleData(lang);
    }
    const onDataLoaded = () => setDataRev((r) => r + 1);
    window.addEventListener(LOCALE_DATA_LOADED_EVENT, onDataLoaded);
    const unsub = subscribeLanguage((next) => setLangState(next));
    return () => {
      window.removeEventListener(LOCALE_DATA_LOADED_EVENT, onDataLoaded);
      unsub();
    };
  }, [lang]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      isVi: lang === 'vi',
      isEn: lang === 'en',
      isZh: lang === 'zh',
      dataRev,
      setLanguage: (next) => {
        if (next !== 'vi') void preloadLocaleData(next);
        setLangState(setLangService(next));
      },
      toggleLanguage: () => {
        const next = toggleLangService();
        if (next !== 'vi') void preloadLocaleData(next);
        setLangState(next);
      },
      t: (key, params, fallback) => translate(key, params, fallback),
      tx: (variants) => translateInline(variants),
    }),
    [lang, dataRev]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useTranslation(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  const [standaloneLang, setStandaloneLang] = useState<SupportedLanguage>(() => getLanguage());

  useEffect(() => {
    if (ctx) return;
    return subscribeLanguage((next) => setStandaloneLang(next));
  }, [ctx]);

  if (ctx) return ctx;

  return {
    lang: standaloneLang,
    isVi: standaloneLang === 'vi',
    isEn: standaloneLang === 'en',
    isZh: standaloneLang === 'zh',
    dataRev: 0,
    setLanguage: (next) => setStandaloneLang(setLangService(next)),
    toggleLanguage: () => setStandaloneLang(toggleLangService()),
    t: (key, params, fallback) => translate(key, params, fallback),
    tx: (variants) => translateInline(variants),
  };
}
