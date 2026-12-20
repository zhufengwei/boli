"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { dictionaries, type Dictionary, type Language } from "@/lib/i18n";
import {
  DEFAULT_SITE_SERIES,
  EMPTY_SITE_ASSETS,
  EMPTY_SITE_CONTENT,
  mergeDictionary,
  type ProductSeriesItem,
  type SiteAssets,
  type SiteContent,
  type SiteSeries,
} from "@/lib/site-content";

const STORAGE_KEY = "xintyiyuan-language";
const LANGUAGE_CHANGE_EVENT = "nomi-language-change";
let inMemoryLanguage: Language | undefined;

function getLanguageSnapshot(): Language {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === "zh" || stored === "en" ? stored : inMemoryLanguage ?? "en";
  } catch {
    return inMemoryLanguage ?? "en";
  }
}

function subscribeToLanguage(onStoreChange: () => void): () => void {
  const handleStorage = () => {
    inMemoryLanguage = undefined;
    onStoreChange();
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(LANGUAGE_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(LANGUAGE_CHANGE_EVENT, onStoreChange);
  };
}

function getServerLanguageSnapshot(): Language {
  return "en";
}

function updateStoredLanguage(next: Language): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
    inMemoryLanguage = undefined;
  } catch {
    // In-memory switching still works when storage is unavailable.
    inMemoryLanguage = next;
  }
  window.dispatchEvent(new Event(LANGUAGE_CHANGE_EVENT));
}

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: Dictionary;
  assets: SiteAssets;
  series: ProductSeriesItem[];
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
  series?: SiteSeries;
}

export function LanguageProvider({
  children,
  content = EMPTY_SITE_CONTENT,
  assets = EMPTY_SITE_ASSETS,
  series = DEFAULT_SITE_SERIES,
}: LanguageProviderProps) {
  const lang = useSyncExternalStore(
    subscribeToLanguage,
    getLanguageSnapshot,
    getServerLanguageSnapshot,
  );
  const t = useMemo(
    () => mergeDictionary(dictionaries[lang], content[lang]),
    [lang, content],
  );


  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    document.title = t.meta.title;
    const description = document.querySelector('meta[name="description"]');
    if (description) {
      description.setAttribute("content", t.meta.description);
    }

  }, [lang, t]);

  const setLang = useCallback((next: Language) => {
    updateStoredLanguage(next);
  }, []);

  const activeSeries = useMemo(
    () => series[lang] ?? DEFAULT_SITE_SERIES[lang],
    [lang, series],
  );

  const value = useMemo<LanguageContextValue>(
    () => ({ lang, setLang, t, assets, series: activeSeries }),
    [lang, setLang, t, assets, activeSeries],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
