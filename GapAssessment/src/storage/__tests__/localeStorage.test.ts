import AsyncStorage from '@react-native-async-storage/async-storage';
import { loadSavedLocale, saveLocale, clearSavedLocale } from '../../storage/localeStorage';

const LOCALE_KEY = 'user_locale_preference_v1';

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('localeStorage', () => {
  it('loadSavedLocale returns null when no preference stored', async () => {
    const result = await loadSavedLocale();
    expect(result).toBeNull();
  });

  it('saveLocale persists a valid locale', async () => {
    await saveLocale('en');
    const result = await loadSavedLocale();
    expect(result).toBe('en');
  });

  it('saveLocale persists pt-BR locale', async () => {
    await saveLocale('pt-BR');
    const result = await loadSavedLocale();
    expect(result).toBe('pt-BR');
  });

  it('loadSavedLocale ignores invalid stored value', async () => {
    await AsyncStorage.setItem(LOCALE_KEY, 'fr');
    const result = await loadSavedLocale();
    expect(result).toBeNull();
  });

  it('clearSavedLocale removes the stored preference', async () => {
    await saveLocale('en');
    await clearSavedLocale();
    const result = await loadSavedLocale();
    expect(result).toBeNull();
  });

  it('overwrites previous locale preference', async () => {
    await saveLocale('pt-BR');
    await saveLocale('en');
    const result = await loadSavedLocale();
    expect(result).toBe('en');
  });
});
