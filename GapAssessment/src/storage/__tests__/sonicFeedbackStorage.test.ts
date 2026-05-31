import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  clearSonicFeedbackPreference,
  loadSonicFeedbackPreference,
  saveSonicFeedbackPreference,
} from '../../storage/sonicFeedbackStorage';

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('sonicFeedbackStorage', () => {
  it('defaults to enabled when no value is stored', async () => {
    await expect(loadSonicFeedbackPreference()).resolves.toBe(true);
  });

  it('persists enabled state', async () => {
    await saveSonicFeedbackPreference(true);
    await expect(loadSonicFeedbackPreference()).resolves.toBe(true);
  });

  it('persists disabled state', async () => {
    await saveSonicFeedbackPreference(false);
    await expect(loadSonicFeedbackPreference()).resolves.toBe(false);
  });

  it('clears a previously saved value', async () => {
    await saveSonicFeedbackPreference(false);
    await clearSonicFeedbackPreference();
    await expect(loadSonicFeedbackPreference()).resolves.toBe(true);
  });
});
