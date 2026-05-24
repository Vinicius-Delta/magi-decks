import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppMetrics } from '../types';

const METRICS_KEY = 'app_metrics';

function createDefaultMetrics(): AppMetrics {
  return {
    deckStarts: {},
    deckCompletions: {},
    crossDeckEngagements: 0,
  };
}

async function saveMetrics(metrics: AppMetrics): Promise<void> {
  try {
    await AsyncStorage.setItem(METRICS_KEY, JSON.stringify(metrics));
  } catch (error) {
    console.error('Failed to save metrics:', error);
    throw error;
  }
}

async function updateMetrics(updater: (metrics: AppMetrics) => void): Promise<AppMetrics> {
  const metrics = await loadMetrics();
  updater(metrics);
  await saveMetrics(metrics);
  return metrics;
}

export async function recordStart(deckId: string): Promise<void> {
  try {
    await updateMetrics((metrics) => {
      metrics.deckStarts[deckId] = (metrics.deckStarts[deckId] || 0) + 1;
    });
  } catch (error) {
    console.error('Failed to record deck start:', error);
  }
}

export async function recordCompletion(deckId: string): Promise<void> {
  try {
    await updateMetrics((metrics) => {
      metrics.deckCompletions[deckId] = (metrics.deckCompletions[deckId] || 0) + 1;
    });
  } catch (error) {
    console.error('Failed to record deck completion:', error);
  }
}

export async function recordCrossDeckEngagement(): Promise<void> {
  try {
    await updateMetrics((metrics) => {
      metrics.crossDeckEngagements += 1;
    });
  } catch (error) {
    console.error('Failed to record cross-deck engagement:', error);
  }
}

export async function recordDeckEntry(deckId: string, hasCompletedOtherDeck: boolean): Promise<void> {
  try {
    await updateMetrics((metrics) => {
      metrics.deckStarts[deckId] = (metrics.deckStarts[deckId] || 0) + 1;
      if (hasCompletedOtherDeck) {
        metrics.crossDeckEngagements += 1;
      }
    });
  } catch (error) {
    console.error('Failed to record deck entry:', error);
  }
}

export async function loadMetrics(): Promise<AppMetrics> {
  try {
    const raw = await AsyncStorage.getItem(METRICS_KEY);
    if (!raw) return createDefaultMetrics();
    return JSON.parse(raw) as AppMetrics;
  } catch (error) {
    console.error('Failed to load metrics:', error);
    return createDefaultMetrics();
  }
}

export async function clearAllMetrics(): Promise<void> {
  try {
    await AsyncStorage.removeItem(METRICS_KEY);
  } catch (error) {
    console.error('Failed to clear metrics:', error);
    throw error;
  }
}
