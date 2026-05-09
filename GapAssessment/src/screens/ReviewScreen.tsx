import React, { useEffect, useRef, useState, useCallback, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Animated,
  BackHandler,
  Easing,
  Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import type { ReviewScreenProps } from '../navigation/types';
import { getDeckById } from '../data/decks';
import type { Card, CardAnswer } from '../types';
import { loadDeckState, markDeckCompleted } from '../storage/deckStorage';
import { recordCompletion } from '../storage/metricsStorage';
import { LoadingPlaceholder } from '../components/LoadingPlaceholder';
import { SHADOWS } from '../theme/shadows';
import { COLORS, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE, ZERO_INSETS } from '../theme/tokens';

interface FlaggedCard extends Card {
  answer: CardAnswer;
}

interface ReviewItemProps {
  card: FlaggedCard;
  isExpanded: boolean;
  onPress: () => void;
}

function ReviewItem({ card, isExpanded, onPress }: ReviewItemProps) {
  const progress = useRef(new Animated.Value(isExpanded ? 1 : 0)).current;
  const [isDetailMounted, setIsDetailMounted] = useState(isExpanded);

  useEffect(() => {
    if (isExpanded) {
      setIsDetailMounted(true);
    }

    const animation = Animated.timing(progress, {
      toValue: isExpanded ? 1 : 0,
      duration: 180,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    });

    animation.start(({ finished }) => {
      if (finished && !isExpanded) {
        setIsDetailMounted(false);
      }
    });

    return () => {
      animation.stop();
    };
  }, [isExpanded, progress]);

  const detailStyle = {
    opacity: progress,
    transform: [
      {
        translateY: progress.interpolate({
          inputRange: [0, 1],
          outputRange: [-6, 0],
        }),
      },
    ],
  };

  const iconStyle = {
    transform: [
      {
        rotate: progress.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', '180deg'],
        }),
      },
    ],
  };

  return (
    <Pressable
      style={({ pressed }) => [styles.reviewItem, pressed && styles.pressed]}
      onPress={onPress}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityLabel={`Detalhes do item ${card.affirmacao}`}
      accessibilityHint="Expande ou recolhe a dica completa e os passos deste item."
      accessibilityState={{ expanded: isExpanded }}
    >
      <View style={styles.itemHeader}>
        <Text style={styles.itemTitle}>📋 {card.affirmacao}</Text>
        <Animated.View style={iconStyle}>
          <Text style={styles.expandIcon}>▼</Text>
        </Animated.View>
      </View>
      <Text style={styles.itemResumo}>{card.resumoDica}</Text>

      {isDetailMounted && (
        <Animated.View style={[styles.expandedContent, detailStyle]}>
          <View style={styles.dicaBox}>
            <Text style={styles.dicaLabel}>💡 Dica completa</Text>
            <Text style={styles.dicaText}>{card.dica}</Text>
          </View>
          <View style={styles.passosBox}>
            <Text style={styles.passosLabel}>👣 Passos</Text>
            {card.passos.map((passo, idx) => (
              <Text key={idx} style={styles.passoText}>
                {idx + 1}. {passo}
              </Text>
            ))}
          </View>
        </Animated.View>
      )}
    </Pressable>
  );
}

