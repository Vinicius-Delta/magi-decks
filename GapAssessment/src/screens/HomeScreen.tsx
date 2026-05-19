import React, { useState, useCallback, useContext, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  AccessibilityInfo,
  Platform,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  interpolate,
  Extrapolation,
  Easing,
} from 'react-native-reanimated';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import type { HomeScreenProps } from '../navigation/types';
import { decks, getDeckById } from '../data/decks';
import type { DeckState } from '../types';
import { loadDeckState, markDeckStarted } from '../storage/deckStorage';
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
} from '../theme/tokens';

const WEB_HOME_CONTENT_FRAME = Platform.OS === 'web' && typeof document !== 'undefined'
  ? ({
      width: 'calc(100vw - 48px)',
      maxWidth: 432,
    } as any)
  : null;
const WEB_STRETCH_CARD = Platform.OS === 'web' && typeof document !== 'undefined'
  ? ({
      width: '100%',
      minWidth: 0,
    } as any)
  : null;
const WEB_SHRINK_FLEX_CHILD = Platform.OS === 'web' && typeof document !== 'undefined'
  ? ({
      minWidth: 0,
    } as any)
  : null;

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

const BREATH_EASE = Easing.bezier(0.16, 1, 0.3, 1);



export function HomeScreen({ navigation, route }: HomeScreenProps) {
  const insets = useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;
  const [deckStates, setDeckStates] = useState<Record<string, DeckState>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const screenOpacity = useSharedValue(1);
  const screenTranslateX = useSharedValue(0);
  const screenTranslateY = useSharedValue(0);
  const headerEnterProgress = useSharedValue(1);
  const headerAccentOpacity = useSharedValue(0);
  const titleEnterProgress = useSharedValue(0);
  const prefaceEnterProgress = useSharedValue(0);
  const menuEnterProgress = useSharedValue(0);
  const ruleEnterProgress = useSharedValue(0);
  const hasLoadedOnce = useRef(false);
  const hasConsumedFirstRunEntry = useRef(false);
  const cardEnterDelayTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cardEnterProgress = useSharedValue(0);
  const card1PressScale = useSharedValue(1);
  const card1PressOpacity = useSharedValue(1);
  const card2PressScale = useSharedValue(1);
  const card2PressOpacity = useSharedValue(1);

  const loadAllStates = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const deckEntries = await Promise.all(
        decks.map(async (deck) => {
          const state = await loadDeckState(deck.id);

          return {
            deckId: deck.id,
            state,
          };
        })
      );

      const states = Object.fromEntries(
        deckEntries
          .filter((entry): entry is typeof entry & { state: DeckState } => !!entry.state)
          .map((entry) => [entry.deckId, entry.state])
      );

      setDeckStates(states);
    } catch (error) {
      console.error('Failed to load home screen state:', error);
      setLoadError('Não foi possível carregar seu progresso agora.');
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

      const isFirstRunEntry =
        route.params?.entry === 'onboarding-first-run' && !hasConsumedFirstRunEntry.current;

      if (isFirstRunEntry) {
        hasConsumedFirstRunEntry.current = true;
        screenOpacity.value = 0;
        screenTranslateX.value = 0;
        screenTranslateY.value = isReducedMotion ? 0 : 14;
        headerEnterProgress.value = isReducedMotion ? 1 : 0;
        headerAccentOpacity.value = isReducedMotion ? 0 : 0.9;
        titleEnterProgress.value = isReducedMotion ? 1 : 0;
        prefaceEnterProgress.value = isReducedMotion ? 1 : 0;
        menuEnterProgress.value = isReducedMotion ? 1 : 0;
        ruleEnterProgress.value = isReducedMotion ? 1 : 0;
        screenOpacity.value = withTiming(1, {
          duration: isReducedMotion ? 120 : 620,
          easing: BREATH_EASE,
        });
        screenTranslateY.value = withTiming(0, {
          duration: isReducedMotion ? 120 : 700,
          easing: BREATH_EASE,
        });
        headerAccentOpacity.value = withTiming(0, {
          duration: isReducedMotion ? 120 : 1100,
          easing: BREATH_EASE,
        });
        headerEnterProgress.value = withTiming(1, {
          duration: isReducedMotion ? 120 : 760,
          easing: BREATH_EASE,
        });
        titleEnterProgress.value = withDelay(
          isReducedMotion ? 0 : 120,
          withTiming(1, { duration: isReducedMotion ? 120 : 480, easing: BREATH_EASE })
        );
        menuEnterProgress.value = withDelay(
          isReducedMotion ? 0 : 180,
          withTiming(1, { duration: isReducedMotion ? 120 : 360, easing: BREATH_EASE })
        );
        prefaceEnterProgress.value = withDelay(
          isReducedMotion ? 0 : 220,
          withTiming(1, { duration: isReducedMotion ? 120 : 440, easing: BREATH_EASE })
        );
        ruleEnterProgress.value = withDelay(
          isReducedMotion ? 0 : 320,
          withTiming(1, { duration: isReducedMotion ? 120 : 500, easing: BREATH_EASE })
        );
      } else if (hasLoadedOnce.current) {
        screenOpacity.value = 0;
        screenTranslateX.value = isReducedMotion ? 0 : -14;
        screenTranslateY.value = 0;
        headerEnterProgress.value = 1;
        headerAccentOpacity.value = 0;

        const delay = isReducedMotion ? 0 : 120;

        titleEnterProgress.value = 1;
        prefaceEnterProgress.value = 1;
        menuEnterProgress.value = 1;
        ruleEnterProgress.value = 1;

        screenOpacity.value = withDelay(
          delay,
          withTiming(1, {
            duration: isReducedMotion ? 120 : 280,
            easing: BREATH_EASE,
          })
        );
        screenTranslateX.value = withDelay(
          delay,
          withTiming(0, {
            duration: isReducedMotion ? 120 : 320,
            easing: BREATH_EASE,
          })
        );
      }
    }, [
      headerAccentOpacity,
      isReducedMotion,
      loadAllStates,
      route.params?.entry,
      screenOpacity,
      screenTranslateX,
      screenTranslateY,
    ])
  );

  const getProgress = useCallback((deckId: string) => {
    const deck = getDeckById(deckId);
    const total = deck?.cards.length ?? 0;
    const answered = Object.keys(deckStates[deckId]?.answers ?? {}).length;

    return { answered, total };
  }, [deckStates]);

  const isCompleted = useCallback((deckId: string) => {
    const deck = getDeckById(deckId);
    if (!deck) return false;

    return Object.keys(deckStates[deckId]?.answers ?? {}).length >= deck.cards.length;
  }, [deckStates]);

  const getActionLabel = useCallback((deckId: string) => {
    const progress = getProgress(deckId);

    if (progress.answered === 0) return 'Começar';
    if (progress.answered >= progress.total && progress.total > 0) return 'Ver resumo';
    return 'Continuar';
  }, [getProgress]);

  const handleDeckPress = useCallback(
    async (deckId: string, index: number) => {
      if (isNavigating) return;
      setIsNavigating(true);

      if (isCompleted(deckId)) {
        navigation.navigate('Review', { deckId });
        return;
      }

      const scale = index === 0 ? card1PressScale : card2PressScale;
      const opacity = index === 0 ? card1PressOpacity : card2PressOpacity;

      if (!isReducedMotion) {
        scale.value = withTiming(0.972, { duration: 170, easing: BREATH_EASE });
        opacity.value = withTiming(0.88, { duration: 170, easing: BREATH_EASE });
      }

      setTimeout(async () => {
        try {
          await markDeckStarted(deckId);
          const metrics = await loadMetrics();

          if (decks.some((deck) => deck.id !== deckId && metrics.deckCompletions[deck.id] > 0)) {
            await recordCrossDeckEngagement();
          }

          await recordStart(deckId);
          navigation.navigate('Card', { deckId });
        } catch (error) {
          console.error('Failed to handle deck press:', error);
          setLoadError('Não foi possível abrir este deck agora. Tente novamente.');
          scale.value = withSpring(1, { stiffness: 300, damping: 28 });
          opacity.value = withTiming(1, { duration: 220, easing: BREATH_EASE });
          setIsNavigating(false);
        }
      }, isReducedMotion ? 0 : 180);
    },
    [isCompleted, isNavigating, isReducedMotion, navigation, card1PressOpacity, card1PressScale, card2PressOpacity, card2PressScale]
  );

  const scrollContentStyle = React.useMemo(
    () => ({
      paddingTop: Math.max(insets.top + SPACING.xl, SPACING.screen + SPACING.md),
      paddingBottom: insets.bottom + SPACING.section,
    }),
    [insets.top, insets.bottom]
  );
  const menuOverlayFrameStyle = React.useMemo(
    () => [styles.menuOverlayFrame, WEB_HOME_CONTENT_FRAME, { top: scrollContentStyle.paddingTop }],
    [scrollContentStyle.paddingTop]
  );

  useEffect(() => {
    return () => {
      if (cardEnterDelayTimeoutRef.current) {
        clearTimeout(cardEnterDelayTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isLoading && !loadError && !hasLoadedOnce.current) {
      hasLoadedOnce.current = true;

      if (isReducedMotion) {
        headerEnterProgress.value = 1;
        cardEnterProgress.value = 1;
        titleEnterProgress.value = 1;
        prefaceEnterProgress.value = 1;
        menuEnterProgress.value = 1;
        ruleEnterProgress.value = 1;
      } else {
        headerEnterProgress.value = 1;
        titleEnterProgress.value = withTiming(1, { duration: 480, easing: BREATH_EASE });
        menuEnterProgress.value = withDelay(
          140,
          withTiming(1, { duration: 360, easing: BREATH_EASE })
        );
        prefaceEnterProgress.value = withDelay(
          180,
          withTiming(1, { duration: 440, easing: BREATH_EASE })
        );
        ruleEnterProgress.value = withDelay(
          280,
          withTiming(1, { duration: 500, easing: BREATH_EASE })
        );
        const cardEnterDelay = route.params?.entry === 'onboarding-first-run' ? 420 : 160;

        cardEnterProgress.value = 0;
        if (cardEnterDelayTimeoutRef.current) {
          clearTimeout(cardEnterDelayTimeoutRef.current);
        }
        cardEnterDelayTimeoutRef.current = setTimeout(() => {
          cardEnterProgress.value = withTiming(1, {
            duration: route.params?.entry === 'onboarding-first-run' ? 1200 : 820,
            easing: BREATH_EASE,
          });
          cardEnterDelayTimeoutRef.current = null;
        }, cardEnterDelay);
      }
    }
  }, [cardEnterProgress, isLoading, isReducedMotion, loadError, route.params?.entry]);

  const card1Style = useAnimatedStyle(() => ({
    opacity: card1PressOpacity.value * interpolate(cardEnterProgress.value, [0, 0.55], [0, 1], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(cardEnterProgress.value, [0, 0.55], [28, 0], Extrapolation.CLAMP) },
      { rotate: `${interpolate(cardEnterProgress.value, [0, 0.55], [-1.5, 0], Extrapolation.CLAMP)}deg` },
      { scale: card1PressScale.value },
    ],
  }));

  const card2Style = useAnimatedStyle(() => ({
    opacity: card2PressOpacity.value * interpolate(cardEnterProgress.value, [0.08, 0.52], [0, 1], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(cardEnterProgress.value, [0.08, 0.52], [14, 0], Extrapolation.CLAMP) },
      { rotate: `${interpolate(cardEnterProgress.value, [0.08, 0.52], [0.8, 0], Extrapolation.CLAMP)}deg` },
      { scale: card2PressScale.value },
    ],
  }));

  const screenTransitionStyle = useAnimatedStyle(() => ({
    opacity: screenOpacity.value,
    transform: [
      { translateX: screenTranslateX.value },
      { translateY: screenTranslateY.value },
    ],
  }));

  const headerAccentStyle = useAnimatedStyle(() => ({
    opacity: headerAccentOpacity.value,
    transform: [
      {
        scaleX: interpolate(headerAccentOpacity.value, [0, 0.9], [0.92, 1], Extrapolation.CLAMP),
      },
    ],
  }));

  const titleTransitionStyle = useAnimatedStyle(() => ({
    opacity: titleEnterProgress.value,
    transform: [
      {
        translateY: interpolate(titleEnterProgress.value, [0, 1], [8, 0], Extrapolation.CLAMP),
      },
    ],
  }));

  const menuTransitionStyle = useAnimatedStyle(() => ({
    opacity: menuEnterProgress.value,
    transform: [
      {
        scale: interpolate(menuEnterProgress.value, [0, 1], [0.92, 1], Extrapolation.CLAMP),
      },
    ],
  }));

  const prefaceTransitionStyle = useAnimatedStyle(() => ({
    opacity: prefaceEnterProgress.value,
    transform: [
      {
        translateY: interpolate(prefaceEnterProgress.value, [0, 1], [6, 0], Extrapolation.CLAMP),
      },
    ],
  }));

  const ruleTransitionStyle = useAnimatedStyle(() => ({
    opacity: ruleEnterProgress.value,
    transform: [
      {
        scaleX: interpolate(ruleEnterProgress.value, [0, 1], [0.6, 1], Extrapolation.CLAMP),
      },
    ],
  }));

  const headerTransitionStyle = useAnimatedStyle(() => ({
    opacity: headerEnterProgress.value,
    transform: [
      {
        translateY: interpolate(headerEnterProgress.value, [0, 1], [6, 0], Extrapolation.CLAMP),
      },
    ],
  }));

  const deckListTransitionStyle = useAnimatedStyle(() => ({
    opacity: interpolate(cardEnterProgress.value, [0, 0.25], [0, 1], Extrapolation.CLAMP),
    transform: [
      {
        translateY: interpolate(cardEnterProgress.value, [0, 1], [6, 0], Extrapolation.CLAMP),
      },
    ],
  }));

  useFocusEffect(
    useCallback(() => {
      card1PressScale.value = withSpring(1, { stiffness: 300, damping: 28 });
      card1PressOpacity.value = withTiming(1, { duration: 150 });
      card2PressScale.value = withSpring(1, { stiffness: 300, damping: 28 });
      card2PressOpacity.value = withTiming(1, { duration: 150 });
      setIsNavigating(false);
      setIsMenuOpen(false);
    }, [card1PressOpacity, card1PressScale, card2PressOpacity, card2PressScale])
  );

  const handleOpenTutorial = useCallback(() => {
    setIsMenuOpen(false);
    navigation.navigate('Onboarding', { mode: 'review' });
  }, [navigation]);

  if (isLoading) {
    return <LoadingPlaceholder variant="home" />;
  }

  if (loadError) {
    return (
      <View style={styles.errorState}>
        <Text style={styles.errorTitle}>Não foi possível carregar os decks</Text>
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
      {isMenuOpen ? (
        <View style={[styles.menuOverlay, styles.boxNonePointerEvents]}>
          <Pressable
            style={styles.menuDismissLayer}
            onPress={() => setIsMenuOpen(false)}
            accessibilityRole="button"
            accessibilityLabel="Fechar menu"
          />
          <View style={[menuOverlayFrameStyle, styles.boxNonePointerEvents]}>
            <View style={styles.menuOverlayAnchor}>
              <View style={styles.menuPanel}>
                <Pressable
                  onPress={handleOpenTutorial}
                  style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}
                  accessibilityRole="button"
                  accessibilityLabel="Rever tutorial"
                >
                  <Text style={styles.menuItemText}>Rever tutorial</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      ) : null}
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.content, scrollContentStyle]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[styles.header, WEB_HOME_CONTENT_FRAME, headerTransitionStyle]}>
          <View style={styles.headerTopRow}>
            <Animated.Text style={[styles.title, titleTransitionStyle]}>Decks de diagnóstico</Animated.Text>
            <Animated.View style={[styles.menuWrap, menuTransitionStyle]}>
              <Pressable
                onPress={() => setIsMenuOpen((current) => !current)}
                style={({ pressed }) => [styles.menuButton, pressed && styles.menuButtonPressed]}
                accessibilityRole="button"
                accessibilityLabel="Abrir menu"
                hitSlop={10}
              >
                <View style={styles.menuDotsRow} accessible={false}>
                  <View style={styles.menuDot} />
                  <View style={styles.menuDot} />
                  <View style={styles.menuDot} />
                </View>
              </Pressable>
            </Animated.View>
          </View>
          <Animated.Text style={[styles.headerPreface, prefaceTransitionStyle]}>Escolha um deck para revisar sua candidatura, um item por vez.</Animated.Text>
          <Animated.View style={[styles.headerRule, ruleTransitionStyle]}>
            <Animated.View style={[styles.headerRuleAccent, headerAccentStyle]} />
          </Animated.View>
        </Animated.View>

        <Animated.View style={[styles.deckList, WEB_HOME_CONTENT_FRAME, deckListTransitionStyle]}>
          {decks.map((deck, index) => {
            const progress = getProgress(deck.id);
            const completed = isCompleted(deck.id);
            const actionLabel = getActionLabel(deck.id);
            const cardAnimStyle = index === 0 ? card1Style : card2Style;
            const cardSurfaceStyle = completed
              ? styles.deckCardCompleted
              : index === 0
                ? styles.deckCardWarm
                : styles.deckCardLight;
            const stackLayerStyle = completed
              ? styles.stackLayerCompleted
              : index === 0
                ? styles.stackLayerWarm
                : styles.stackLayerLight;
            const ordinalStyle = completed
              ? styles.deckOrdinalCompleted
              : index === 0
                ? styles.deckOrdinalWarm
                : styles.deckOrdinalLight;
            const actionTextStyle = completed
              ? styles.deckActionTextCompleted
              : styles.deckActionText;

            return (
              <Animated.View
                key={deck.id}
                // @ts-expect-error sharedTransitionTag is not yet in Reanimated v4 type definitions
                sharedTransitionTag={Platform.OS === 'ios' ? `deckCard-${deck.id}` : undefined}
                style={[styles.deckCardWrap, cardAnimStyle]}
              >
                <View style={[styles.deckStackLayer, styles.deckStackLayerBack, stackLayerStyle]} />
                <View style={[styles.deckStackLayer, styles.deckStackLayerMiddle, stackLayerStyle]} />

                <Pressable
                  style={({ pressed }) => [
                    styles.deckCard,
                    WEB_STRETCH_CARD,
                    cardSurfaceStyle,
                    pressed && styles.deckMainPressed,
                  ]}
                  onPress={() => handleDeckPress(deck.id, index)}
                  disabled={isNavigating}
                  hitSlop={12}
                  accessibilityRole="button"
                  accessibilityLabel={`${actionLabel} deck ${deck.title}`}
                  accessibilityHint={completed
                    ? `${progress.answered} de ${progress.total} itens checados. Abre o resumo atual sem alterar suas respostas.`
                    : `${progress.answered} de ${progress.total} itens checados neste deck.`}
                >
                  <View style={styles.deckMain}>
                    <View style={styles.deckOrdinalColumn}>
                      <Text style={[styles.deckOrdinal, ordinalStyle]}>
                        {String(index + 1).padStart(2, '0')}
                      </Text>
                    </View>

                    <View style={styles.deckDivider} />

                    <View style={[styles.deckBody, WEB_SHRINK_FLEX_CHILD]}>
                      <View>
                        <Text style={styles.deckTitle}>{deck.title}</Text>
                        <Text style={styles.deckCount}>
                          {`${progress.answered}/${progress.total} itens checados`}
                        </Text>
                      </View>

                      <View>
                        <View style={styles.deckRule} />
                        <View style={styles.deckActionRow}>
                          <Text style={[styles.deckActionTextBase, actionTextStyle]}>{actionLabel}</Text>
                          <Text style={[styles.deckActionArrow, actionTextStyle]}>›</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                </Pressable>
              </Animated.View>
            );
          })}
        </Animated.View>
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
  menuOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
  },
  menuDismissLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
  },
  boxNonePointerEvents: {
    pointerEvents: 'box-none',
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
  buttonPressed: {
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
    marginBottom: SPACING.screen,
    gap: SPACING.md,
  },
  headerTopRow: {
    position: 'relative',
    zIndex: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },
  menuWrap: {
    position: 'relative',
  },
  menuOverlayFrame: {
    position: 'absolute',
    left: SPACING.screen,
    right: SPACING.screen,
    alignSelf: 'center',
    zIndex: 20,
  },
  menuOverlayAnchor: {
    alignItems: 'flex-end',
  },
  menuButton: {
    width: 38,
    height: 38,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    backgroundColor: COLORS.paperBurn,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuButtonPressed: {
    opacity: 0.84,
  },
  menuDotsRow: {
    marginTop: -1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
  },
  menuDot: {
    width: 4,
    height: 4,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.textSecondary,
  },
  menuPanel: {
    position: 'absolute',
    top: 40,
    right: 0,
    minWidth: 196,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    backgroundColor: COLORS.surface,
    zIndex: 20,
    overflow: 'hidden',
  },
  menuItem: {
    minHeight: 46,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSoft,
  },
  menuItemPressed: {
    backgroundColor: COLORS.paperBurn,
  },
  menuItemText: {
    color: COLORS.text,
    fontSize: TYPE_SCALE.body,
    lineHeight: 22,
    fontWeight: FONT_WEIGHT.regular,
    fontFamily: FONT_FAMILIES.regular,
  },
  title: {
    fontSize: TYPE_SCALE.heroTitle,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: -1.2,
    lineHeight: 40,
    flex: 1,
  },
  headerRule: {
    height: 1,
    backgroundColor: COLORS.borderSoft,
    overflow: 'hidden',
  },
  headerRuleAccent: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.successFill,
  },
  headerPreface: {
    fontSize: TYPE_SCALE.body,
    fontWeight: FONT_WEIGHT.regular,
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.regular,
    lineHeight: 22,
    maxWidth: 340,
  },
  deckList: {
    gap: SPACING.xl,
  },
  deckCardWrap: {
    position: 'relative',
    paddingBottom: SPACING.xxl,
  },
  deckStackLayer: {
    position: 'absolute',
    top: 0,
    bottom: SPACING.xl,
    borderRadius: RADII.xl,
    borderWidth: 1,
    pointerEvents: 'none',
  },
  deckStackLayerBack: {
    right: SPACING.lg,
    left: SPACING.lg,
    opacity: 0.64,
    transform: [{ translateY: SPACING.xl }],
    zIndex: 1,
  },
  deckStackLayerMiddle: {
    right: SPACING.sm,
    left: SPACING.sm,
    opacity: 0.86,
    transform: [{ translateY: SPACING.md }],
    zIndex: 2,
  },
  stackLayerWarm: {
    backgroundColor: COLORS.paperSinged,
    borderColor: withAlpha(COLORS.ash, 0.16),
  },
  stackLayerLight: {
    backgroundColor: COLORS.ritualPause,
    borderColor: withAlpha(COLORS.ash, 0.14),
  },
  stackLayerCompleted: {
    backgroundColor: withAlpha(COLORS.successSurface, 0.78),
    borderColor: withAlpha(COLORS.successFill, 0.2),
  },
  deckCard: {
    position: 'relative',
    borderRadius: RADII.xl,
    borderWidth: 1,
    overflow: 'hidden',
    zIndex: 3,
  },
  deckCardWarm: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.borderSoft,
  },
  deckCardLight: {
    backgroundColor: COLORS.ritualPause,
    borderColor: COLORS.borderSoft,
  },
  deckCardCompleted: {
    backgroundColor: COLORS.successSurface,
    borderColor: withAlpha(COLORS.successFill, 0.35),
  },
  deckMain: {
    flexDirection: 'row',
    alignItems: 'stretch',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.xxl,
    minHeight: 158,
    gap: SPACING.lg,
  },
  deckMainPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  deckOrdinalColumn: {
    width: 48,
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    paddingTop: SPACING.xs,
  },
  deckOrdinal: {
    fontSize: TYPE_SCALE.section,
    lineHeight: 26,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: -0.4,
  },
  deckOrdinalWarm: {
    color: COLORS.ink,
  },
  deckOrdinalLight: {
    color: COLORS.textSecondary,
  },
  deckOrdinalCompleted: {
    color: COLORS.emberGlow,
  },
  deckDivider: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: COLORS.borderSoft,
  },
  deckBody: {
    flex: 1,
    justifyContent: 'space-between',
    minHeight: 118,
  },
  deckTitle: {
    fontSize: TYPE_SCALE.section,
    lineHeight: 28,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: -0.5,
    color: COLORS.ink,
  },
  deckCount: {
    marginTop: SPACING.sm,
    fontSize: TYPE_SCALE.body,
    fontWeight: FONT_WEIGHT.regular,
    letterSpacing: 0.2,
    fontFamily: FONT_FAMILIES.regular,
    color: COLORS.textMuted,
  },
  deckRule: {
    height: 1,
    marginTop: SPACING.xl,
    backgroundColor: withAlpha(COLORS.borderSoft, 0.9),
  },
  deckActionRow: {
    marginTop: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  deckActionTextBase: {
    fontSize: TYPE_SCALE.body,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 0.5,
  },
  deckActionText: {
    color: COLORS.ink,
  },
  deckActionTextCompleted: {
    color: COLORS.emberGlow,
  },
  deckActionArrow: {
    fontSize: TYPE_SCALE.section,
    lineHeight: 22,
  },
});
