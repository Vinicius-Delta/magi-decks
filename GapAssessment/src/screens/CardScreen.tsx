import React, { useEffect, useState, useCallback, useContext } from 'react';
import {
  AccessibilityInfo,
  View,
  Text,
  StyleSheet,
  Pressable,
  Dimensions,
  BackHandler,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolation,
  Easing,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import type { CardScreenProps } from '../navigation/types';
import { getDeckById } from '../data/decks';
import type { CardResponse } from '../types';
import { loadDeckState, saveResponse } from '../storage/deckStorage';
import { LoadingPlaceholder } from '../components/LoadingPlaceholder';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE, ZERO_INSETS } from '../theme/tokens';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.3;

export function CardScreen({ route, navigation }: CardScreenProps) {
  const isWeb = Platform.OS === 'web';
  const insets = useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const { deckId } = route.params;
  const deck = getDeckById(deckId);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [screenError, setScreenError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const [useCompactAffirmation, setUseCompactAffirmation] = useState(false);

  const translateX = useSharedValue(0);
  const isHovered = useSharedValue(0);
  const screenOpacity = useSharedValue(1);
  const screenTranslateX = useSharedValue(0);
  const hintOpacity = useSharedValue(1);
  const cardOpacity = useSharedValue(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      hintOpacity.value = withTiming(0, { duration: 500 });
    }, 1000);
    return () => clearTimeout(timer);
  }, [hintOpacity]);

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

  const handleBackNavigation = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    navigation.navigate('Home');
  }, [navigation]);

  const loadState = useCallback(async () => {
    setIsLoading(true);
    setScreenError(null);

    if (!deck) {
      setScreenError('Nao encontramos este deck. Volte para a tela inicial e tente novamente.');
      setIsLoading(false);
      return;
    }

    try {
      const state = await loadDeckState(deckId);
      if (!state) {
        setScreenError('Nao foi possivel retomar este deck agora.');
        return;
      }

      const answeredCount = Object.keys(state.answers).length;
      if (answeredCount >= deck.cards.length) {
        navigation.replace('Review', { deckId });
        return;
      }

      const firstUnanswered = deck.cards.findIndex((card) => !state.answers[card.id]);
      if (firstUnanswered >= 0) {
        setCurrentIndex(firstUnanswered);
      }
    } catch (error) {
      console.error('Failed to load deck state:', error);
      setScreenError('Nao foi possivel carregar este deck agora.');
    } finally {
      setIsLoading(false);
    }
  }, [deck, deckId, navigation]);

  useEffect(() => {
    loadState();
  }, [loadState]);

  const currentCard = deck?.cards[currentIndex] ?? null;
  const totalCards = deck?.cards.length ?? 0;
  const progressText = `${String(currentIndex + 1).padStart(2, '0')}/${String(totalCards).padStart(2, '0')}`;
  const screenHorizontalInset = Math.round(windowWidth * 0.05);
  const screenVerticalInset = Math.round(windowHeight * 0.025);
  const screenBottomInset = Math.round(windowHeight * 0.025);

  useEffect(() => {
    setUseCompactAffirmation(false);
  }, [currentIndex]);

  useFocusEffect(
    useCallback(() => {
      if (isReducedMotion) {
        screenOpacity.value = 1;
        screenTranslateX.value = 0;
      } else {
        screenOpacity.value = 0;
        screenTranslateX.value = 28;
        screenOpacity.value = withTiming(1, {
          duration: 220,
          easing: Easing.bezier(0.22, 1, 0.36, 1),
        });
        screenTranslateX.value = withTiming(0, {
          duration: 220,
          easing: Easing.bezier(0.22, 1, 0.36, 1),
        });
      }

      if (Platform.OS !== 'android') {
        return undefined;
      }

      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        handleBackNavigation();
        return true;
      });

      return () => subscription.remove();
    }, [handleBackNavigation, isReducedMotion, screenOpacity, screenTranslateX])
  );

  const goToNext = useCallback(() => {
    if (!deck) {
      setIsAnimating(false);
      return;
    }

    const nextIndex = currentIndex + 1;
    translateX.value = 0;

    if (nextIndex >= deck.cards.length) {
      setIsAnimating(false);
      navigation.replace('Review', { deckId });
      return;
    }

    cardOpacity.value = 0;
    setCurrentIndex(nextIndex);
    setIsAnimating(false);

    if (isReducedMotion) {
      cardOpacity.value = 1;
    } else {
      setTimeout(() => {
        cardOpacity.value = withTiming(1, { duration: 160, easing: Easing.out(Easing.quad) });
      }, 16);
    }
  }, [currentIndex, deck, deckId, isReducedMotion, navigation, translateX, cardOpacity]);

  const doSaveAndAdvance = useCallback(
    async (response: CardResponse) => {
      if (!currentCard) {
        setIsAnimating(false);
        return;
      }
      try {
        await saveResponse(deckId, currentCard.id, response);
        goToNext();
      } catch (error) {
        console.error('Failed to save response:', error);
        setIsAnimating(false);
        setScreenError('Nao foi possivel salvar sua resposta.');
      }
    },
    [currentCard, deckId, goToNext]
  );

  const handleResponse = useCallback(
    (response: CardResponse) => {
      if (!currentCard || isAnimating) return;
      setIsAnimating(true);

      if (isReducedMotion) {
        doSaveAndAdvance(response);
        return;
      }

      const flyX = response === 'ja-fiz' ? SCREEN_WIDTH * 1.4 : -SCREEN_WIDTH * 1.4;
      translateX.value = withTiming(flyX, { duration: 180, easing: Easing.bezier(0.4, 0, 1, 1) });
      cardOpacity.value = withTiming(
        0,
        { duration: 150, easing: Easing.out(Easing.quad) },
        (finished) => {
          if (finished) {
            runOnJS(doSaveAndAdvance)(response);
          }
        }
      );
    },
    [currentCard, isAnimating, isReducedMotion, doSaveAndAdvance, translateX, cardOpacity]
  );

  const animateSwipe = useCallback(
    (direction: 'left' | 'right') => {
      handleResponse(direction === 'right' ? 'ja-fiz' : 'preciso-melhorar');
    },
    [handleResponse]
  );

  const panGesture = Platform.OS === 'web'
    ? Gesture.Pan()
        .onBegin(() => {
          runOnJS(setIsDragging)(true);
        })
        .onUpdate((e) => {
          translateX.value = e.translationX;
        })
        .onEnd((e) => {
          runOnJS(setIsDragging)(false);
          if (e.translationX > SWIPE_THRESHOLD) {
            runOnJS(animateSwipe)('right');
          } else if (e.translationX < -SWIPE_THRESHOLD) {
            runOnJS(animateSwipe)('left');
          } else {
            translateX.value = withSpring(0, {
              stiffness: 300,
              damping: 28,
              mass: 0.8,
            });
          }
        })
        .onFinalize(() => {
          runOnJS(setIsDragging)(false);
        })
    : Gesture.Pan()
        .activeOffsetX([-20, 20])
        .failOffsetY([-10, 10])
        .onStart(() => {
          runOnJS(setIsDragging)(true);
        })
        .onUpdate((e) => {
          translateX.value = e.translationX;
        })
        .onEnd((e) => {
          runOnJS(setIsDragging)(false);
          if (e.translationX > SWIPE_THRESHOLD) {
            runOnJS(animateSwipe)('right');
          } else if (e.translationX < -SWIPE_THRESHOLD) {
            runOnJS(animateSwipe)('left');
          } else {
            translateX.value = withSpring(0, {
              stiffness: 300,
              damping: 28,
              mass: 0.8,
            });
          }
        })
        .onFinalize(() => {
          runOnJS(setIsDragging)(false);
        });

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [
      { translateX: translateX.value },
      {
        rotate: `${interpolate(
          isWeb ? 0 : translateX.value,
          [-SCREEN_WIDTH * 0.5, 0, SCREEN_WIDTH * 0.5],
          [-1.2, 0, 1.2],
          Extrapolation.CLAMP
        )}deg`,
      },
      { scale: isWeb ? 1 : 1 + isHovered.value * 0.004 },
    ],
  }));

  const jaFizStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      translateX.value,
      [0, SWIPE_THRESHOLD],
      [0, 1],
      Extrapolation.CLAMP
    ),
  }));

  const precisoMelhorarStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      translateX.value,
      [-SWIPE_THRESHOLD, 0],
      [1, 0],
      Extrapolation.CLAMP
    ),
  }));

  const hintAnimatedStyle = useAnimatedStyle(() => ({
    opacity: hintOpacity.value,
  }));

  const screenTransitionStyle = useAnimatedStyle(() => ({
    opacity: screenOpacity.value,
    transform: [{ translateX: screenTranslateX.value }],
  }));

  const handleAffirmationLayout = useCallback(
    ({ nativeEvent }: { nativeEvent: { lines: Array<unknown> } }) => {
      const shouldUseCompact = nativeEvent.lines.length > 3;
      setUseCompactAffirmation((previous) => (previous === shouldUseCompact ? previous : shouldUseCompact));
    },
    []
  );

  if (isLoading) {
    return <LoadingPlaceholder variant="card" />;
  }

  if (screenError) {
    return (
      <View style={styles.centerState}>
        <Text style={styles.stateTitle}>Nao foi possivel abrir este deck</Text>
        <Text style={styles.stateText}>{screenError}</Text>
        <View style={styles.stateActions}>
          <Pressable
            onPress={loadState}
            style={({ pressed }) => [styles.primaryAction, pressed && styles.pressed]}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Tentar carregar este deck novamente"
          >
            <Text style={styles.primaryActionText}>Tentar novamente</Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('Home')}
            style={({ pressed }) => [styles.secondaryAction, pressed && styles.pressed]}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Voltar ao inicio"
          >
            <Text style={styles.secondaryActionText}>Voltar ao inicio</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (!deck || !currentCard) {
    return (
      <View style={styles.centerState}>
        <Text style={styles.stateTitle}>Deck nao encontrado</Text>
        <Text style={styles.stateText}>Volte para a tela inicial e selecione um deck valido.</Text>
        <Pressable
          onPress={() => navigation.navigate('Home')}
          style={({ pressed }) => [styles.primaryAction, pressed && styles.pressed]}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Voltar ao inicio"
        >
          <Text style={styles.primaryActionText}>Voltar ao inicio</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <Animated.View
      style={[
        styles.container,
        screenTransitionStyle,
        {
          paddingTop: insets.top + screenVerticalInset,
          paddingBottom: insets.bottom + screenBottomInset,
          paddingHorizontal: screenHorizontalInset,
        },
      ]}
    >
      <View style={styles.headerContainer}>
        <View style={styles.headerTopRow}>
          <Pressable onPress={handleBackNavigation} hitSlop={16} style={styles.headerBackButton}>
            <View style={styles.headerBackChevron} />
          </Pressable>
          <View style={styles.headerTitleBlock}>
            <Text style={styles.deckTitleText}>{deck.title}</Text>
            <Text style={styles.progressText}>{progressText}</Text>
          </View>
        </View>

        <Pressable
          onPress={handleBackNavigation}
          style={({ pressed }) => [styles.progressTrackWrap, pressed && styles.pressed]}
          hitSlop={8}
          testID="card-header-progress-tap-target"
          accessible={false}
        >
          <View style={styles.segmentedProgressContainer}>
            {Array.from({ length: totalCards }).map((_, idx) => (
              <View
                key={idx}
                style={[
                  styles.segment,
                  idx <= currentIndex && styles.segmentActive,
                ]}
              />
            ))}
          </View>
        </Pressable>
      </View>

      <View style={styles.cardStackContainer}>
        <View style={styles.decorativeCardBack} />
        <View style={styles.decorativeCardFront} />
        <GestureDetector gesture={panGesture}>
          <Animated.View
            style={[
              styles.card,
              cardAnimatedStyle,
              Platform.select({
                web: { cursor: isAnimating || isDragging ? 'grabbing' : 'grab' } as any,
                default: {},
              }),
            ]}
            {...Platform.select({
              web: {
                onMouseEnter: () => {
                  isHovered.value = 1;
                },
                onMouseLeave: () => {
                  isHovered.value = 0;
                },
              },
              default: {},
            })}
          >
            <Animated.View style={[styles.swipeLabel, styles.jaFizLabel, jaFizStyle]}>
              <Text style={[styles.swipeLabelText, styles.swipeLabelTextWarm]}>ESTÁ CLARO</Text>
            </Animated.View>
            <Animated.View style={[styles.swipeLabel, styles.precisoLabel, precisoMelhorarStyle]}>
              <Text style={[styles.swipeLabelText, styles.swipeLabelTextCool]}>PRECISA MELHORAR</Text>
            </Animated.View>

            <View key={currentCard.id} style={styles.cardBody}>
              <View style={styles.cardContent}>
                <View style={styles.cardEyebrowBadge}>
                  <Text style={styles.cardEyebrowText}>CARTAO {String(currentIndex + 1).padStart(2, '0')}</Text>
                </View>
                <View style={styles.cardIntroBlock}>
                  <Text
                    onTextLayout={handleAffirmationLayout}
                    style={[styles.affirmacao, useCompactAffirmation && styles.affirmacaoCompact]}
                  >
                    {currentCard.affirmacao}
                  </Text>
                  <Text style={styles.dicaText}>{currentCard.dica}</Text>
                </View>
                <View style={styles.evidenceBlock}>
                  <View style={styles.cardDivider} />
                  <Text style={styles.sectionStamp}>EVIDENCIAS</Text>
                  {currentCard.passos.map((passo, idx) => (
                    <View key={idx} style={styles.passoRow}>
                      <Text style={styles.passoBullet}>{String(idx + 1).padStart(2, '0')}</Text>
                      <Text style={styles.passoText}>{passo}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          </Animated.View>
        </GestureDetector>
      </View>

      <View style={styles.detachedButtonRow}>
        {!isAnimating && (
          <>
            <Pressable
              style={({ pressed }) => [
                styles.button,
                styles.precisoButton,
                pressed && styles.pressed,
              ]}
              onPress={() => handleResponse('preciso-melhorar')}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Responder precisa melhorar"
              accessibilityHint="Marca este item para revisao futura."
            >
              <Text style={styles.buttonTextSecondary}>Precisa melhorar</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.button,
                styles.jaFizButton,
                pressed && styles.pressed,
              ]}
              onPress={() => handleResponse('ja-fiz')}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Responder está claro"
              accessibilityHint="Marca este item como claro e avanca para o proximo card."
            >
              <Text style={styles.buttonTextPrimary}>Está claro</Text>
            </Pressable>
          </>
        )}
      </View>

      <Animated.Text style={[styles.swipeHint, hintAnimatedStyle]}>
        {Platform.select({
          web: 'Arraste para os lados para responder',
          default: 'Deslize para os lados para responder',
        })}
      </Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  centerState: {
    flex: 1,
    backgroundColor: COLORS.canvas,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.block,
  },
  stateTitle: {
    fontSize: TYPE_SCALE.section,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginBottom: SPACING.sm,
    textAlign: 'center',
    fontFamily: FONT_FAMILIES.bold,
  },
  stateText: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: SPACING.md,
    fontFamily: FONT_FAMILIES.regular,
  },
  stateActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.xl,
  },
  primaryAction: {
    backgroundColor: COLORS.successFill,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.inset,
    paddingVertical: SPACING.md,
    minHeight: 48,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.successFill,
  },
  primaryActionText: {
    color: COLORS.ink,
    fontSize: TYPE_SCALE.base,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
  },
  secondaryAction: {
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    paddingHorizontal: SPACING.inset,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    minHeight: 48,
    justifyContent: 'center',
  },
  secondaryActionText: {
    color: COLORS.text,
    fontSize: TYPE_SCALE.base,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
  },
  headerContainer: {
    paddingHorizontal: 0,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xl,
    gap: SPACING.lg,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  headerBackButton: {
    padding: SPACING.xs,
    width: 44,
    height: 44,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  headerBackChevron: {
    width: 13,
    height: 13,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    borderColor: COLORS.ink,
    transform: [{ rotate: '45deg' }],
  },
  headerTitleBlock: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  deckTitleText: {
    flex: 1,
    fontSize: 16,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    fontFamily: FONT_FAMILIES.bold,
    textAlign: 'left',
    letterSpacing: -0.1,
  },
  progressText: {
    fontSize: TYPE_SCALE.sm,
    color: COLORS.textSecondary,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 0.6,
  },
  progressTrackWrap: {
    paddingHorizontal: SPACING.xs,
  },
  pressed: {
    opacity: 0.88,
  },
  segmentedProgressContainer: {
    flexDirection: 'row',
    gap: SPACING.xs,
    height: 6,
    width: '100%',
  },
  cardStackContainer: {
    flex: 1,
    position: 'relative',
  },
  decorativeCardBack: {
    position: 'absolute',
    top: SPACING.lg,
    right: SPACING.lg,
    bottom: SPACING.lg,
    left: SPACING.lg,
    backgroundColor: COLORS.paperBurn,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    opacity: 0.8,
    transform: [{ translateY: SPACING.section }],
    pointerEvents: 'none',
    zIndex: 1,
  },
  decorativeCardFront: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    bottom: SPACING.sm,
    left: SPACING.sm,
    backgroundColor: COLORS.ritualPause,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    opacity: 0.94,
    transform: [{ translateY: SPACING.xl }],
    pointerEvents: 'none',
    zIndex: 2,
  },
  segment: {
    flex: 1,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.paperSinged,
  },
  segmentActive: {
    backgroundColor: COLORS.ember,
  },
  card: {
    flex: 1,
    marginTop: 0,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    zIndex: 3,
  },
  cardBody: {
    flex: 1,
  },
  cardContent: {
    flex: 1,
    paddingTop: SPACING.xxl,
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.xl,
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  swipeLabel: {
    position: 'absolute',
    top: SPACING.lg,
    zIndex: 10,
    paddingHorizontal: SPACING.compact,
    paddingVertical: SPACING.xs,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  jaFizLabel: {
    right: SPACING.xl,
    backgroundColor: COLORS.surface,
    borderColor: COLORS.successFill,
  },
  precisoLabel: {
    left: SPACING.xl,
    backgroundColor: COLORS.surface,
    borderColor: COLORS.warningFill,
  },
  swipeLabelText: {
    fontSize: TYPE_SCALE.xs,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 0.8,
  },
  swipeLabelTextWarm: {
    color: COLORS.ink,
  },
  swipeLabelTextCool: {
    color: COLORS.ink,
  },
  cardEyebrowBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'transparent',
  },
  cardEyebrowText: {
    fontSize: TYPE_SCALE.xs,
    color: COLORS.textSecondary,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 1.6,
  },
  cardIntroBlock: {
    gap: SPACING.md,
    paddingTop: SPACING.md,
  },
  affirmacao: {
    fontSize: 28,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    lineHeight: 34,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: -0.4,
    textAlign: 'left',
  },
  affirmacaoCompact: {
    fontSize: 24,
    lineHeight: 30,
  },
  dicaText: {
    fontSize: TYPE_SCALE.body,
    color: COLORS.bodySlate,
    lineHeight: 23,
    fontFamily: FONT_FAMILIES.regular,
  },
  evidenceBlock: {
    gap: SPACING.xs,
  },
  cardDivider: {
    height: 1,
    backgroundColor: COLORS.borderSoft,
  },
  sectionStamp: {
    alignSelf: 'flex-start',
    fontSize: TYPE_SCALE.xs,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 1.4,
  },
  passoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  passoBullet: {
    minWidth: 20,
    fontSize: TYPE_SCALE.xs,
    color: COLORS.textSecondary,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 0.8,
    paddingTop: 1,
  },
  passoText: {
    flex: 1,
    fontSize: TYPE_SCALE.base,
    color: COLORS.bodySlate,
    lineHeight: 20,
    fontFamily: FONT_FAMILIES.regular,
  },
  detachedButtonRow: {
    flexDirection: 'row',
    paddingTop: SPACING.section,
    paddingBottom: SPACING.md,
    gap: SPACING.md,
  },
  button: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    paddingVertical: SPACING.md,
    borderRadius: RADII.lg,
    borderWidth: 1,
  },
  precisoButton: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.hairline,
  },
  jaFizButton: {
    backgroundColor: COLORS.successFill,
    borderColor: COLORS.successFill,
  },
  buttonTextPrimary: {
    fontSize: TYPE_SCALE.body,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.bold,
  },
  buttonTextSecondary: {
    fontSize: TYPE_SCALE.body,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.bold,
  },
  swipeHint: {
    textAlign: 'center',
    fontSize: TYPE_SCALE.sm,
    color: COLORS.textSecondary,
    paddingTop: SPACING.sm,
    paddingBottom: 0,
    fontFamily: FONT_FAMILIES.regular,
    letterSpacing: 0.1,
  },
});
