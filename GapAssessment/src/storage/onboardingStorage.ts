import AsyncStorage from '@react-native-async-storage/async-storage';

const ONBOARDING_SEEN_KEY = 'onboarding_seen_v1';

export async function hasSeenOnboarding(): Promise<boolean> {
  try {
    const raw = await AsyncStorage.getItem(ONBOARDING_SEEN_KEY);
    return raw === 'true';
  } catch (error) {
    console.error('Failed to read onboarding state:', error);
    return false;
  }
}

export async function markOnboardingSeen(): Promise<void> {
  try {
    await AsyncStorage.setItem(ONBOARDING_SEEN_KEY, 'true');
  } catch (error) {
    console.error('Failed to save onboarding state:', error);
    throw error;
  }
}

export async function resetOnboardingSeen(): Promise<void> {
  try {
    await AsyncStorage.removeItem(ONBOARDING_SEEN_KEY);
  } catch (error) {
    console.error('Failed to reset onboarding state:', error);
    throw error;
  }
}
