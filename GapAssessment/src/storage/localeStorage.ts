import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Locale } from '../i18n/types';
import { isSupported } from '../i18n/resolveLocale';

const LOCALE_KEY = 'user_locale_preference_v1';

export async function loadSavedLocale(): Promise<Locale | null> {
  try {
    const raw = await AsyncStorage.getItem(LOCALE_KEY);
    if (raw && isSupported(raw)) {
      return raw;
    }
    return null;
  } catch (error) {
    console.error('Failed to read locale preference:', error);
    return null;
  }
}

export async function saveLocale(locale: Locale): Promise<void> {
  try {
    await AsyncStorage.setItem(LOCALE_KEY, locale);
  } catch (error) {
    console.error('Failed to save locale preference:', error);
    throw error;
  }
}

export async function clearSavedLocale(): Promise<void> {
  try {
    await AsyncStorage.removeItem(LOCALE_KEY);
  } catch (error) {
    console.error('Failed to clear locale preference:', error);
    throw error;
  }
}
