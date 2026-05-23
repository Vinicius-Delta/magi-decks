import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Locale } from './types';
import { DEFAULT_LOCALE } from './types';
import { translations } from './translations';
import { resolveDeviceLocale } from './resolveLocale';
import { loadSavedLocale, saveLocale } from '../storage/localeStorage';
import { resolveStartupLocaleOverride } from './startupLocaleOverride';
import { resolveInitialLocale } from './resolveInitialLocale';

type TranslationParams = Record<string, string | number>;

export interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => Promise<void>;
  t: (key: string, params?: TranslationParams) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

function interpolate(template: string, params?: TranslationParams): string {
  if (!params) {
    return template;
  }
  return template.replace(/\{(\w+)\}/g, (_, key) => {
    const value = params[key];
    return value !== undefined ? String(value) : `{${key}}`;
  });
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    (async () => {
      const startupOverride = resolveStartupLocaleOverride();
      const saved = startupOverride ? null : await loadSavedLocale();
      const nextLocale = resolveInitialLocale({
        startupOverride,
        savedLocale: saved,
        deviceLocale: resolveDeviceLocale(),
      });
      setLocaleState(nextLocale);
      setIsReady(true);
    })();
  }, []);

  const setLocale = useCallback(async (nextLocale: Locale) => {
    setLocaleState(nextLocale);
    await saveLocale(nextLocale);
  }, []);

  const t = useCallback(
    (key: string, params?: TranslationParams): string => {
      const dict = translations[locale];
      const template = dict?.[key] ?? translations[DEFAULT_LOCALE]?.[key] ?? key;
      return interpolate(template, params);
    },
    [locale]
  );

  if (!isReady) {
    return null;
  }

  return (
    <LocaleContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error('useLocale must be used inside <LocaleProvider>');
  }
  return ctx;
}
