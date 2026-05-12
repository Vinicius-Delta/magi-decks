import React, { useState, useCallback, useContext, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Alert,
  AccessibilityInfo,
  Platform,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
  withSequence,
  interpolate,
  Extrapolation,
  runOnJS,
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
import { ShaderBackground } from '../components/ShaderBackground';
import {
  COLORS,
  FONT_WEIGHT,
  RADII,
  SPACING,
  TYPE_SCALE,
  ZERO_INSETS,
  FONT_FAMILIES,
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
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const [backgroundScaleTarget, setBackgroundScaleTarget] = useState(1.06);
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

  useEffect(() => {
    let isMounted = true;

    if (typeof AccessibilityInfo.isReduceMotionEnabled === 'function') {
      AccessibilityInfo.isReduceMotionEnabled()
        .then((enabled) => {
          if (isMounted) {
            setIsReducedMotion(enabled);
          }
        })
        .catch(() => {
          if (isMounted) {
            setIsReducedMotion(false);
          }
        });
    }

    const subscription = typeof AccessibilityInfo.addEventListener === 'function'
      ? AccessibilityInfo.addEventListener('reduceMotionChanged', setIsReducedMotion)
      : null;

    return () => {
      isMounted = false;
      subscription?.remove?.();
    };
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

  const handleDeckPress = useCallback(
    async (deckId: string, index: number) => {
      if (isNavigating) return;
      setIsNavigating(true);

      const scale = index === 0 ? card1PressScale : card2PressScale;
      const opacity = index === 0 ? card1PressOpacity : card2PressOpacity;

      if (!isReducedMotion) {
        setBackgroundScaleTarget(0.985);
        scale.value = withTiming(0.96, { duration: 100, easing: Easing.out(Easing.quad) });
        opacity.value = withTiming(0.85, { duration: 100, easing: Easing.out(Easing.quad) });
      }

      setTimeout(async () => {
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
          setBackgroundScaleTarget(1);
          scale.value = withSpring(1, { stiffness: 300, damping: 28 });
          opacity.value = withTiming(1, { duration: 150 });
          setIsNavigating(false);
        }
      }, isReducedMotion ? 0 : 120);
    },
    [isNavigating, isReducedMotion, navigation]
  );

  const handleRefazer = useCallback(
    async (deckId: string, index: number) => {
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

              if (!isReducedMotion) {
                const scale = index === 0 ? card1PressScale : card2PressScale;
                scale.value = withSequence(
                  withTiming(0.97, { duration: 80 }),
                  withTiming(1.02, { duration: 100 }),
                  withSpring(1, { stiffness: 300, damping: 20 })
                );
              }

              setTimeout(async () => {
                try {
                  await archiveResult(deckId, flaggedCards);
                  await loadAllStates();
                } catch (error) {
                  console.error('Failed to reset deck:', error);
                  setLoadError('Nao foi possivel reiniciar esta avaliacao agora.');
                }
              }, isReducedMotion ? 0 : 250);
            },
          },
        ]
      );
    },
    [isReducedMotion, deckStates, loadAllStates]
  );

  const getProgress = useCallback((deckId: string) => {
    const deck = getDeckById(deckId);
    const total = deck?.cards.length || 0;
    const state = deckStates[deckId];
    if (!state) return { answered: 0, total, percent: 0, ratio: 0 };
    const answered = Object.keys(state.answers).length;
    const ratio = total > 0 ? answered / total : 0;
    const percent = total > 0 ? Math.round((answered / total) * 100) : 0;
    return { answered, total, percent, ratio };
  }, [deckStates]);

  const isCompleted = useCallback((deckId: string) => {
    const state = deckStates[deckId];
    if (!state) return false;
    const deck = getDeckById(deckId);
    if (!deck) return false;
    return Object.keys(state.answers).length >= deck.cards.length;
  }, [deckStates]);

  const hasLoadedOnce = useRef(false);

  const cardEnterProgress = useSharedValue(0);
  const card1PressScale = useSharedValue(1);
  const card1PressOpacity = useSharedValue(1);
  const card2PressScale = useSharedValue(1);
  const card2PressOpacity = useSharedValue(1);

  const scrollContentStyle = React.useMemo(
    () => ({
      paddingTop: Math.max(insets.top + SPACING.xl, SPACING.screen + SPACING.md),
      paddingBottom: insets.bottom + SPACING.section,
    }),
    [insets.top, insets.bottom]
  );

  useEffect(() => {
    if (!isLoading && !loadError && !hasLoadedOnce.current) {
      hasLoadedOnce.current = true;
      if (isReducedMotion) {
        cardEnterProgress.value = 1;
      } else {
        cardEnterProgress.value = withTiming(1, {
          duration: 500,
          easing: Easing.bezier(0.22, 1, 0.36, 1),
        });
      }
    }
  }, [isLoading, loadError, isReducedMotion]);

  useEffect(() => {
    if (isReducedMotion) {
      setBackgroundScaleTarget(1);
      return;
    }

    if (isLoading) {
      setBackgroundScaleTarget(1.06);
      return;
    }

    if (loadError) {
      setBackgroundScaleTarget(1.02);
      return;
    }

    setBackgroundScaleTarget(1);
  }, [isLoading, isReducedMotion, loadError]);

  const card1Style = useAnimatedStyle(() => ({
    opacity: card1PressOpacity.value * interpolate(cardEnterProgress.value, [0, 0.55], [0, 1], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(cardEnterProgress.value, [0, 0.55], [28, 0], Extrapolation.CLAMP) },
      { rotate: `${interpolate(cardEnterProgress.value, [0, 0.55], [-1.5, 0], Extrapolation.CLAMP)}deg` },
      { scale: card1PressScale.value },
    ],
  }));
  const card2Style = useAnimatedStyle(() => ({
    opacity: card2PressOpacity.value * interpolate(cardEnterProgress.value, [0.12, 0.65], [0, 1], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(cardEnterProgress.value, [0.12, 0.65], [18, 0], Extrapolation.CLAMP) },
      { rotate: `${interpolate(cardEnterProgress.value, [0.12, 0.65], [1.2, 0], Extrapolation.CLAMP)}deg` },
      { scale: card2PressScale.value },
    ],
  }));
  const screenTransitionStyle = useAnimatedStyle(() => ({
    opacity: screenOpacity.value,
    transform: [{ translateX: screenTranslateX.value }],
  }));

  useFocusEffect(
    useCallback(() => {
      card1PressScale.value = withSpring(1, { stiffness: 300, damping: 28 });
      card1PressOpacity.value = withTiming(1, { duration: 150 });
      card2PressScale.value = withSpring(1, { stiffness: 300, damping: 28 });
      card2PressOpacity.value = withTiming(1, { duration: 150 });
      setBackgroundScaleTarget(isReducedMotion ? 1 : 1.02);
      setIsNavigating(false);
    }, [card1PressScale, card1PressOpacity, card2PressScale, card2PressOpacity, isReducedMotion])
  );

  if (isLoading) {
    return (
      <View style={styles.screen}>
        <ShaderBackground
          targetScale={backgroundScaleTarget}
          isReducedMotion={isReducedMotion}
        />
        <LoadingPlaceholder variant="home" style={styles.loadingPlaceholder} />
      </View>
    );
  }

  if (loadError) {
    return (
      <View style={styles.screen}>
        <ShaderBackground
          targetScale={backgroundScaleTarget}
          isReducedMotion={isReducedMotion}
        />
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
      </View>
    );
  }

  return (
    <Animated.View style={[styles.screen, screenTransitionStyle]}>
      <ShaderBackground
        targetScale={backgroundScaleTarget}
        isReducedMotion={isReducedMotion}
      />
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.content, scrollContentStyle]}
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
            const isDarkCard = !completed && index === 0;
            const cardSurfaceStyle = completed
              ? styles.deckCardCompleted
              : index === 0
                ? styles.deckCardDark
                : styles.deckCardMuted;

            return (
              <Animated.View
                key={deck.id}
                style={[styles.deckCard, cardSurfaceStyle, cardAnimStyle]}
              >
                <Pressable
                  style={({ pressed }) => [
                    styles.deckMain,
                    pressed && styles.deckMainPressed,
                  ]}
                  onPress={() => handleDeckPress(deck.id, index)}
                  disabled={isNavigating}
                  hitSlop={12}
                  accessibilityRole="button"
                  accessibilityLabel={`Abrir deck ${deck.title}`}
                  accessibilityHint={completed
                    ? `Deck concluido com ${progress.percent}% verificado. Toque para revisar ou retomar.`
                    : `${progress.answered} de ${progress.total} itens respondidos.`}
                >
                  <View style={styles.deckTopRow}>
                    <Text style={[styles.deckTitle, isDarkCard ? styles.deckTitleInverse : styles.deckTitleDark]}>
                      {deck.title}
                    </Text>
                    {completed && (
                      <View style={styles.verifiedPill}>
                        <Text style={styles.verifiedPillText}>Verificado</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.deckSpacer} />
                  <View style={styles.deckBottomRow}>
                    <Text style={[styles.deckCount, isDarkCard ? styles.deckCountInverse : styles.deckCountDark]}>
                      {completed
                        ? `${progress.percent}% verificado`
                        : `${progress.answered}/${progress.total} verificados`}
                    </Text>
                    <Text style={[styles.deckIndex, isDarkCard ? styles.deckIndexInverse : styles.deckIndexDark]}>
                      {String(index + 1).padStart(2, '0')}
                    </Text>
                  </View>
                </Pressable>

                {completed && (
                  <Pressable
                    style={({ pressed }) => [styles.refazerButton, pressed && styles.deckMainPressed]}
                    onPress={() => handleRefazer(deck.id, index)}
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
    backgroundColor: 'transparent',
  },
  errorState: {
    flex: 1,
    backgroundColor: 'transparent',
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
  loadingPlaceholder: {
    backgroundColor: 'transparent',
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
    backgroundColor: withAlpha(COLORS.heavyRule, 0.18),
  },
  headerPreface: {
    fontSize: TYPE_SCALE.label,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.semibold,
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
  deckCardDark: {
    backgroundColor: COLORS.darkSurface,
    borderColor: COLORS.heavyRule,
  },
  deckCardMuted: {
    backgroundColor: COLORS.mutedSurface,
    borderColor: COLORS.hairline,
  },
  deckCardCompleted: {
    backgroundColor: COLORS.successSurface,
    borderColor: withAlpha(COLORS.successFill, 0.45),
  },
  deckMain: {
    flexDirection: 'column',
    paddingHorizontal: SPACING.xxl,
    paddingVertical: SPACING.xxl,
    minHeight: 160,
  },
  deckMainPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  deckTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  deckSpacer: {
    flex: 1,
  },
  deckBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  deckTitle: {
    flex: 1,
    fontSize: TYPE_SCALE.title,
    lineHeight: 34,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: -0.8,
  },
  deckTitleInverse: {
    color: COLORS.inverseText,
  },
  deckTitleDark: {
    color: COLORS.ink,
  },
  verifiedPill: {
    backgroundColor: withAlpha(COLORS.successFill, 0.18),
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: withAlpha(COLORS.successFill, 0.35),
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
  deckCount: {
    fontSize: TYPE_SCALE.sm,
    fontWeight: FONT_WEIGHT.medium,
    letterSpacing: 0.2,
    fontFamily: FONT_FAMILIES.medium,
  },
  deckCountInverse: {
    color: withAlpha(COLORS.inverseText, 0.6),
  },
  deckCountDark: {
    color: COLORS.textMuted,
  },
  deckIndex: {
    fontSize: TYPE_SCALE.label,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 0.4,
  },
  deckIndexInverse: {
    color: withAlpha(COLORS.inverseText, 0.35),
  },
  deckIndexDark: {
    color: COLORS.textMuted,
  },
  refazerButton: {
    backgroundColor: COLORS.successSurface,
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
