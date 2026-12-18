"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { dictionaries, type Dictionary, type Language } from "@/lib/i18n";
import {
  EMPTY_SITE_ASSETS,
  EMPTY_SITE_CONTENT,
  mergeDictionary,
  type SiteAssets,
  type SiteContent,
} from "@/lib/site-content";

const STORAGE_KEY = "xintyiyuan-language";

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: Dictionary;
  assets: SiteAssets;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function useLanguage(): LanguageContextValue {
  const value = useContext(LanguageContext);
  if (!value) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }
  return value;
}

interface LanguageProviderProps {
  children: ReactNode;
  content?: SiteContent;
  assets?: SiteAssets;
}

export function LanguageProvider({
  children,
  content = EMPTY_SITE_CONTENT,
  assets = EMPTY_SITE_ASSETS,
}: LanguageProviderProps) {
  const [lang, setLangState] = useState<Language>("en");
  const t = useMemo(
    () => mergeDictionary(dictionaries[lang], content[lang]),
    [lang, content],
  );

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === "zh" || stored === "en") {
        setLangState(stored);
      }
    } catch {
      // Storage may be unavailable in private mode; English remains the default.
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    document.title = t.meta.title;
    const description = document.querySelector('meta[name="description"]');
    if (description) {
      description.setAttribute("content", t.meta.description);
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage failures — switching still works in memory.
    }
  }, [lang, t]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({ lang, setLang, t, assets }),
    [lang, setLang, t, assets],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
