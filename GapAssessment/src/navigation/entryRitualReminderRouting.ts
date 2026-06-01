import type { NotificationResponse } from 'expo-notifications';
import {
  parseEntryRitualReminderResponse,
  type EntryRitualReminderPayload,
} from '../notifications/entryRitualReminder';

export function routeEntryRitualReminderResponse({
  response,
  openEntryRitual,
}: {
  response: NotificationResponse | null | undefined;
  openEntryRitual: (payload: EntryRitualReminderPayload) => void;
}): boolean {
  const payload = parseEntryRitualReminderResponse(response);

  if (!payload) {
    return false;
  }

  openEntryRitual(payload);
  return true;
}
