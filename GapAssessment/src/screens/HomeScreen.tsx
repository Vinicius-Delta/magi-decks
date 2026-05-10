import React, { useState, useCallback, useContext, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import type { HomeScreenProps } from '../navigation/types';
import { decks, getDeckById } from '../data/decks';
import type { DeckState } from '../types';
import {
  loadDeckState,
  archiveResult,
  markDeckStarted,
  getArchivedResult,
} from '../storage/deckStorage';
import { recordStart, recordCrossDeckEngagement, loadMetrics } from '../storage/metricsStorage';
import { LoadingPlaceholder } from '../components/LoadingPlaceholder';
import { COLORS, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE, ZERO_INSETS, FONT_FAMILIES } from '../theme/tokens';

function withAlpha(hex: string, alpha: number) {
  const normalized = hex.replace('#', '');
  const value = normalized.length === 3
    ? normalized.split('').map((char) => `${char}${char}`).join('')
    : normalized;
  const red = Number.parseInt(value.slice(0, 2), 16);
  const green = Number.parseInt(value.slice(2, 4), 16);
  const blue = Number.parseInt(value.slice(4, 6), 16);

  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

export function HomeScreen({ navigation }: HomeScreenProps) {
  const insets = useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;
  const [deckStates, setDeckStates] = useState<Record<string, DeckState>>({});
  const [archivedResults, setArchivedResults] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const screenOpacity = useSharedValue(1);
  const screenTranslateX = useSharedValue(0);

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

      if (hasLoadedOnce.current) {
        screenOpacity.value = 0;
        screenTranslateX.value = -16;
        screenOpacity.value = withTiming(1, {
          duration: 220,
          easing: Easing.bezier(0.22, 1, 0.36, 1),
        });
        screenTranslateX.value = withTiming(0, {
          duration: 220,
          easing: Easing.bezier(0.22, 1, 0.36, 1),
        });
      }
    }, [loadAllStates, screenOpacity, screenTranslateX])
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

  const completedDeckCount = decks.filter((deck) => isCompleted(deck.id)).length;
  const hasLoadedOnce = useRef(false);

  const card1Opacity = useSharedValue(0);
  const card1Y = useSharedValue(8);
  const card2Opacity = useSharedValue(0);
  const card2Y = useSharedValue(8);

  useEffect(() => {
    if (!isLoading && !loadError && !hasLoadedOnce.current) {
      hasLoadedOnce.current = true;
      card1Opacity.value = withTiming(1, { duration: 200, easing: Easing.out(Easing.quad) });
      card1Y.value = withTiming(0, { duration: 200, easing: Easing.out(Easing.quad) });
      card2Opacity.value = withDelay(150, withTiming(1, { duration: 200, easing: Easing.out(Easing.quad) }));
      card2Y.value = withDelay(150, withTiming(0, { duration: 200, easing: Easing.out(Easing.quad) }));
    }
  }, [isLoading, loadError]);

  const card1Style = useAnimatedStyle(() => ({
    opacity: card1Opacity.value,
    transform: [{ translateY: card1Y.value }],
  }));
  const card2Style = useAnimatedStyle(() => ({
    opacity: card2Opacity.value,
    transform: [{ translateY: card2Y.value }],
  }));
  const screenTransitionStyle = useAnimatedStyle(() => ({
    opacity: screenOpacity.value,
    transform: [{ translateX: screenTranslateX.value }],
  }));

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
          style={({ pressed }) => [styles.retryButton, pressed && styles.retryButtonPressed]}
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
    <Animated.View style={[styles.screen, screenTransitionStyle]}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Math.max(insets.top + SPACING.xl, SPACING.screen + SPACING.md),
            paddingBottom: insets.bottom + SPACING.section,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.titleBlock}>
            <Text style={styles.title}>Baltazar</Text>
          </View>
          <View style={styles.headerCounter}>
            <Text style={styles.headerCounterNumber}>
              {String(completedDeckCount).padStart(2, '0')}
            </Text>
            <Text style={styles.headerCounterSlash}>/</Text>
            <Text style={styles.headerCounterTotal}>
              {String(decks.length).padStart(2, '0')}
            </Text>
          </View>
        </View>
        <View style={styles.headerRule} />
        <Text style={styles.subtitle}>Portfólio e currículo, local, direto e sem ruído.</Text>
        </View>

        <View style={styles.deckList}>
          {decks.map((deck, index) => {
            const progress = getProgress(deck.id);
            const completed = isCompleted(deck.id);
            const hasArchived = archivedResults[deck.id];
            const cardAnimStyle = index === 0 ? card1Style : card2Style;

            return (
              <Animated.View
                key={deck.id}
                style={[styles.deckCard, completed ? styles.deckCardCompleted : styles.deckCardLight, cardAnimStyle]}
              >
                {completed && (
                  <LinearGradient
                    colors={[withAlpha(COLORS.ember, 0.6), COLORS.surface]}
                    locations={[0, 1]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.completedEdge}
                  />
                )}
                <Pressable
                  style={({ pressed }) => [styles.deckMain, pressed && styles.deckMainPressed]}
                  onPress={() => handleDeckPress(deck.id)}
                  hitSlop={12}
                  accessibilityRole="button"
                  accessibilityLabel={`Abrir deck ${deck.title}`}
                  accessibilityHint={completed
                    ? `Deck concluido com ${progress.percent}% verificado. Toque para revisar ou retomar.`
                    : `${progress.answered} de ${progress.total} itens respondidos.`}
                >
                  <View style={styles.deckInfo}>
                    <View style={styles.deckTopRow}>
                      <Text style={[styles.deckTitle, completed ? styles.deckTitleCompleted : styles.deckTitleLight]}>
                        {deck.title}
                      </Text>
                      {completed && (
                        <View style={styles.verifiedPill}>
                          <Text style={styles.verifiedPillText}>Verificado</Text>
                        </View>
                      )}
                    </View>
                    <View style={styles.deckMetaRow}>
                      <Text style={[styles.deckCount, completed ? styles.deckCountCompleted : styles.deckCountLight]}>
                        {completed
                          ? `${progress.percent}% verificado`
                          : `${progress.answered}/${progress.total} verificados`}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.deckIndex, completed ? styles.deckIndexCompleted : styles.deckIndexDefault]}>
                    {String(index + 1).padStart(2, '0')}
                  </Text>
                </Pressable>

                {completed && (
                  <Pressable
                    style={({ pressed }) => [styles.refazerButton, pressed && styles.deckMainPressed]}
                    onPress={() => handleRefazer(deck.id)}
                    hitSlop={12}
                    accessibilityRole="button"
                    accessibilityLabel={`Reiniciar deck ${deck.title}`}
                    accessibilityHint="Arquiva o resultado anterior e comeca uma nova avaliacao."
                  >
                    <Text style={styles.refazerText}>
                      {hasArchived ? 'Ver resultado anterior' : 'Refazer avaliação'}
                    </Text>
                  </Pressable>
                )}
              </Animated.View>
            );
          })}
        </View>

        <View style={styles.footer}>
          <View style={styles.footerRule} />
          <Text style={styles.footerText}>
            Sem login, sem cloud. Seus dados ficam apenas neste aparelho e somem se o app for desinstalado.
          </Text>
        </View>
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  errorState: {
    flex: 1,
    backgroundColor: COLORS.canvas,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.block,
  },
  errorTitle: {
    fontSize: TYPE_SCALE.section,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginBottom: SPACING.sm,
    textAlign: 'center',
    fontFamily: FONT_FAMILIES.sansSerif,
  },
  errorText: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.textMuted,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: SPACING.xl,
    fontFamily: FONT_FAMILIES.sansSerif,
  },
  retryButton: {
    backgroundColor: 'transparent',
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.inset,
    paddingVertical: SPACING.md,
    minHeight: 48,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.ink,
  },
  retryButtonPressed: {
    opacity: 0.88,
  },
  retryButtonText: {
    color: COLORS.ink,
    fontSize: TYPE_SCALE.base,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.sansSerif,
  },
  content: {
    paddingHorizontal: SPACING.screen,
  },
  header: {
    marginBottom: SPACING.block,
    gap: SPACING.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  titleBlock: {
    flex: 1,
  },
  title: {
    fontSize: 50,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.serif,
    letterSpacing: -2,
    lineHeight: 50,
  },
  headerCounter: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 0,
  },
  headerCounterNumber: {
    fontSize: TYPE_SCALE.heroTitle,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.serif,
    letterSpacing: -1,
  },
  headerCounterSlash: {
    fontSize: TYPE_SCALE.title,
    fontWeight: FONT_WEIGHT.light,
    color: COLORS.textMuted,
    fontFamily: FONT_FAMILIES.sansSerif,
    marginHorizontal: 1,
  },
  headerCounterTotal: {
    fontSize: TYPE_SCALE.title,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.textMuted,
    fontFamily: FONT_FAMILIES.sansSerif,
  },
  headerRule: {
    height: 4,
    backgroundColor: COLORS.heavyRule,
  },
  subtitle: {
    fontSize: TYPE_SCALE.body,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.sansSerif,
    lineHeight: 21,
    letterSpacing: 0.3,
  },
  deckList: {
    gap: SPACING.dense,
  },
  deckCard: {
    borderRadius: RADII.md,
    overflow: 'hidden',
    borderWidth: 1,
  },
  deckCardLight: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.heavyRule,
  },
  deckCardCompleted: {
    backgroundColor: COLORS.paperBurn,
    borderColor: COLORS.paperSinged,
  },
  completedEdge: {
    height: 2,
  },
  deckMain: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: SPACING.inset,
    minHeight: 96,
    gap: SPACING.md,
  },
  deckMainPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  deckInfo: {
    flex: 1,
  },
  deckTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.md,
    marginBottom: SPACING.compact,
  },
  deckTitle: {
    flex: 1,
    fontSize: 28,
    lineHeight: 30,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.sansSerif,
  },
  deckTitleLight: {
    color: COLORS.ink,
  },
  deckTitleCompleted: {
    color: COLORS.emberGlow,
  },
  verifiedPill: {
    backgroundColor: COLORS.paperSinged,
    borderRadius: RADII.sm,
    borderWidth: 1,
    borderColor: COLORS.ember,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
  },
  verifiedPillText: {
    fontSize: TYPE_SCALE.xs,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.emberGlow,
    fontFamily: FONT_FAMILIES.sansSerif,
    letterSpacing: 0.5,
  },
  deckMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  deckCount: {
    fontSize: TYPE_SCALE.base,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.sansSerif,
  },
  deckCountLight: {
    color: COLORS.ink,
  },
  deckCountCompleted: {
    color: COLORS.emberGlow,
  },
  deckIndex: {
    fontSize: TYPE_SCALE.section,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.serif,
    minWidth: 36,
    textAlign: 'center',
  },
  deckIndexDefault: {
    color: COLORS.ink,
  },
  deckIndexCompleted: {
    color: COLORS.ember,
  },
  refazerButton: {
    backgroundColor: COLORS.paperBurn,
    borderTopWidth: 1,
    borderTopColor: COLORS.singed,
    paddingHorizontal: SPACING.inset,
    paddingVertical: SPACING.md,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
  },
  refazerText: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.emberGlow,
    fontWeight: FONT_WEIGHT.medium,
    fontFamily: FONT_FAMILIES.sansSerif,
  },
  footer: {
    marginTop: SPACING.xxxl,
    paddingBottom: SPACING.sm,
  },
  footerRule: {
    height: 2,
    backgroundColor: COLORS.heavyRule,
    marginBottom: SPACING.lg,
  },
  footerText: {
    fontSize: TYPE_SCALE.base,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.bodySlate,
    lineHeight: 20,
    fontFamily: FONT_FAMILIES.sansSerif,
    textAlign: 'center',
  },
});
