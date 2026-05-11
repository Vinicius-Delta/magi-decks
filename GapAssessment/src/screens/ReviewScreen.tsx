import React, { useEffect, useState, useCallback, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  BackHandler,
  Platform,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  Extrapolation,
  runOnJS,
} from 'react-native-reanimated';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import type { ReviewScreenProps } from '../navigation/types';
import { getDeckById } from '../data/decks';
import type { Card, CardAnswer } from '../types';
import { loadDeckState, markDeckCompleted } from '../storage/deckStorage';
import { recordCompletion } from '../storage/metricsStorage';
import { LoadingPlaceholder } from '../components/LoadingPlaceholder';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE, ZERO_INSETS } from '../theme/tokens';

interface FlaggedCard extends Card {
  answer: CardAnswer;
}

interface ReviewItemProps {
  card: FlaggedCard;
  isExpanded: boolean;
  onPress: () => void;
}

function ReviewItem({ card, isExpanded, onPress }: ReviewItemProps) {
  const expandProgress = useSharedValue(isExpanded ? 1 : 0);
  const [isDetailMounted, setIsDetailMounted] = useState(isExpanded);

  useEffect(() => {
    if (isExpanded) {
      setIsDetailMounted(true);
    }

    expandProgress.value = withSpring(
      isExpanded ? 1 : 0,
      { stiffness: 300, damping: 28, mass: 0.8 },
      (finished) => {
        if (finished && !isExpanded) {
          runOnJS(setIsDetailMounted)(false);
        }
      }
    );
  }, [isExpanded, expandProgress]);

  const detailStyle = useAnimatedStyle(() => ({
    opacity: expandProgress.value,
    transform: [
      { translateY: interpolate(expandProgress.value, [0, 1], [-3, 0], Extrapolation.CLAMP) },
    ],
  }));

  const iconStyle = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${interpolate(expandProgress.value, [0, 1], [0, 180], Extrapolation.CLAMP)}deg` },
    ],
  }));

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
        <Text style={styles.itemTitle}>{card.affirmacao}</Text>
        <Animated.View style={[styles.expandIconWrap, iconStyle]}>
          <Text style={styles.expandIcon}>+</Text>
        </Animated.View>
      </View>
      <Text style={styles.itemResumo}>{card.resumoDica}</Text>

      {isDetailMounted && (
        <Animated.View style={[styles.expandedContent, detailStyle]}>
          <View style={styles.dicaBox}>
            <Text style={styles.sectionStamp}>DICA COMPLETA</Text>
            <Text style={styles.dicaText}>{card.dica}</Text>
          </View>
          <View style={styles.passosBox}>
            <Text style={styles.sectionStamp}>PASSOS</Text>
            {card.passos.map((passo, idx) => (
              <View key={idx} style={styles.passoRow}>
                <View style={styles.stepBadge}>
                  <Text style={styles.stepBadgeText}>{idx + 1}</Text>
                </View>
                <Text style={styles.passoText}>{passo}</Text>
              </View>
            ))}
          </View>
        </Animated.View>
      )}
    </Pressable>
  );
}

function StaggerItem({ index, children, progress }: { index: number; children: React.ReactNode; progress: { value: number } }) {
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [index * 0.08, index * 0.08 + 0.3, 1], [0, 1, 1], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(progress.value, [index * 0.08, index * 0.08 + 0.3], [20, 0], Extrapolation.CLAMP) },
    ],
  }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

export function ReviewScreen({ route, navigation }: ReviewScreenProps) {
  const insets = useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;
  const { deckId } = route.params;
  const deck = getDeckById(deckId);
  const [flaggedCards, setFlaggedCards] = useState<FlaggedCard[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [screenError, setScreenError] = useState<string | null>(null);
  const entranceProgress = useSharedValue(0);
  const totalCards = deck?.cards.length ?? flaggedCards.length;
  const reviewedRatio = totalCards > 0 ? (totalCards - flaggedCards.length) / totalCards : 0;

  const handleBackToHome = useCallback(() => {
    navigation.navigate('Home');
  }, [navigation]);

  const loadReview = useCallback(async () => {
    setIsLoading(true);
    setScreenError(null);

    try {
      const state = await loadDeckState(deckId);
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
      entranceProgress.value = 0;
      entranceProgress.value = withSpring(1, { stiffness: 180, damping: 24, mass: 0.8 });
    } catch (error) {
      console.error('Failed to load review screen:', error);
      setScreenError('Nao foi possivel carregar seus itens para revisar agora.');
    } finally {
      setIsLoading(false);
    }
  }, [deck, deckId, entranceProgress]);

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

  const titleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(entranceProgress.value, [0, 0.25, 1], [0, 1, 1], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(entranceProgress.value, [0, 0.25], [16, 0], Extrapolation.CLAMP) },
    ],
  }));

  const emptyStyle = useAnimatedStyle(() => ({
    opacity: interpolate(entranceProgress.value, [0, 0.4, 1], [0, 1, 1], Extrapolation.CLAMP),
    transform: [
      { scale: interpolate(entranceProgress.value, [0, 0.4], [0.92, 1], Extrapolation.CLAMP) },
    ],
  }));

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
        <View style={styles.headerTopRow}>
          <Pressable
            onPress={handleBackToHome}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Voltar ao inicio"
          >
            <Text style={styles.backText}>VOLTAR</Text>
          </Pressable>
          <View style={styles.counterCapsule}>
            <Text style={styles.counterCapsuleText}>
              {String(flaggedCards.length).padStart(2, '0')}/{String(totalCards).padStart(2, '0')}
            </Text>
          </View>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${Math.min(reviewedRatio * 100, 100)}%` }]} />
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + SPACING.section }]}
        showsVerticalScrollIndicator={false}
      >
        {flaggedCards.length === 0 ? (
          <Animated.View style={[styles.emptyState, emptyStyle]}>
            <View style={[styles.summaryPill, styles.summaryPillVerified]}>
              <Text style={[styles.summaryPillText, styles.summaryPillTextVerified]}>
                {String(totalCards).padStart(2, '0')} itens verificados
              </Text>
            </View>
            <Text style={styles.emptyTitle}>Nenhum item para melhorar</Text>
            <Text style={styles.emptySubtitle}>
              Seus materiais passaram em todos os criterios desta avaliacao.
            </Text>
          </Animated.View>
        ) : (
          <>
            <Animated.Text style={[styles.title, titleStyle]}>Itens para melhorar</Animated.Text>
            <View style={[styles.summaryPill, styles.summaryPillWarning]}>
              <Text style={[styles.summaryPillText, styles.summaryPillTextWarning]}>
                {flaggedCards.length} itens para trabalhar
              </Text>
            </View>

            <View style={styles.list}>
              {flaggedCards.map((card, index) => {
                const isExpanded = expandedId === card.id;
                return (
                  <StaggerItem key={card.id} index={index} progress={entranceProgress}>
                    <ReviewItem
                      card={card}
                      isExpanded={isExpanded}
                      onPress={() => toggleExpand(card.id)}
                    />
                  </StaggerItem>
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
    backgroundColor: COLORS.successFill,
    borderRadius: RADII.lg,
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
    fontFamily: FONT_FAMILIES.sansSerif,
  },
  secondaryAction: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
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
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.md,
    gap: SPACING.md,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    alignSelf: 'flex-start',
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.compact,
    justifyContent: 'center',
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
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
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterCapsuleText: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.text,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.sansSerif,
  },
  progressTrack: {
    height: 6,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.paperSinged,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: RADII.pill,
    backgroundColor: COLORS.ember,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: SPACING.xl,
  },
  title: {
    fontSize: 42,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginBottom: SPACING.sm,
    letterSpacing: -1.1,
    lineHeight: 42,
    fontFamily: FONT_FAMILIES.serif,
  },
  list: {
    gap: SPACING.md,
    marginTop: SPACING.lg,
  },
  pressed: {
    opacity: 0.88,
  },
  reviewItem: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.inset,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },
  itemTitle: {
    flex: 1,
    fontSize: 24,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    lineHeight: 28,
    fontFamily: FONT_FAMILIES.serif,
  },
  expandIconWrap: {
    width: 30,
    height: 30,
    borderWidth: 1,
    borderColor: COLORS.singed,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.paperSinged,
  },
  expandIcon: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.emberGlow,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.sansSerif,
  },
  itemResumo: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    lineHeight: 20,
    fontFamily: FONT_FAMILIES.sansSerif,
  },
  expandedContent: {
    marginTop: SPACING.lg,
    gap: SPACING.md,
  },
  dicaBox: {
    paddingTop: SPACING.xs,
    gap: SPACING.sm,
  },
  sectionStamp: {
    alignSelf: 'flex-start',
    fontSize: TYPE_SCALE.xs,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    fontFamily: FONT_FAMILIES.sansSerif,
    letterSpacing: 1.4,
  },
  dicaText: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.bodySlate,
    lineHeight: 22,
    fontFamily: FONT_FAMILIES.sansSerif,
  },
  passosBox: {
    gap: SPACING.compact,
    paddingTop: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSoft,
  },
  passoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },
  stepBadge: {
    minWidth: 26,
    height: 26,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    backgroundColor: COLORS.paperBurn,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 1,
  },
  stepBadgeText: {
    fontSize: TYPE_SCALE.xs,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.sansSerif,
  },
  passoText: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.bodySlate,
    lineHeight: 20,
    flex: 1,
    fontFamily: FONT_FAMILIES.sansSerif,
  },
  emptyState: {
    alignItems: 'flex-start',
    paddingTop: SPACING.section + SPACING.sm,
    paddingHorizontal: SPACING.block,
    paddingBottom: SPACING.block,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    borderRadius: RADII.xl,
    backgroundColor: COLORS.surface,
  },
  emptyTitle: {
    fontSize: TYPE_SCALE.section,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.ink,
    marginBottom: SPACING.sm,
    fontFamily: FONT_FAMILIES.serif,
  },
  emptySubtitle: {
    fontSize: TYPE_SCALE.body,
    color: COLORS.textSecondary,
    lineHeight: 22,
    fontFamily: FONT_FAMILIES.sansSerif,
  },
  summaryPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADII.pill,
    borderWidth: 1,
    marginBottom: SPACING.md,
  },
  summaryPillVerified: {
    backgroundColor: COLORS.successSurface,
    borderColor: COLORS.successFill,
  },
  summaryPillWarning: {
    backgroundColor: COLORS.warningSurface,
    borderColor: COLORS.warningFill,
  },
  summaryPillText: {
    fontSize: TYPE_SCALE.xs,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.sansSerif,
    letterSpacing: 0.5,
  },
  summaryPillTextVerified: {
    color: COLORS.emberGlow,
  },
  summaryPillTextWarning: {
    color: COLORS.text,
  },
});
