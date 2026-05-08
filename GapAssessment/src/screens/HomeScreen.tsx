import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { HomeScreenProps } from '../navigation/types';
import { decks, getDeckById } from '../data/decks';
import type { DeckState } from '../types';
import {
  loadDeckState,
  resetDeck,
  archiveResult,
  markDeckStarted,
  getArchivedResult,
} from '../storage/deckStorage';
import { recordStart, recordCrossDeckEngagement, loadMetrics } from '../storage/metricsStorage';

export function HomeScreen({ navigation }: HomeScreenProps) {
  const [deckStates, setDeckStates] = useState<Record<string, DeckState>>({});
  const [archivedResults, setArchivedResults] = useState<Record<string, boolean>>({});

  const loadAllStates = useCallback(async () => {
    const states: Record<string, DeckState> = {};
    const archived: Record<string, boolean> = {};
    for (const deck of decks) {
      const state = await loadDeckState(deck.id);
      if (state) {
        states[deck.id] = state;
      }
      const arch = await getArchivedResult(deck.id);
      archived[deck.id] = !!arch;
    }
    setDeckStates(states);
    setArchivedResults(archived);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadAllStates();
    }, [loadAllStates])
  );

  const handleDeckPress = async (deckId: string) => {
    try {
      await markDeckStarted(deckId);
      const metrics = await loadMetrics();
      const otherDeck = decks.find((d) => d.id !== deckId);
      if (otherDeck && metrics.deckCompletions[otherDeck.id] > 0) {
        await recordCrossDeckEngagement();
      }
      await recordStart(deckId);
      navigation.navigate('Card', { deckId });
    } catch (error) {
      console.error('Failed to handle deck press:', error);
      navigation.navigate('Card', { deckId });
    }
  };

  const handleRefazer = async (deckId: string) => {
    Alert.alert(
      'Refazer avaliação',
      'Isso vai arquivar o resultado anterior e começar uma nova avaliação. Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Refazer',
          style: 'destructive',
          onPress: async () => {
            const deck = getDeckById(deckId);
            if (!deck) return;
            const flaggedCards = Object.values(deckStates[deckId]?.answers || {})
              .filter((a) => a.response === 'preciso-melhorar')
              .map((a) => a.cardId);
            await archiveResult(deckId, flaggedCards);
            await loadAllStates();
          },
        },
      ]
    );
  };

  const getProgress = (deckId: string) => {
    const state = deckStates[deckId];
    if (!state) return { answered: 0, total: 0, percent: 0 };
    const deck = getDeckById(deckId);
    const total = deck?.cards.length || 0;
    const answered = Object.keys(state.answers).length;
    const percent = total > 0 ? Math.round((answered / total) * 100) : 0;
    return { answered, total, percent };
  };

  const isCompleted = (deckId: string) => {
    const state = deckStates[deckId];
    if (!state) return false;
    const deck = getDeckById(deckId);
    if (!deck) return false;
    return Object.keys(state.answers).length >= deck.cards.length;
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Gap Assessment</Text>
        <Text style={styles.subtitle}>Diagnóstico de portfólio e currículo</Text>
      </View>

      <View style={styles.deckList}>
        {decks.map((deck) => {
          const progress = getProgress(deck.id);
          const completed = isCompleted(deck.id);
          const hasArchived = archivedResults[deck.id];

          return (
            <View key={deck.id} style={styles.deckCard}>
              <TouchableOpacity
                style={styles.deckMain}
                onPress={() => handleDeckPress(deck.id)}
                activeOpacity={0.7}
              >
                <View style={styles.deckInfo}>
                  <Text style={styles.deckTitle}>{deck.title}</Text>
                  <Text style={styles.deckCount}>
                    {completed
                      ? `${progress.percent}% verificado ✅`
                      : `${progress.answered}/${progress.total} verificados`}
                  </Text>
                </View>
                <Text style={styles.deckArrow}>→</Text>
              </TouchableOpacity>

              {completed && (
                <TouchableOpacity
                  style={styles.refazerButton}
                  onPress={() => handleRefazer(deck.id)}
                >
                  <Text style={styles.refazerText}>
                    {hasArchived ? 'Ver resultado anterior' : 'Refazer'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Sem login. Sem cloud. Dados locais apenas.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  content: {
    padding: 24,
    paddingTop: 60,
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
  },
  deckList: {
    gap: 16,
  },
  deckCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  deckMain: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  deckInfo: {
    flex: 1,
  },
  deckTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  deckCount: {
    fontSize: 14,
    color: '#888',
  },
  deckArrow: {
    fontSize: 20,
    color: '#CCC',
  },
  refazerButton: {
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    padding: 14,
    alignItems: 'center',
  },
  refazerText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  footer: {
    marginTop: 40,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#AAA',
  },
});
