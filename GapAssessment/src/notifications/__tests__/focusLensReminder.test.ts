import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import {
  scheduleFocusLensReminder,
  selectLongestSameDayReminderTarget,
} from '../focusLensReminder';

const lock = {
  dayKey: '2026-05-31',
  deckId: 'curriculo',
  cardId: 'curriculo-1',
};

describe('focusLensReminder', () => {
  beforeEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
    (Platform as { OS: string }).OS = 'ios';
    (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValue({ granted: true });
    (Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValue({ granted: true });
    (Notifications.scheduleNotificationAsync as jest.Mock).mockResolvedValue('new-notification-id');
  });

  it('selects the longest valid same-day fallback delay', () => {
    const midday = new Date('2026-05-31T12:00:00.000').getTime();
    const beforeMidnight = new Date('2026-05-31T23:20:00.000').getTime();

    const middayTarget = selectLongestSameDayReminderTarget(midday);
    const beforeMidnightTarget = selectLongestSameDayReminderTarget(beforeMidnight);

    expect(middayTarget).toBe(midday + 3 * 60 * 60 * 1000);
    expect(beforeMidnightTarget).toBe(beforeMidnight + 30 * 60 * 1000);
  });

  it('replaces existing reminder for the same lock without stacking', async () => {
    (Notifications.cancelScheduledNotificationAsync as jest.Mock).mockResolvedValue(undefined);

    const result = await scheduleFocusLensReminder({
      lock,
      locale: 'en',
      now: new Date('2026-05-31T12:00:00.000').getTime(),
      existingReminder: {
        notificationId: 'old-notification-id',
        scheduledFor: new Date('2026-05-31T13:00:00.000').getTime(),
        lock,
      },
    });

    expect(result.status).toBe('scheduled');
    expect(result.status === 'scheduled' ? result.replacedExisting : false).toBe(true);
    expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith('old-notification-id');
    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledTimes(1);
  });

  it('uses localized user-facing notification copy', async () => {
    await scheduleFocusLensReminder({
      lock,
      locale: 'pt-BR',
      now: new Date('2026-05-31T12:00:00.000').getTime(),
      existingReminder: null,
    });

    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.objectContaining({
          title: 'Foco de hoje',
          body: 'Retorne para dar continuidade ao foco do dia.',
        }),
      })
    );

    jest.clearAllMocks();
    (Notifications.scheduleNotificationAsync as jest.Mock).mockResolvedValue('new-notification-id');

    await scheduleFocusLensReminder({
      lock,
      locale: 'en',
      now: new Date('2026-05-31T12:00:00.000').getTime(),
      existingReminder: null,
    });

    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.objectContaining({
          title: "Today's focus",
          body: "Return to continue today's focus.",
        }),
      })
    );
  });

  it('returns denied when permissions are not granted', async () => {
    (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValue({ granted: false });
    (Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValue({ granted: false });

    const result = await scheduleFocusLensReminder({
      lock,
      locale: 'en',
      now: new Date('2026-05-31T12:00:00.000').getTime(),
      existingReminder: null,
    });

    expect(result).toEqual({ status: 'denied' });
    expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('returns unsupported on web', async () => {
    (Platform as { OS: string }).OS = 'web';

    const result = await scheduleFocusLensReminder({
      lock,
      locale: 'en',
      now: new Date('2026-05-31T12:00:00.000').getTime(),
      existingReminder: null,
    });

    expect(result).toEqual({ status: 'unsupported' });
  });

  it('returns no-time-left when no fallback fits before day boundary', async () => {
    const result = await scheduleFocusLensReminder({
      lock,
      locale: 'en',
      now: new Date('2026-05-31T23:56:00.000').getTime(),
      existingReminder: null,
    });

    expect(result).toEqual({ status: 'no-time-left' });
    expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
  });
});
