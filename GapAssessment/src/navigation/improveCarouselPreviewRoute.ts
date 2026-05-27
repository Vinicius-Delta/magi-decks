import { Platform } from 'react-native';

const IMPROVE_CAROUSEL_PREVIEW_PATH = '/dev/improve-carousel';

function normalizePathname(pathname: string): string {
  const trimmed = pathname.trim();

  if (!trimmed) {
    return '/';
  }

  const normalized = trimmed.replace(/\/+$/, '');
  return normalized === '' ? '/' : normalized;
}

type ImproveCarouselPreviewEnv = {
  platformOS?: string;
  isDev?: boolean;
  pathname?: string;
};

export function isImproveCarouselPreviewPath(pathname: string): boolean {
  return normalizePathname(pathname) === IMPROVE_CAROUSEL_PREVIEW_PATH;
}

export function isImproveCarouselPreviewAvailable(env: ImproveCarouselPreviewEnv = {}): boolean {
  const platformOS = env.platformOS ?? Platform.OS;
  const isDev = env.isDev ?? __DEV__;

  return platformOS === 'web' && isDev;
}

export function resolveImproveCarouselPreviewInitialRoute(
  env: ImproveCarouselPreviewEnv = {}
): 'ImproveCarouselPreview' | null {
  if (!isImproveCarouselPreviewAvailable(env)) {
    return null;
  }

  const pathname = env.pathname ?? (typeof window !== 'undefined' ? window.location.pathname : undefined);

  if (!pathname || !isImproveCarouselPreviewPath(pathname)) {
    return null;
  }

  return 'ImproveCarouselPreview';
}