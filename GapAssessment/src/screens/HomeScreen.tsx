import React, { useState, useCallback, useContext, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Alert,
  type DimensionValue,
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
import {
  COLORS,
  FONT_WEIGHT,
  RADII,
  SPACING,
  TYPE_SCALE,
  ZERO_INSETS,
  FONT_FAMILIES,
  PROGRESS_BAR,
} from '../theme/tokens';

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
    if (!state) return { answered: 0, total, percent: 0, ratio: 0 };
    const answered = Object.keys(state.answers).length;
    const ratio = total > 0 ? answered / total : 0;
    const percent = total > 0 ? Math.round((answered / total) * 100) : 0;
    return { answered, total, percent, ratio };
  };

  const isCompleted = (deckId: string) => {
    const state = deckStates[deckId];
    if (!state) return false;
    const deck = getDeckById(deckId);
    if (!deck) return false;
    return Object.keys(state.answers).length >= deck.cards.length;
  };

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
          <Text style={styles.title}>Baltazar</Text>
          <Text style={styles.headerPreface}>Diagnóstico rápido de currículo e portfólio</Text>
          <View style={styles.headerRule} />
        </View>

        <View style={styles.deckList}>
          {decks.map((deck, index) => {
            const progress = getProgress(deck.id);
            const completed = isCompleted(deck.id);
            const hasArchived = archivedResults[deck.id];
            const cardAnimStyle = index === 0 ? card1Style : card2Style;
            const progressWidth: DimensionValue = progress.answered > 0
              ? `${Math.max(progress.ratio * 100, 6)}%`
              : '0%';

            return (
              <Animated.View
                key={deck.id}
                style={[styles.deckCard, completed ? styles.deckCardCompleted : styles.deckCardLight, cardAnimStyle]}
              >
                {completed && (
                  <LinearGradient
                    colors={[withAlpha(COLORS.successFill, 0.72), COLORS.successSurface]}
                    locations={[0, 1]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.completedEdge}
                  />
                )}
                <Pressable
                  style={({ pressed }) => [
                    styles.deckMain,
                    completed ? styles.deckMainCompleted : styles.deckMainDefault,
                    pressed && styles.deckMainPressed,
                  ]}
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
                    <View
                      accessible
                      accessibilityRole="progressbar"
                      accessibilityLabel={`Progresso do deck ${deck.title}`}
                      accessibilityValue={{ min: 0, max: progress.total || 1, now: progress.answered }}
                      style={[
                        styles.deckProgressTrack,
                        completed ? styles.deckProgressTrackCompleted : styles.deckProgressTrackActive,
                      ]}
                    >
                      <View
                        style={[
                          styles.deckProgressFill,
                          completed ? styles.deckProgressFillCompleted : styles.deckProgressFillActive,
                          { width: progressWidth },
                        ]}
                      />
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

        <View style={styles.supportBlock}>
          <Text style={styles.supportText}>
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
    backgroundColor: COLORS.canvas,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  errorState: {
    flex: 1,
    backgroundColor: COLORS.canvas,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.block,
  },
  errorTitle: {
    fontSize: TYPE_SCALE.headline,
    lineHeight: 36,
    letterSpacing: -1,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginBottom: SPACING.sm,
    textAlign: 'center',
    fontFamily: FONT_FAMILIES.bold,
  },
  errorText: {
    fontSize: TYPE_SCALE.body,
    fontWeight: FONT_WEIGHT.regular,
    color: COLORS.textMuted,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: SPACING.xl,
    fontFamily: FONT_FAMILIES.regular,
  },
  retryButton: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    paddingHorizontal: SPACING.inset,
    paddingVertical: SPACING.md,
    minHeight: 48,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  retryButtonPressed: {
    opacity: 0.88,
  },
  retryButtonText: {
    color: COLORS.text,
    fontSize: TYPE_SCALE.label,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: 0.6,
    fontFamily: FONT_FAMILIES.bold,
  },
  content: {
    paddingHorizontal: SPACING.screen,
  },
  header: {
    marginBottom: SPACING.block,
    gap: SPACING.md,
  },
  title: {
    fontSize: TYPE_SCALE.display,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: -1.8,
    lineHeight: 54,
  },
  headerRule: {
    height: 1,
    backgroundColor: COLORS.borderSoft,
  },
  headerPreface: {
    fontSize: TYPE_SCALE.label,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 0.6,
  },
  deckList: {
    gap: SPACING.lg,
  },
  deckCard: {
    borderRadius: RADII.xl,
    overflow: 'hidden',
    borderWidth: 1,
  },
  deckCardLight: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.borderSoft,
  },
  deckCardCompleted: {
    backgroundColor: COLORS.paperBurn,
    borderColor: withAlpha(COLORS.successFill, 0.45),
  },
  completedEdge: {
    height: 3,
  },
  deckMain: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.inset,
    minHeight: 110,
    gap: SPACING.lg,
  },
  deckMainDefault: {
    backgroundColor: COLORS.surface,
  },
  deckMainCompleted: {
    backgroundColor: COLORS.paperBurn,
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
    marginBottom: SPACING.xxs,
  },
  deckTitle: {
    flex: 1,
    fontSize: TYPE_SCALE.title,
    lineHeight: 34,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
  },
  deckTitleLight: {
    color: COLORS.ink,
  },
  deckTitleCompleted: {
    color: COLORS.ink,
  },
  verifiedPill: {
    backgroundColor: COLORS.paperBurn,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.successFill,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  verifiedPillText: {
    fontSize: TYPE_SCALE.label,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.emberGlow,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 0.6,
  },
  deckMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.sm,
  },
  deckCount: {
    fontSize: TYPE_SCALE.label,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: 0.6,
    fontFamily: FONT_FAMILIES.bold,
  },
  deckCountLight: {
    color: COLORS.ink,
  },
  deckCountCompleted: {
    color: COLORS.emberGlow,
  },
  deckProgressTrack: {
    height: PROGRESS_BAR.height + 2,
    borderRadius: PROGRESS_BAR.borderRadius + 2,
    overflow: 'hidden',
    borderWidth: 1,
  },
  deckProgressTrackActive: {
    backgroundColor: COLORS.paperSinged,
    borderColor: COLORS.borderSoft,
  },
  deckProgressTrackCompleted: {
    backgroundColor: withAlpha(COLORS.successFill, 0.1),
    borderColor: withAlpha(COLORS.successFill, 0.18),
  },
  deckProgressFill: {
    height: '100%',
    borderRadius: PROGRESS_BAR.borderRadius + 2,
  },
  deckProgressFillActive: {
    backgroundColor: COLORS.ember,
  },
  deckProgressFillCompleted: {
    backgroundColor: COLORS.successFill,
  },
  deckIndex: {
    fontSize: TYPE_SCALE.title,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
    lineHeight: 34,
    minWidth: 34,
    textAlign: 'center',
  },
  deckIndexDefault: {
    color: COLORS.textSecondary,
  },
  deckIndexCompleted: {
    color: COLORS.emberGlow,
  },
  refazerButton: {
    backgroundColor: COLORS.paperBurn,
    borderTopWidth: 1,
    borderTopColor: withAlpha(COLORS.successFill, 0.18),
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
  },
  refazerText: {
    fontSize: TYPE_SCALE.label,
    color: COLORS.emberGlow,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 0.6,
  },
  supportBlock: {
    marginTop: SPACING.xxl,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    borderRadius: RADII.xl,
    backgroundColor: COLORS.surface,
  },
  supportText: {
    fontSize: TYPE_SCALE.body,
    fontWeight: FONT_WEIGHT.regular,
    color: COLORS.textSecondary,
    lineHeight: 22,
    fontFamily: FONT_FAMILIES.regular,
    textAlign: 'center',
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
    fontSize: TYPE_SCALE.body,
    fontWeight: FONT_WEIGHT.regular,
    color: COLORS.bodySlate,
    lineHeight: 22,
    fontFamily: FONT_FAMILIES.regular,
    textAlign: 'center',
  },
});