export function ReviewScreen({ route, navigation }: ReviewScreenProps) {
  const insets = useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;
  const { deckId } = route.params;
  const [flaggedCards, setFlaggedCards] = useState<FlaggedCard[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [screenError, setScreenError] = useState<string | null>(null);

  const handleBackToHome = useCallback(() => {
    navigation.navigate('Home');
  }, [navigation]);

  const loadReview = useCallback(async () => {
    setIsLoading(true);
    setScreenError(null);

    try {
      const state = await loadDeckState(deckId);
      const deck = getDeckById(deckId);
      if (!state || !deck) {
        setScreenError('Nao foi possivel carregar o resumo desta avaliacao.');
        return;
      }

      // Mark deck as completed
      if (!state.completedAt) {
        await markDeckCompleted(deckId);
        await recordCompletion(deckId);
      }

      // Filter cards marked "preciso melhorar"
      const flagged = deck.cards
        .filter((card: Card) => state.answers[card.id]?.response === 'preciso-melhorar')
        .map((card: Card) => ({
          ...card,
          answer: state.answers[card.id],
        }))
        .sort((a: Card, b: Card) => {
          const indexA = deck.cards.findIndex((c: Card) => c.id === a.id);
          const indexB = deck.cards.findIndex((c: Card) => c.id === b.id);
          return indexA - indexB;
        });

      setFlaggedCards(flagged);
    } catch (error) {
      console.error('Failed to load review screen:', error);
      setScreenError('Nao foi possivel carregar seus itens para revisar agora.');
    } finally {
      setIsLoading(false);
    }
  }, [deckId]);

  useEffect(() => {
    loadReview();
  }, [loadReview]);

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'android') {
        return undefined;
      }

      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        handleBackToHome();
        return true;
      });

      return () => subscription.remove();
    }, [handleBackToHome])
  );

  const toggleExpand = useCallback((cardId: string) => {
    setExpandedId((currentExpandedId) =>
      currentExpandedId === cardId ? null : cardId
    );
  }, []);

  if (isLoading) {
    return <LoadingPlaceholder variant="review" />;
  }

  if (screenError) {
    return (
      <View style={styles.centerState}>
        <Text style={styles.stateTitle}>Nao foi possivel abrir a revisao</Text>
        <Text style={styles.stateText}>{screenError}</Text>
        <View style={styles.stateActions}>
          <Pressable
            onPress={loadReview}
            style={({ pressed }) => [styles.primaryAction, pressed && styles.pressed]}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Tentar carregar a revisao novamente"
          >
            <Text style={styles.primaryActionText}>Tentar novamente</Text>
          </Pressable>
          <Pressable
            onPress={handleBackToHome}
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
          onPress={handleBackToHome}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Voltar ao inicio"
        >
          <Text style={styles.backText}>← Voltar ao início</Text>
        </Pressable>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + SPACING.section }]}
        showsVerticalScrollIndicator={false}
      >
        {flaggedCards.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>✅</Text>
            <Text style={styles.emptyTitle}>Nenhum item para revisar</Text>
            <Text style={styles.emptySubtitle}>
              Seus materiais passaram em todos os criterios desta avaliacao.
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.kicker}>RESUMO DA AVALIAÇÃO</Text>
            <Text style={styles.title}>Itens para melhorar</Text>
            <Text style={styles.subtitle}>
              {flaggedCards.length} {flaggedCards.length === 1 ? 'item' : 'itens'} para trabalhar
            </Text>
            <View style={styles.infoNote}>
              <Text style={styles.infoNoteText}>
                Este resumo fica salvo apenas neste aparelho. Se voce apagar o app, este progresso sera removido.
              </Text>
            </View>

            <View style={styles.list}>
              {flaggedCards.map((card) => {
                const isExpanded = expandedId === card.id;
                return (
                  <ReviewItem
                    key={card.id}
                    card={card}
                    isExpanded={isExpanded}
                    onPress={() => toggleExpand(card.id)}
                  />
                );
              })}
            </View>
          </>
        )}
      </ScrollView>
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
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.hairline,
    backgroundColor: COLORS.surface,
  },
  backButton: {
    alignSelf: 'flex-start',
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
    fontWeight: FONT_WEIGHT.medium,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: SPACING.xl,
  },
  kicker: {
    fontSize: TYPE_SCALE.xs,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.primary,
    letterSpacing: 0.8,
    marginBottom: SPACING.xs,
  },
  title: {
    fontSize: TYPE_SCALE.headline + 4,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },
  infoNote: {
    backgroundColor: COLORS.infoSurface,
    borderRadius: RADII.md,
    padding: SPACING.md,
    marginBottom: SPACING.xl,
  },
  infoNoteText: {
    fontSize: TYPE_SCALE.sm,
    color: COLORS.bodySlate,
    lineHeight: 18,
  },
  list: {
    gap: SPACING.md,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.97 }],
  },
  reviewItem: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    padding: SPACING.lg,
    ...SHADOWS.review,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  itemTitle: {
    flex: 1,
    fontSize: TYPE_SCALE.body,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
    lineHeight: 20,
  },
  expandIcon: {
    fontSize: TYPE_SCALE.xs,
    color: COLORS.textSecondary,
  },
  itemResumo: {
    fontSize: TYPE_SCALE.sm,
    color: COLORS.textSecondary,
    marginTop: 6,
    lineHeight: 18,
  },
  expandedContent: {
    marginTop: SPACING.lg,
    gap: SPACING.md,
  },
  dicaBox: {
    backgroundColor: COLORS.infoSurface,
    borderRadius: RADII.sm,
    padding: SPACING.md,
  },
  dicaLabel: {
    fontSize: TYPE_SCALE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.bodySlate,
    marginBottom: 6,
  },
  dicaText: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.bodySlate,
    lineHeight: 20,
  },
  passosBox: {
    gap: 4,
  },
  passosLabel: {
    fontSize: TYPE_SCALE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.bodySlate,
    marginBottom: 6,
  },
  passoText: {
    fontSize: TYPE_SCALE.sm,
    color: COLORS.bodySlate,
    lineHeight: 18,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 80,
    paddingHorizontal: 40,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: SPACING.lg,
  },
  emptyTitle: {
    fontSize: TYPE_SCALE.section,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  emptySubtitle: {
    fontSize: TYPE_SCALE.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
});
