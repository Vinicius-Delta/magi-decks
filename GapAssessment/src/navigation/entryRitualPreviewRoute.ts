import { Platform } from 'react-native';
import type { EntryRitualRenderableStatus } from '../screens/entryRitualData';

const ENTRY_RITUAL_PREVIEW_PREFIX = '/dev/entry-ritual';

const VALID_STATES: EntryRitualRenderableStatus[] = [
  'loading',
  'error',
  'locked',
  'pre-reveal',
  'focus',
  'completion',
  'no-focus',
];

const DEFAULT_STATE: EntryRitualRenderableStatus = 'pre-reveal';

function normalizePathname(pathname: string): string {
  const trimmed = pathname.trim();

  if (!trimmed) {
    return '/';
  }

  const normalized = trimmed.replace(/\/+$/, '');
  return normalized === '' ? '/' : normalized;
}

type EntryRitualPreviewEnv = {
  platformOS?: string;
  isDev?: boolean;
  pathname?: string;
};

export function parseEntryRitualPreviewState(pathname: string): EntryRitualRenderableStatus | null {
  const normalized = normalizePathname(pathname);

  if (!normalized.startsWith(ENTRY_RITUAL_PREVIEW_PREFIX)) {
    return null;
  }

  const suffix = normalized.slice(ENTRY_RITUAL_PREVIEW_PREFIX.length);

  // Exactly `/dev/entry-ritual` with no subpath → default
  if (suffix === '' || suffix === '/') {
    return DEFAULT_STATE;
  }

  // Must be `/dev/entry-ritual/<state>`
  if (!suffix.startsWith('/') || suffix.includes('/', 1)) {
    return DEFAULT_STATE;
  }

  const stateSegment = suffix.slice(1) as EntryRitualRenderableStatus;

  if (VALID_STATES.includes(stateSegment)) {
    return stateSegment;
  }

  return DEFAULT_STATE;
}

export function isEntryRitualPreviewPath(pathname: string): boolean {
  return parseEntryRitualPreviewState(pathname) !== null;
}

export function isEntryRitualPreviewAvailable(env: EntryRitualPreviewEnv = {}): boolean {
  const platformOS = env.platformOS ?? Platform.OS;
  const isDev = env.isDev ?? __DEV__;

  return platformOS === 'web' && isDev;
}

export function resolveEntryRitualPreviewInitialRoute(
  env: EntryRitualPreviewEnv = {}
): 'EntryRitualPreview' | null {
  if (!isEntryRitualPreviewAvailable(env)) {
    return null;
  }

  const pathname = env.pathname ?? (typeof window !== 'undefined' ? window.location.pathname : undefined);

  if (!pathname || !isEntryRitualPreviewPath(pathname)) {
    return null;
  }

  return 'EntryRitualPreview';
}

export function getEntryRitualPreviewStateFromPath(
  env: EntryRitualPreviewEnv = {}
): EntryRitualRenderableStatus | null {
  if (!isEntryRitualPreviewAvailable(env)) {
    return null;
  }

  const pathname = env.pathname ?? (typeof window !== 'undefined' ? window.location.pathname : undefined);

  if (!pathname) {
    return null;
  }

  return parseEntryRitualPreviewState(pathname);
}