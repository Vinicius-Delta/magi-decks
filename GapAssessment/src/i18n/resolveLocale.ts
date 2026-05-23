import { Platform, NativeModules } from 'react-native';
import type { Locale } from './types';
import { SUPPORTED_LOCALES, DEFAULT_LOCALE } from './types';

function mapDeviceLocaleToSupported(deviceLocale: string): Locale {
  const normalized = deviceLocale.toLowerCase();
  if (normalized === 'pt-br' || normalized.startsWith('pt')) {
    return 'pt-BR';
  }
  if (normalized.startsWith('en')) {
    return 'en';
  }
  return DEFAULT_LOCALE;
}

export function resolveDeviceLocale(): Locale {
  try {
    let rawLocale: string | undefined;

    if (Platform.OS === 'ios') {
      rawLocale =
        NativeModules.SettingsManager?.settings?.AppleLocale ??
        NativeModules.SettingsManager?.settings?.AppleLanguages?.[0];
    } else if (Platform.OS === 'android') {
      rawLocale = NativeModules.I18nManager?.localeIdentifier;
    } else if (typeof navigator !== 'undefined') {
      rawLocale = navigator.language ?? navigator.languages?.[0];
    }

    if (!rawLocale) {
      return DEFAULT_LOCALE;
    }

    return mapDeviceLocaleToSupported(rawLocale);
  } catch {
    return DEFAULT_LOCALE;
  }
}

export function isSupported(locale: string): locale is Locale {
  return (SUPPORTED_LOCALES as string[]).includes(locale);
}
