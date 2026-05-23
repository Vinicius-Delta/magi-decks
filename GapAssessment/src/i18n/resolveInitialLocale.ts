import type { Locale } from './types';

type ResolveInitialLocaleOptions = {
  startupOverride: Locale | null;
  savedLocale: Locale | null;
  deviceLocale: Locale;
};

export function resolveInitialLocale({
  startupOverride,
  savedLocale,
  deviceLocale,
}: ResolveInitialLocaleOptions): Locale {
  if (startupOverride) {
    return startupOverride;
  }

  if (savedLocale) {
    return savedLocale;
  }

  return deviceLocale;
}
