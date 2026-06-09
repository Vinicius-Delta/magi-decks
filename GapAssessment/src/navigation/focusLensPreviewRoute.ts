import { Platform } from 'react-native';
import type { FocusLensRenderableStatus } from '../screens/focusLensData';

const FOCUS_LENS_PREVIEW_PREFIX = '/dev/focus-lens';
const LEGACY_ENTRY_RITUAL_PREVIEW_PREFIX = '/dev/entry-ritual';

const VALID_STATES: FocusLensRenderableStatus[] = [
  'loading',
  'error',
  'locked',
  'pre-reveal',
  'focus',
  'completion',
  'no-focus',
];

const DEFAULT_STATE: FocusLensRenderableStatus = 'pre-reveal';

function normalizePathname(pathname: string): string {
  const trimmed = pathname.trim();

  if (!trimmed) {
    return '/';
  }

  const normalized = trimmed.replace(/\/+$/, '');
  return normalized === '' ? '/' : normalized;
}

type FocusLensPreviewEnv = {
  platformOS?: string;
  isDev?: boolean;
  pathname?: string;
};

function getPreviewPrefix(pathname: string): string | null {
  const normalized = normalizePathname(pathname);

  if (normalized.startsWith(FOCUS_LENS_PREVIEW_PREFIX)) {
    return FOCUS_LENS_PREVIEW_PREFIX;
  }

  if (normalized.startsWith(LEGACY_ENTRY_RITUAL_PREVIEW_PREFIX)) {
    return LEGACY_ENTRY_RITUAL_PREVIEW_PREFIX;
  }

  return null;
}

export function parseFocusLensPreviewState(pathname: string): FocusLensRenderableStatus | null {
  const normalized = normalizePathname(pathname);
  const previewPrefix = getPreviewPrefix(normalized);

  if (!previewPrefix) {
    return null;
  }

  const suffix = normalized.slice(previewPrefix.length);

  // Exactly preview root with no subpath → default
  if (suffix === '' || suffix === '/') {
    return DEFAULT_STATE;
  }

  // Must be preview root plus one state segment.
  if (!suffix.startsWith('/') || suffix.includes('/', 1)) {
    return DEFAULT_STATE;
  }

  const stateSegment = suffix.slice(1) as FocusLensRenderableStatus;

  if (VALID_STATES.includes(stateSegment)) {
    return stateSegment;
  }

  return DEFAULT_STATE;
}

export function isFocusLensPreviewPath(pathname: string): boolean {
  return parseFocusLensPreviewState(pathname) !== null;
}

export function isFocusLensPreviewAvailable(env: FocusLensPreviewEnv = {}): boolean {
  const platformOS = env.platformOS ?? Platform.OS;
  const isDev = env.isDev ?? __DEV__;

  return platformOS === 'web' && isDev;
}

export function resolveFocusLensPreviewInitialRoute(
  env: FocusLensPreviewEnv = {}
): 'FocusLensPreview' | null {
  if (!isFocusLensPreviewAvailable(env)) {
    return null;
  }

  const pathname = env.pathname ?? (typeof window !== 'undefined' ? window.location.pathname : undefined);

  if (!pathname || !isFocusLensPreviewPath(pathname)) {
    return null;
  }

  return 'FocusLensPreview';
}

export function getFocusLensPreviewStateFromPath(
  env: FocusLensPreviewEnv = {}
): FocusLensRenderableStatus | null {
  if (!isFocusLensPreviewAvailable(env)) {
    return null;
  }

  const pathname = env.pathname ?? (typeof window !== 'undefined' ? window.location.pathname : undefined);

  if (!pathname) {
    return null;
  }

  return parseFocusLensPreviewState(pathname);
}
