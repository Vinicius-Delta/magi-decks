import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type { Locale } from '../i18n/types';
import type {
  EntryRitualFocusReminder,
  EntryRitualFocusReminderLock,
} from '../storage/entryRitualStorage';

const SAME_DAY_FALLBACK_DELAYS_MS = [3 * 60 * 60 * 1000, 60 * 60 * 1000, 30 * 60 * 1000, 15 * 60 * 1000, 5 * 60 * 1000] as const;
const ENTRY_RITUAL_REMINDER_CHANNEL_ID = 'entry-ritual-reminders';
const ENTRY_RITUAL_REMINDER_CHANNEL_NAME = 'Entry Ritual Focus Reminders';
export const ENTRY_RITUAL_REMINDER_KIND = 'entry-ritual-focus-reminder';

type SupportedLocale = 'pt-BR' | 'en-US';

export type EntryRitualReminderPayload = {
  kind: typeof ENTRY_RITUAL_REMINDER_KIND;
  dayKey: string;
  deckId: string;
  cardId: string;
};

export type EntryRitualReminderScheduleResult =
  | {
      status: 'scheduled';
      reminder: EntryRitualFocusReminder;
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

  await Notifications.setNotificationChannelAsync(ENTRY_RITUAL_REMINDER_CHANNEL_ID, {
    name: ENTRY_RITUAL_REMINDER_CHANNEL_NAME,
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

export function lockMatchesReminder(lock: EntryRitualFocusReminderLock, reminder: EntryRitualFocusReminder): boolean {
  return (
    lock.dayKey === reminder.lock.dayKey &&
    lock.deckId === reminder.lock.deckId &&
    lock.cardId === reminder.lock.cardId
  );
}

export async function cancelFocusReminder(reminder: EntryRitualFocusReminder | null): Promise<void> {
  if (!reminder?.notificationId) {
    return;
  }

  try {
    await Notifications.cancelScheduledNotificationAsync(reminder.notificationId);
  } catch (error) {
    console.warn('Failed to cancel focus reminder:', error);
  }
}

export async function scheduleEntryRitualFocusReminder({
  lock,
  locale,
  now,
  existingReminder,
}: {
  lock: EntryRitualFocusReminderLock;
  locale: Locale;
  now: number;
  existingReminder: EntryRitualFocusReminder | null;
}): Promise<EntryRitualReminderScheduleResult> {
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
    trigger.channelId = ENTRY_RITUAL_REMINDER_CHANNEL_ID;
  }

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Focus reminder',
      body: 'Your locked focus is ready for another pass.',
      data: {
        kind: ENTRY_RITUAL_REMINDER_KIND,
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

export function parseEntryRitualReminderPayload(data: unknown): EntryRitualReminderPayload | null {
  if (!isObject(data)) {
    return null;
  }

  const kind = readString(data.kind);
  const dayKey = readString(data.dayKey);
  const deckId = readString(data.deckId);
  const cardId = readString(data.cardId);

  if (kind !== ENTRY_RITUAL_REMINDER_KIND || !dayKey || !deckId || !cardId) {
    return null;
  }

  return {
    kind,
    dayKey,
    deckId,
    cardId,
  };
}

export function parseEntryRitualReminderResponse(
  response: Notifications.NotificationResponse | null | undefined
): EntryRitualReminderPayload | null {
  if (!response) {
    return null;
  }

  return parseEntryRitualReminderPayload(response.notification.request.content.data);
}
