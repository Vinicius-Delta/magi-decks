import React, { useEffect, useState, useCallback, useContext, useRef } from 'react';
import {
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
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import type { CardScreenProps } from '../navigation/types';
import { getDeckById } from '../data/decks';
import type { CardResponse } from '../types';
import { loadDeckState, saveResponse } from '../storage/deckStorage';
import { LoadingPlaceholder } from '../components/LoadingPlaceholder';
import { SHADOWS } from '../theme/shadows';
import { COLORS, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE, ZERO_INSETS } from '../theme/tokens';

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

  const translateX = useSharedValue(0);
  const isHovered = useSharedValue(0);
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

  const currentCard = deck?.cards[currentIndex] ?? null;

  useEffect(() => {
    loadState();
  }, [loadState]);

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'android') {
        return undefined;
      }

      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        handleBackNavigation();
        return true;
      });

      return () => subscription.remove();
    }, [handleBackNavigation])
  );

  const goToNext = useCallback(() => {
    if (!deck) return;
    const nextIndex = currentIndex + 1;
    if (nextIndex >= deck.cards.length) {
      // Deck complete - go to review
      navigation.replace('Review', { deckId });
    } else {
      setCurrentIndex(nextIndex);
      translateX.value = 0;
      setIsAnimating(false);
    }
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
    [currentCard, deckId, isAnimating, goToNext]
  );

  const animateSwipe = useCallback(
    (direction: 'left' | 'right') => {
      const targetX = direction === 'right' ? SCREEN_WIDTH : -SCREEN_WIDTH;
      translateX.value = withTiming(targetX, { duration: 200 }, () => {
        runOnJS(handleResponse)(direction === 'right' ? 'ja-fiz' : 'preciso-melhorar');
        translateX.value = direction === 'right' ? SCREEN_WIDTH : -SCREEN_WIDTH;
      });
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
          [-3, 0, 3],
          Extrapolation.CLAMP
        )}deg`,
      },
      { scale: 1 + isHovered.value * 0.01 },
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
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + SPACING.sm,
          paddingBottom: insets.bottom + SPACING.lg,
        },
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={handleBackNavigation}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Voltar para a tela inicial"
        >
          <Text style={styles.backText}>← Voltar</Text>
        </Pressable>
        <Text style={styles.headerTitle}>
          {deck.title} — Card {currentIndex + 1} de {deck.cards.length}
        </Text>
        <View style={styles.placeholder} />
      </View>

      {/* Card */}
      <GestureDetector gesture={panGesture}>
        <Animated.View
          style={[
            styles.card,
            cardAnimatedStyle,
            Platform.select({
              web: { cursor: isAnimating || isDragging ? 'grabbing' : 'grab' },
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
            <Text style={styles.swipeLabelText}>✅ JÁ FIZ</Text>
          </Animated.View>
          <Animated.View style={[styles.swipeLabel, styles.precisoLabel, precisoMelhorarStyle]}>
            <Text style={styles.swipeLabelText}>😬 PRECISO MELHORAR</Text>
          </Animated.View>

          <ScrollView
            style={styles.cardContent}
            contentContainerStyle={styles.cardContentInner}
            showsVerticalScrollIndicator={false}
            scrollEnabled={!isAnimating && !isDragging}
          >
            <Text style={styles.affirmacao}>📋 {currentCard.affirmacao}</Text>
            <View style={styles.dicaBox}>
              <Text style={styles.dicaLabel}>💡 Dica</Text>
              <Text style={styles.dicaText}>{currentCard.dica}</Text>
            </View>
            <View style={styles.passosBox}>
              <Text style={styles.passosLabel}>👣 Passos</Text>
              {currentCard.passos.map((passo, idx) => (
                <Text key={idx} style={styles.passoText}>
                  {idx + 1}. {passo}
                </Text>
              ))}
            </View>
          </ScrollView>

          {/* Buttons */}
          <View style={styles.buttonRow}>
            <Pressable
              style={({ pressed }) => [
                styles.button,
                styles.precisoButton,
                pressed && styles.pressed,
              ]}
              onPress={() => handleResponse('preciso-melhorar')}
              disabled={isAnimating}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Responder preciso melhorar"
              accessibilityHint="Marca este item para revisao futura."
            >
              <Text style={styles.buttonEmoji}>😬</Text>
              <Text style={styles.buttonText}>Preciso melhorar</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.button,
                styles.jaFizButton,
                pressed && styles.pressed,
              ]}
              onPress={() => handleResponse('ja-fiz')}
              disabled={isAnimating}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Responder ja fiz"
              accessibilityHint="Marca este item como concluido e avanca para o proximo card."
            >
              <Text style={styles.buttonEmoji}>✅</Text>
              <Text style={styles.buttonText}>Já fiz</Text>
            </Pressable>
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
    </View>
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
    paddingHorizontal: 28,
  },
  stateTitle: {
    fontSize: TYPE_SCALE.section,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  stateText: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: SPACING.md,
  },
  stateActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.xl,
  },
  primaryAction: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.pill,
    paddingHorizontal: 18,
    paddingVertical: SPACING.md,
    minHeight: 48,
    justifyContent: 'center',
  },
  primaryActionText: {
    color: COLORS.surface,
    fontSize: TYPE_SCALE.base,
    fontWeight: FONT_WEIGHT.semibold,
  },
  secondaryAction: {
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    paddingHorizontal: 18,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    minHeight: 48,
    justifyContent: 'center',
  },
  secondaryActionText: {
    color: COLORS.text,
    fontSize: TYPE_SCALE.base,
    fontWeight: FONT_WEIGHT.semibold,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.97 }],
  },
  backButton: {
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    justifyContent: 'center',
    borderRadius: RADII.md,
  },
  backText: {
    fontSize: 16,
    color: COLORS.primary,
    fontWeight: FONT_WEIGHT.semibold,
  },
  headerTitle: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.textSecondary,
    fontWeight: FONT_WEIGHT.medium,
  },
  placeholder: {
    width: 60,
  },
  card: {
    flex: 1,
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  cardContent: {
    flex: 1,
  },
  cardContentInner: {
    padding: 24,
    paddingBottom: SPACING.lg,
  },
  swipeLabel: {
    position: 'absolute',
    top: 20,
    zIndex: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.sm,
  },
  jaFizLabel: {
    right: 20,
    backgroundColor: COLORS.successSurface,
  },
  precisoLabel: {
    left: 20,
    backgroundColor: COLORS.warningSurface,
  },
  swipeLabelText: {
    fontSize: TYPE_SCALE.xs,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
  },
  affirmacao: {
    fontSize: TYPE_SCALE.section,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
    marginBottom: SPACING.xl,
    lineHeight: 28,
  },
  dicaBox: {
    backgroundColor: COLORS.infoSurface,
    borderRadius: RADII.md,
    padding: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  dicaLabel: {
    fontSize: TYPE_SCALE.base,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.bodySlate,
    marginBottom: SPACING.sm,
  },
  dicaText: {
    fontSize: TYPE_SCALE.body,
    color: COLORS.bodySlate,
    lineHeight: 22,
  },
  passosBox: {
    gap: SPACING.xs,
  },
  passosLabel: {
    fontSize: TYPE_SCALE.base,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.bodySlate,
    marginBottom: SPACING.md,
  },
  passoText: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.bodySlate,
    lineHeight: 22,
    marginBottom: 6,
  },
  buttonRow: {
    flexDirection: 'row',
    padding: SPACING.lg,
    gap: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
    paddingVertical: SPACING.lg,
    borderRadius: RADII.md,
    gap: SPACING.sm,
  },
  precisoButton: {
    backgroundColor: COLORS.warningSurface,
  },
  jaFizButton: {
    backgroundColor: COLORS.successSurface,
  },
  buttonEmoji: {
    fontSize: TYPE_SCALE.title,
  },
  buttonText: {
    fontSize: TYPE_SCALE.body,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
  },
  swipeHint: {
    textAlign: 'center',
    fontSize: TYPE_SCALE.sm,
    color: COLORS.textSecondary,
    paddingBottom: 20,
  },
});
