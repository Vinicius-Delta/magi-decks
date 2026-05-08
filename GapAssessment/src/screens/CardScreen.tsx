import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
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
import type { Card, CardResponse, DeckState } from '../types';
import { loadDeckState, saveResponse, markDeckCompleted } from '../storage/deckStorage';
import { recordCompletion } from '../storage/metricsStorage';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.3;

export function CardScreen({ route, navigation }: CardScreenProps) {
  const { deckId } = route.params;
  const deck = getDeckById(deckId);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [deckState, setDeckState] = useState<DeckState | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const translateX = useSharedValue(0);
  const cardOpacity = useSharedValue(1);

  const loadState = useCallback(async () => {
    const state = await loadDeckState(deckId);
    if (state) {
      setDeckState(state);
      // Find first unanswered card
      const deckData = getDeckById(deckId);
      if (deckData) {
        const firstUnanswered = deckData.cards.findIndex(
          (c: Card) => !state.answers[c.id]
        );
        if (firstUnanswered >= 0) {
          setCurrentIndex(firstUnanswered);
        } else if (Object.keys(state.answers).length >= deckData.cards.length) {
          // All answered - go to review
          navigation.replace('Review', { deckId });
        }
      }
    }
  }, [deckId, navigation]);

  useEffect(() => {
    loadState();
  }, [loadState]);

  const currentCard: Card | null = deck?.cards[currentIndex] ?? null;

  const goToNext = useCallback(() => {
    if (!deck) return;
    const nextIndex = currentIndex + 1;
    if (nextIndex >= deck.cards.length) {
      // Deck complete - go to review
      navigation.replace('Review', { deckId });
    } else {
      setCurrentIndex(nextIndex);
      setIsAnimating(false);
    }
  }, [currentIndex, deck, deckId, navigation]);

  const handleResponse = useCallback(
    async (response: CardResponse) => {
      if (!currentCard || isAnimating) return;
      setIsAnimating(true);

      try {
        await saveResponse(deckId, currentCard.id, response);
        await loadState();
        goToNext();
      } catch (error) {
        console.error('Failed to save response:', error);
        setIsAnimating(false);
      }
    },
    [currentCard, deckId, isAnimating, loadState, goToNext]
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

  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      translateX.value = e.translationX;
    })
    .onEnd((e) => {
      if (e.translationX > SWIPE_THRESHOLD) {
        runOnJS(animateSwipe)('right');
      } else if (e.translationX < -SWIPE_THRESHOLD) {
        runOnJS(animateSwipe)('left');
      } else {
        translateX.value = withSpring(0);
      }
    });

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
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

  if (!deck || !currentCard) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Deck não encontrado</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>← Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {deck.title} — Card {currentIndex + 1} de {deck.cards.length}
        </Text>
        <View style={styles.placeholder} />
      </View>

      {/* Card */}
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.card, cardAnimatedStyle]}>
          <Animated.View style={[styles.swipeLabel, styles.jaFizLabel, jaFizStyle]}>
            <Text style={styles.swipeLabelText}>✅ JÁ FIZ</Text>
          </Animated.View>
          <Animated.View style={[styles.swipeLabel, styles.precisoLabel, precisoMelhorarStyle]}>
            <Text style={styles.swipeLabelText}>😬 PRECISO MELHORAR</Text>
          </Animated.View>

          <View style={styles.cardContent}>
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
          </View>

          {/* Buttons */}
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, styles.precisoButton]}
              onPress={() => handleResponse('preciso-melhorar')}
              disabled={isAnimating}
            >
              <Text style={styles.buttonEmoji}>😬</Text>
              <Text style={styles.buttonText}>Preciso melhorar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.jaFizButton]}
              onPress={() => handleResponse('ja-fiz')}
              disabled={isAnimating}
            >
              <Text style={styles.buttonEmoji}>✅</Text>
              <Text style={styles.buttonText}>Já fiz</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </GestureDetector>

      {/* Swipe hint */}
      <Text style={styles.swipeHint}>Swipe ← → para responder</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 8,
  },
  backText: {
    fontSize: 16,
    color: '#007AFF',
  },
  headerTitle: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  placeholder: {
    width: 60,
  },
  card: {
    flex: 1,
    margin: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 4,
    overflow: 'hidden',
  },
  cardContent: {
    flex: 1,
    padding: 24,
  },
  swipeLabel: {
    position: 'absolute',
    top: 20,
    zIndex: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  jaFizLabel: {
    right: 20,
    backgroundColor: '#D4EDDA',
  },
  precisoLabel: {
    left: 20,
    backgroundColor: '#FFF3CD',
  },
  swipeLabelText: {
    fontSize: 12,
    fontWeight: '700',
  },
  affirmacao: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 20,
    lineHeight: 28,
  },
  dicaBox: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  dicaLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#495057',
    marginBottom: 8,
  },
  dicaText: {
    fontSize: 15,
    color: '#495057',
    lineHeight: 22,
  },
  passosBox: {
    flex: 1,
  },
  passosLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#495057',
    marginBottom: 12,
  },
  passoText: {
    fontSize: 14,
    color: '#495057',
    lineHeight: 22,
    marginBottom: 6,
  },
  buttonRow: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  precisoButton: {
    backgroundColor: '#FFF3CD',
  },
  jaFizButton: {
    backgroundColor: '#D4EDDA',
  },
  buttonEmoji: {
    fontSize: 18,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  swipeHint: {
    textAlign: 'center',
    fontSize: 12,
    color: '#AAA',
    paddingBottom: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 40,
  },
});
