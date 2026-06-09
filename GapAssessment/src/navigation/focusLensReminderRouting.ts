import type { NotificationResponse } from 'expo-notifications';
import {
  parseFocusLensReminderResponse,
  type FocusLensReminderPayload,
} from '../notifications/focusLensReminder';

export function routeFocusLensReminderResponse({
  response,
  openFocusLens,
}: {
  response: NotificationResponse | null | undefined;
  openFocusLens: (payload: FocusLensReminderPayload) => void;
}): boolean {
  const payload = parseFocusLensReminderResponse(response);

  if (!payload) {
    return false;
  }

  openFocusLens(payload);
  return true;
}
