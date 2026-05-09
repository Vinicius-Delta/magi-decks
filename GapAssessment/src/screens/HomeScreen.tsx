import React, { useEffect, useState, useCallback, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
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
import { LoadingPlaceholder } from '../components/LoadingPlaceholder';
import { SHADOWS } from '../theme/shadows';
import { COLORS, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE, ZERO_INSETS } from '../theme/tokens';

export function HomeScreen({ navigation }: HomeScreenProps) {
  const insets = useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;
  const [deckStates, setDeckStates] = useState<Record<string, DeckState>>({});
  const [archivedResults, setArchivedResults] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadAllStates = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const deckEntries = await Promise.all(
        decks.map(async (deck) => {
          const [state, archivedResult] = await Promise.all([
            loadDeckState(deck.id),
            getArchivedResult(deck.id),
          ]);

          return {
            deckId: deck.id,
            state,
            hasArchived: !!archivedResult,
          };
        })
      );

      const states = Object.fromEntries(
        deckEntries
          .filter((entry): entry is typeof entry & { state: DeckState } => !!entry.state)
          .map((entry) => [entry.deckId, entry.state])
      );

      const archived = Object.fromEntries(
        deckEntries.map((entry) => [entry.deckId, entry.hasArchived])
      );

      setDeckStates(states);
      setArchivedResults(archived);
    } catch (error) {
      console.error('Failed to load home screen state:', error);
      setLoadError('Nao foi possivel carregar seu progresso agora.');
    } finally {
      setIsLoading(false);
    }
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
      setLoadError('Nao foi possivel abrir este deck agora. Tente novamente.');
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
            try {
              await archiveResult(deckId, flaggedCards);
              await loadAllStates();
            } catch (error) {
              console.error('Failed to reset deck:', error);
              setLoadError('Nao foi possivel reiniciar esta avaliacao agora.');
            }
          },
        },
      ]
    );
  };

  const getProgress = (deckId: string) => {
    const deck = getDeckById(deckId);
    const total = deck?.cards.length || 0;
    const state = deckStates[deckId];
    if (!state) return { answered: 0, total, percent: 0 };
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

  if (isLoading) {
    return <LoadingPlaceholder variant="home" />;
  }

  if (loadError) {
    return (
      <View style={styles.errorState}>
        <Text style={styles.errorTitle}>Algo saiu do esperado</Text>
        <Text style={styles.errorText}>{loadError}</Text>
        <Pressable
          onPress={loadAllStates}
          style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Tentar carregar os decks novamente"
        >
          <Text style={styles.retryButtonText}>Tentar novamente</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: Math.max(insets.top + SPACING.xxl, 60),
          paddingBottom: insets.bottom + SPACING.section,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.kicker}>PRE-VOO DOS SEUS MATERIAIS</Text>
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
              <Pressable
                style={({ pressed }) => [styles.deckMain, pressed && styles.pressed]}
                onPress={() => handleDeckPress(deck.id)}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel={`Abrir deck ${deck.title}`}
                accessibilityHint={completed
                  ? `Deck concluido com ${progress.percent}% verificado. Toque para revisar ou retomar.`
                  : `${progress.answered} de ${progress.total} itens respondidos.`}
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
              </Pressable>

              {!completed && progress.answered > 0 && (
                <View style={styles.progressBarTrack}>
                  <View
                    style={[
                      styles.progressBarFill,
                      { width: `${progress.percent}%` as `${number}%` },
                    ]}
                  />
                </View>
              )}

              {completed && (
                <Pressable
                  style={({ pressed }) => [styles.refazerButton, pressed && styles.pressed]}
                  onPress={() => handleRefazer(deck.id)}
                  hitSlop={12}
                  accessibilityRole="button"
                  accessibilityLabel={`Reiniciar deck ${deck.title}`}
                  accessibilityHint="Arquiva o resultado anterior e comeca uma nova avaliacao."
                >
                  <Text style={styles.refazerText}>
                    {hasArchived ? 'Ver resultado anterior' : 'Refazer'}
                  </Text>
                </Pressable>
              )}
            </View>
          );
        })}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Sem login, sem cloud. Seus dados ficam apenas neste aparelho e somem se o app for desinstalado.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  errorState: {
    flex: 1,
    backgroundColor: COLORS.canvas,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xxxl,
  },
  errorTitle: {
    fontSize: TYPE_SCALE.section,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  errorText: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.textMuted,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.pill,
    paddingHorizontal: 18,
    paddingVertical: SPACING.md,
    minHeight: 48,
    justifyContent: 'center',
  },
  retryButtonText: {
    color: COLORS.surface,
    fontSize: TYPE_SCALE.base,
    fontWeight: FONT_WEIGHT.semibold,
  },
  content: {
    paddingHorizontal: SPACING.screen,
  },
  header: {
    marginBottom: SPACING.xxxl,
    gap: SPACING.sm,
  },
  kicker: {
    fontSize: TYPE_SCALE.xs,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
    letterSpacing: 0.8,
  },
  title: {
    fontSize: TYPE_SCALE.hero,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },
  subtitle: {
    fontSize: TYPE_SCALE.body,
    color: COLORS.textMuted,
  },
  deckList: {
    gap: SPACING.lg,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  deckCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    overflow: 'hidden',
    ...SHADOWS.deck,
  },
  deckMain: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.xl,
    minHeight: 72,
  },
  deckInfo: {
    flex: 1,
  },
  deckTitle: {
    fontSize: TYPE_SCALE.title,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  deckCount: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.textSecondary,
  },
  deckArrow: {
    fontSize: TYPE_SCALE.headline,
    color: COLORS.textSecondary,
  },
  progressBarTrack: {
    height: 3,
    backgroundColor: COLORS.hairline,
    marginHorizontal: SPACING.xl,
  },
  progressBarFill: {
    height: 3,
    backgroundColor: COLORS.primary,
    borderRadius: RADII.pill,
  },
  refazerButton: {
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  refazerText: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.primary,
    fontWeight: FONT_WEIGHT.medium,
  },
  footer: {
    marginTop: SPACING.section,
    alignItems: 'center',
  },
  footerText: {
    fontSize: TYPE_SCALE.sm,
    color: COLORS.textSecondary,
    lineHeight: 18,
    textAlign: 'center',
  },
});
