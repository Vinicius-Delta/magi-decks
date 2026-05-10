import React, { useEffect, useState, useCallback, useContext, useRef } from 'react';
import {
  AccessibilityInfo,
  View,
  Text,
  StyleSheet,
  Pressable,
  Dimensions,
  BackHandler,
  ScrollView,
  Platform,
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
  const insets = useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;
  const { deckId } = route.params;
  const deck = getDeckById(deckId);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [screenError, setScreenError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  const translateX = useSharedValue(0);
  const isHovered = useSharedValue(0);
  const screenOpacity = useSharedValue(1);
  const screenTranslateX = useSharedValue(0);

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

    setCurrentIndex(nextIndex);
    setIsAnimating(false);
  }, [currentIndex, deck, deckId, navigation, translateX]);

  const handleResponse = useCallback(
    async (response: CardResponse) => {
      if (!currentCard || isAnimating) return;
      setIsAnimating(true);

      try {
        await saveResponse(deckId, currentCard.id, response);
        goToNext();
      } catch (error) {
        console.error('Failed to save response:', error);
        setIsAnimating(false);
        setScreenError('Nao foi possivel salvar sua resposta.');
      }
    },
    [goToNext, currentCard, deckId, isAnimating]
  );

  const animateSwipe = useCallback(
    (direction: 'left' | 'right') => {
      translateX.value = withTiming(0, { duration: 160 });
      runOnJS(handleResponse)(direction === 'right' ? 'ja-fiz' : 'preciso-melhorar');
    },
    [handleResponse, translateX]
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
    transform: [
      { translateX: translateX.value },
      {
        rotate: `${interpolate(
          translateX.value,
          [-SCREEN_WIDTH * 0.5, 0, SCREEN_WIDTH * 0.5],
          [-1.2, 0, 1.2],
          Extrapolation.CLAMP
        )}deg`,
      },
      { scale: 1 + isHovered.value * 0.004 },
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
  const screenTransitionStyle = useAnimatedStyle(() => ({
    opacity: screenOpacity.value,
    transform: [{ translateX: screenTranslateX.value }],
  }));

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
          paddingTop: insets.top + SPACING.sm,
          paddingBottom: insets.bottom + SPACING.sm,
        },
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <Pressable
            onPress={handleBackNavigation}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Voltar para a tela inicial"
          >
            <Text style={styles.backText}>VOLTAR</Text>
          </Pressable>
          <View style={styles.counterCluster}>
          <View style={styles.counterCapsule}>
            <Text style={styles.counterCapsuleText}>
              {String(currentIndex + 1).padStart(2, '0')}/{String(deck.cards.length).padStart(2, '0')}
            </Text>
          </View>
          </View>
        </View>
      </View>

      {/* Card */}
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
            <Text style={[styles.swipeLabelText, styles.swipeLabelTextWarm]}>JA FIZ</Text>
          </Animated.View>
          <Animated.View style={[styles.swipeLabel, styles.precisoLabel, precisoMelhorarStyle]}>
            <Text style={[styles.swipeLabelText, styles.swipeLabelTextCool]}>REVISAR</Text>
          </Animated.View>

          <View key={currentCard.id} style={styles.cardBody}>
              <ScrollView
                style={styles.cardContent}
                contentContainerStyle={styles.cardContentInner}
                showsVerticalScrollIndicator={false}
                scrollEnabled={!isAnimating && !isDragging}
              >
                <Text style={styles.cardEyebrow}>CARTAO {String(currentIndex + 1).padStart(2, '0')}</Text>
                <Text style={styles.affirmacao}>{currentCard.affirmacao}</Text>
                <View style={styles.dicaBox}>
                  <Text style={styles.sectionStamp}>DICA</Text>
                  <Text style={styles.dicaText}>{currentCard.dica}</Text>
                </View>
                <View style={styles.passosBox}>
                  <Text style={styles.sectionStamp}>PASSOS</Text>
                  {currentCard.passos.map((passo, idx) => (
                    <View key={idx} style={styles.passoRow}>
                      <View style={styles.stepBadge}>
                        <Text style={styles.stepBadgeText}>{idx + 1}</Text>
                      </View>
                      <Text style={styles.passoText}>{passo}</Text>
                    </View>
                  ))}
                </View>
              </ScrollView>
            </View>

          {/* Buttons */}
          <View style={styles.buttonRow}>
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
                  accessibilityLabel="Responder preciso melhorar"
                  accessibilityHint="Marca este item para revisao futura."
                >
                  <Text style={styles.buttonTextSecondary}>Preciso melhorar</Text>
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
                  accessibilityLabel="Responder ja fez"
                  accessibilityHint="Marca este item como concluido e avanca para o proximo card."
                >
                  <Text style={styles.buttonTextPrimary}>Já fiz</Text>
                </Pressable>
              </>
            )}
          </View>
        </Animated.View>
      </GestureDetector>

      {/* Swipe hint */}
      <Text style={styles.swipeHint}>
        {Platform.select({
          web: 'Arraste ← → para responder',
          default: 'Swipe ← → para responder',
        })}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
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
    fontFamily: FONT_FAMILIES.sansSerif,
  },
  stateText: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: SPACING.md,
    fontFamily: FONT_FAMILIES.sansSerif,
  },
  stateActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.xl,
  },
  primaryAction: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.inset,
    paddingVertical: SPACING.md,
    minHeight: 48,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.heavyRule,
  },
  primaryActionText: {
    color: COLORS.ink,
    fontSize: TYPE_SCALE.base,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.sansSerif,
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
    fontFamily: FONT_FAMILIES.sansSerif,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    gap: SPACING.compact,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  counterCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  pressed: {
    opacity: 0.88,
  },
  backButton: {
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.compact,
    justifyContent: 'center',
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.heavyRule,
    backgroundColor: COLORS.surface,
  },
  backText: {
    fontSize: TYPE_SCALE.sm,
    color: COLORS.ink,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.sansSerif,
    letterSpacing: 0.8,
  },
  counterCapsule: {
    minWidth: 78,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.compact,
    borderWidth: 2,
    borderColor: COLORS.heavyRule,
    borderRadius: RADII.md,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterCapsuleText: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.ink,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.sansSerif,
  },
  card: {
    flex: 1,
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.heavyRule,
  },
  cardBody: {
    flex: 1,
  },
  cardContent: {
    flex: 1,
  },
  cardContentInner: {
    padding: SPACING.xl,
    paddingBottom: SPACING.md,
  },
  swipeLabel: {
    position: 'absolute',
    top: SPACING.lg,
    zIndex: 10,
    paddingHorizontal: SPACING.compact,
    paddingVertical: SPACING.xs,
    borderRadius: 2,
    borderWidth: 1,
  },
  jaFizLabel: {
    right: SPACING.xl,
    backgroundColor: COLORS.paperBurn,
    borderColor: COLORS.ember,
  },
  precisoLabel: {
    left: SPACING.xl,
    backgroundColor: COLORS.mutedSurface,
    borderColor: COLORS.ash,
  },
  swipeLabelText: {
    fontSize: TYPE_SCALE.xs,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.inverseText,
    fontFamily: FONT_FAMILIES.sansSerif,
    letterSpacing: 0.6,
  },
  swipeLabelTextWarm: {
    color: COLORS.emberGlow,
  },
  swipeLabelTextCool: {
    color: COLORS.ash,
  },
  cardEyebrow: {
    fontSize: TYPE_SCALE.xs,
    color: COLORS.textSecondary,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.sansSerif,
    letterSpacing: 0.8,
    marginBottom: SPACING.compact,
  },
  affirmacao: {
    fontSize: 28,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginBottom: SPACING.lg,
    lineHeight: 30,
    fontFamily: FONT_FAMILIES.sansSerif,
    letterSpacing: -0.4,
  },
  dicaBox: {
    backgroundColor: COLORS.mutedSurface,
    borderRadius: RADII.md,
    padding: SPACING.dense,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.hairline,
  },
  sectionStamp: {
    alignSelf: 'flex-start',
    fontSize: TYPE_SCALE.xs,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.ink,
    marginBottom: SPACING.compact,
    fontFamily: FONT_FAMILIES.sansSerif,
    letterSpacing: 0.8,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.heavyRule,
    borderRadius: 2,
    backgroundColor: COLORS.surface,
  },
  dicaText: {
    fontSize: TYPE_SCALE.body,
    color: COLORS.bodySlate,
    lineHeight: 22,
    fontFamily: FONT_FAMILIES.sansSerif,
  },
  passosBox: {
    backgroundColor: COLORS.mutedSurface,
    borderRadius: RADII.md,
    padding: SPACING.dense,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    gap: SPACING.compact,
  },
  passoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  stepBadge: {
    minWidth: 22,
    height: 22,
    borderWidth: 1,
    borderColor: COLORS.heavyRule,
    borderRadius: 2,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepBadgeText: {
    fontSize: TYPE_SCALE.xs,
    color: COLORS.ink,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.sansSerif,
  },
  passoText: {
    flex: 1,
    fontSize: TYPE_SCALE.base,
    color: COLORS.bodySlate,
    lineHeight: 20,
    fontFamily: FONT_FAMILIES.sansSerif,
  },
  buttonRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
    gap: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.heavyRule,
    backgroundColor: COLORS.surface,
  },
  button: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    paddingVertical: SPACING.md,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  precisoButton: {
    backgroundColor: COLORS.mutedSurface,
    borderColor: COLORS.ash,
  },
  jaFizButton: {
    backgroundColor: COLORS.paperBurn,
    borderColor: COLORS.ember,
  },
  buttonTextPrimary: {
    fontSize: TYPE_SCALE.body,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.emberGlow,
    fontFamily: FONT_FAMILIES.sansSerif,
  },
  buttonTextSecondary: {
    fontSize: TYPE_SCALE.body,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.ash,
    fontFamily: FONT_FAMILIES.sansSerif,
  },
  swipeHint: {
    textAlign: 'center',
    fontSize: TYPE_SCALE.sm,
    color: COLORS.textSecondary,
    paddingBottom: 8,
    fontFamily: FONT_FAMILIES.sansSerif,
    letterSpacing: 0.2,
  },
});
