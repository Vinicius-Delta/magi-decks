import { Platform } from 'react-native';
import type { Locale } from './types';
import { isSupported } from './resolveLocale';

export function parseStartupLocaleFromPath(pathname: string): Locale | null {
  const segments = pathname.split('/').filter(Boolean);
  const suffix = segments[segments.length - 1];

  if (!suffix) {
    return null;
  }

  const decoded = decodeURIComponent(suffix);
  return isSupported(decoded) ? decoded : null;
}

type StartupLocaleEnv = {
  platformOS?: string;
  pathname?: string;
};

export function resolveStartupLocaleOverride(env: StartupLocaleEnv = {}): Locale | null {
  const platformOS = env.platformOS ?? Platform.OS;

  if (platformOS !== 'web') {
    return null;
  }

  const pathname = env.pathname ?? (typeof window !== 'undefined' ? window.location.pathname : undefined);
  if (!pathname) {
    return null;
  }

  return parseStartupLocaleFromPath(pathname);
}
