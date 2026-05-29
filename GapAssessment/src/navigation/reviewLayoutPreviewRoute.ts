import { Platform } from 'react-native';

const REVIEW_LAYOUT_PREVIEW_PATH = '/dev/review-layouts';

function normalizePathname(pathname: string): string {
  const trimmed = pathname.trim();

  if (!trimmed) {
    return '/';
  }

  const normalized = trimmed.replace(/\/+$/, '');
  return normalized === '' ? '/' : normalized;
}

type ReviewLayoutPreviewEnv = {
  platformOS?: string;
  isDev?: boolean;
  pathname?: string;
};

export function isReviewLayoutPreviewPath(pathname: string): boolean {
  return normalizePathname(pathname) === REVIEW_LAYOUT_PREVIEW_PATH;
}

export function isReviewLayoutPreviewAvailable(env: ReviewLayoutPreviewEnv = {}): boolean {
  const platformOS = env.platformOS ?? Platform.OS;
  const isDev = env.isDev ?? __DEV__;

  return platformOS === 'web' && isDev;
}

export function resolveReviewLayoutPreviewInitialRoute(
  env: ReviewLayoutPreviewEnv = {}
): 'ReviewLayoutPreview' | null {
  if (!isReviewLayoutPreviewAvailable(env)) {
    return null;
  }

  const pathname = env.pathname ?? (typeof window !== 'undefined' ? window.location.pathname : undefined);

  if (!pathname || !isReviewLayoutPreviewPath(pathname)) {
    return null;
  }

  return 'ReviewLayoutPreview';
}
