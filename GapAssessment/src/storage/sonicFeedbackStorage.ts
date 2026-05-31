import AsyncStorage from '@react-native-async-storage/async-storage';

const SONIC_FEEDBACK_PREFERENCE_KEY = 'sonic_feedback_enabled_v1';

export async function loadSonicFeedbackPreference(): Promise<boolean> {
  try {
    const raw = await AsyncStorage.getItem(SONIC_FEEDBACK_PREFERENCE_KEY);
    if (raw === null) {
      return true;
    }

    return raw === 'true';
  } catch (error) {
    console.error('Failed to read sonic feedback preference:', error);
    return true;
  }
}

export async function saveSonicFeedbackPreference(isEnabled: boolean): Promise<void> {
  try {
    await AsyncStorage.setItem(SONIC_FEEDBACK_PREFERENCE_KEY, isEnabled ? 'true' : 'false');
  } catch (error) {
    console.error('Failed to save sonic feedback preference:', error);
    throw error;
  }
}

export async function clearSonicFeedbackPreference(): Promise<void> {
  try {
    await AsyncStorage.removeItem(SONIC_FEEDBACK_PREFERENCE_KEY);
  } catch (error) {
    console.error('Failed to clear sonic feedback preference:', error);
    throw error;
  }
}
