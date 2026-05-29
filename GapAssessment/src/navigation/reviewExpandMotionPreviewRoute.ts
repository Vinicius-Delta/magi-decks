import { Platform } from 'react-native';

const REVIEW_EXPAND_MOTION_PREVIEW_PATH = '/dev/review-expand-motion';

function normalizePathname(pathname: string): string {
  const trimmed = pathname.trim();

  if (!trimmed) {
    return '/';
  }

  const normalized = trimmed.replace(/\/+$/, '');
  return normalized === '' ? '/' : normalized;
}

type ReviewExpandMotionPreviewEnv = {
  platformOS?: string;
  isDev?: boolean;
  pathname?: string;
};

export function isReviewExpandMotionPreviewPath(pathname: string): boolean {
  return normalizePathname(pathname) === REVIEW_EXPAND_MOTION_PREVIEW_PATH;
}

export function isReviewExpandMotionPreviewAvailable(
  env: ReviewExpandMotionPreviewEnv = {}
): boolean {
  const platformOS = env.platformOS ?? Platform.OS;
  const isDev = env.isDev ?? __DEV__;

  return platformOS === 'web' && isDev;
}

export function resolveReviewExpandMotionPreviewInitialRoute(
  env: ReviewExpandMotionPreviewEnv = {}
): 'ReviewExpandMotionPreview' | null {
  if (!isReviewExpandMotionPreviewAvailable(env)) {
    return null;
  }

  const pathname = env.pathname ?? (typeof window !== 'undefined' ? window.location.pathname : undefined);

  if (!pathname || !isReviewExpandMotionPreviewPath(pathname)) {
    return null;
  }

  return 'ReviewExpandMotionPreview';
}
