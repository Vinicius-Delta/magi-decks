import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { translations } from '../i18n/translations';
import { DEFAULT_LOCALE } from '../i18n/types';
import type { Locale } from '../i18n/types';
import type {
  FocusLensReminder,
  FocusLensReminderLock,
} from '../storage/focusLensStorage';

const SAME_DAY_FALLBACK_DELAYS_MS = [3 * 60 * 60 * 1000, 60 * 60 * 1000, 30 * 60 * 1000, 15 * 60 * 1000, 5 * 60 * 1000] as const;
const FOCUS_LENS_REMINDER_CHANNEL_ID = 'focus-lens-reminders';
const FOCUS_LENS_REMINDER_CHANNEL_NAME = 'Focus Lens Reminders';
export const FOCUS_LENS_REMINDER_KIND = 'focus-lens-reminder';
export const LEGACY_ENTRY_RITUAL_REMINDER_KIND = 'entry-ritual-focus-reminder';

type SupportedLocale = 'pt-BR' | 'en-US';

export type FocusLensReminderPayload = {
  kind: typeof FOCUS_LENS_REMINDER_KIND | typeof LEGACY_ENTRY_RITUAL_REMINDER_KIND;
  dayKey: string;
  deckId: string;
  cardId: string;
};

export type FocusLensReminderScheduleResult =
  | {
      status: 'scheduled';
      reminder: FocusLensReminder;
      localTimeLabel: string;
      replacedExisting: boolean;
    }
  | { status: 'denied' }
  | { status: 'unsupported' }
  | { status: 'no-time-left' };

function getNextLocalDayBoundary(nowMs: number): number {
  const boundary = new Date(nowMs);
  boundary.setHours(24, 0, 0, 0);
  return boundary.getTime();
}

function getIntlLocale(locale: Locale): SupportedLocale {
  return locale === 'pt-BR' ? 'pt-BR' : 'en-US';
}

function formatReminderTimeLabel(targetTimeMs: number, locale: Locale): string {
  return new Intl.DateTimeFormat(getIntlLocale(locale), {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(targetTimeMs));
}

function getFocusLensReminderNotificationContent(locale: Locale): Notifications.NotificationContentInput {
  const localizedTranslations = translations[locale] ?? translations[DEFAULT_LOCALE];
  const fallbackTranslations = translations[DEFAULT_LOCALE];

  return {
    title:
      localizedTranslations['focusLens.reminder.notification.title'] ??
      fallbackTranslations['focusLens.reminder.notification.title'],
    body:
      localizedTranslations['focusLens.reminder.notification.body'] ??
      fallbackTranslations['focusLens.reminder.notification.body'],
  };
}

function readString(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

async function ensurePermissionGranted(): Promise<boolean> {
  const currentPermission = await Notifications.getPermissionsAsync();

  if (currentPermission.granted) {
    return true;
  }

  const requestedPermission = await Notifications.requestPermissionsAsync();
  return requestedPermission.granted;
}

async function ensureReminderChannelConfigured(): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }

  await Notifications.setNotificationChannelAsync(FOCUS_LENS_REMINDER_CHANNEL_ID, {
    name: FOCUS_LENS_REMINDER_CHANNEL_NAME,
    importance: Notifications.AndroidImportance.DEFAULT,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#E06C4B',
  });
}

export function selectLongestSameDayReminderTarget(nowMs: number): number | null {
  const nextBoundaryMs = getNextLocalDayBoundary(nowMs);

  for (const delayMs of SAME_DAY_FALLBACK_DELAYS_MS) {
    const candidateTarget = nowMs + delayMs;

    if (candidateTarget < nextBoundaryMs) {
      return candidateTarget;
    }
  }

  return null;
}

export function lockMatchesReminder(lock: FocusLensReminderLock, reminder: FocusLensReminder): boolean {
  return (
    lock.dayKey === reminder.lock.dayKey &&
    lock.deckId === reminder.lock.deckId &&
    lock.cardId === reminder.lock.cardId
  );
}

export async function cancelFocusReminder(reminder: FocusLensReminder | null): Promise<void> {
  if (!reminder?.notificationId) {
    return;
  }

  try {
    await Notifications.cancelScheduledNotificationAsync(reminder.notificationId);
  } catch (error) {
    console.warn('Failed to cancel focus reminder:', error);
  }
}

export async function scheduleFocusLensReminder({
  lock,
  locale,
  now,
  existingReminder,
}: {
  lock: FocusLensReminderLock;
  locale: Locale;
  now: number;
  existingReminder: FocusLensReminder | null;
}): Promise<FocusLensReminderScheduleResult> {
  if (Platform.OS === 'web') {
    return { status: 'unsupported' };
  }

  const targetTimeMs = selectLongestSameDayReminderTarget(now);

  if (targetTimeMs === null) {
    return { status: 'no-time-left' };
  }

  const permissionGranted = await ensurePermissionGranted();

  if (!permissionGranted) {
    return { status: 'denied' };
  }

  await ensureReminderChannelConfigured();

  const canReplaceReminder = existingReminder ? lockMatchesReminder(lock, existingReminder) : false;

  if (canReplaceReminder) {
    await cancelFocusReminder(existingReminder);
  }

  const trigger: Notifications.DateTriggerInput = {
    type: Notifications.SchedulableTriggerInputTypes.DATE,
    date: targetTimeMs,
  };

  if (Platform.OS === 'android') {
    trigger.channelId = FOCUS_LENS_REMINDER_CHANNEL_ID;
  }

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      ...getFocusLensReminderNotificationContent(locale),
      data: {
        kind: FOCUS_LENS_REMINDER_KIND,
        dayKey: lock.dayKey,
        deckId: lock.deckId,
        cardId: lock.cardId,
      },
    },
    trigger,
  });

  return {
    status: 'scheduled',
    reminder: {
      notificationId,
      scheduledFor: targetTimeMs,
      lock,
    },
    localTimeLabel: formatReminderTimeLabel(targetTimeMs, locale),
    replacedExisting: canReplaceReminder,
  };
}

export function parseFocusLensReminderPayload(data: unknown): FocusLensReminderPayload | null {
  if (!isObject(data)) {
    return null;
  }

  const kind = readString(data.kind);
  const dayKey = readString(data.dayKey);
  const deckId = readString(data.deckId);
  const cardId = readString(data.cardId);

  const isKnownKind =
    kind === FOCUS_LENS_REMINDER_KIND || kind === LEGACY_ENTRY_RITUAL_REMINDER_KIND;

  if (!isKnownKind || !dayKey || !deckId || !cardId) {
    return null;
  }

  return {
    kind,
    dayKey,
    deckId,
    cardId,
  };
}

export function parseFocusLensReminderResponse(
  response: Notifications.NotificationResponse | null | undefined
): FocusLensReminderPayload | null {
  if (!response) {
    return null;
  }

  return parseFocusLensReminderPayload(response.notification.request.content.data);
}
