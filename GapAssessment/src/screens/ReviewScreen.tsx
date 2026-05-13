import React, { useEffect, useState, useCallback, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  BackHandler,
  Platform,
  AccessibilityInfo,
  Alert,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  Extrapolation,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import type { ReviewScreenProps } from '../navigation/types';
import { getDeckById } from '../data/decks';
import type { Card, CardAnswer } from '../types';
import { loadDeckState, markDeckCompleted, archiveResult } from '../storage/deckStorage';
import { recordCompletion } from '../storage/metricsStorage';
import { LoadingPlaceholder } from '../components/LoadingPlaceholder';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE, ZERO_INSETS } from '../theme/tokens';

interface FlaggedCard extends Card {
  answer: CardAnswer;
}

interface ReviewItemProps {
  card: FlaggedCard;
  isExpanded: boolean;
  onToggle: (cardId: string) => void;
}

const ReviewItem = React.memo(function ReviewItem({ card, isExpanded, onToggle }: ReviewItemProps) {
  const expandProgress = useSharedValue(isExpanded ? 1 : 0);
  const [isDetailMounted, setIsDetailMounted] = useState(isExpanded);

  const handlePress = useCallback(() => onToggle(card.id), [onToggle, card.id]);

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
      onPress={handlePress}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityLabel={`Detalhes do item ${card.affirmacao}`}
      accessibilityHint="Expande ou recolhe a dica completa e os passos deste item."
      accessibilityState={{ expanded: isExpanded }}
    >
      <View style={styles.itemHeader}>
        <Text style={styles.itemTitle}>{card.affirmacao}</Text>
        <Animated.View style={[styles.expandIconWrap, iconStyle]}>
          <Svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={COLORS.ink} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <Path d="m6 9 6 6 6-6" />
          </Svg>
        </Animated.View>
      </View>
      <View style={styles.itemDivider} />
      <Text style={styles.itemResumo}>{card.resumoDica}</Text>

      {isDetailMounted && (
        <Animated.View style={[styles.expandedContent, detailStyle]}>
          <View style={styles.dicaBox}>
            <Text style={styles.sectionStamp}>DICA COMPLETA</Text>
            <Text style={styles.dicaText}>{card.dica}</Text>
          </View>
          <View style={styles.passosBox}>
            <Text style={styles.sectionStamp}>Como fazer</Text>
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
});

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
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const entranceProgress = useSharedValue(0);
  const screenOpacity = useSharedValue(1);
  const screenTranslateY = useSharedValue(0);
  const totalCards = deck?.cards.length ?? flaggedCards.length;

  const handleBackToHome = useCallback(() => {
    navigation.navigate('Home');
  }, [navigation]);

  const handleRetake = useCallback(() => {
    Alert.alert(
      'Refazer avaliação',
      'Isso vai arquivar o resultado anterior e começar uma nova avaliação. Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Refazer',
          style: 'destructive',
          onPress: async () => {
            try {
              await archiveResult(deckId, flaggedCards.map((card) => card.id));
              navigation.navigate('Home');
            } catch (error) {
              console.error('Failed to retake deck from review:', error);
              setScreenError('Nao foi possivel reiniciar esta avaliacao agora.');
            }
          },
        },
      ]
    );
  }, [deckId, flaggedCards, navigation]);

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
      if (isReducedMotion) {
        screenOpacity.value = 1;
        screenTranslateY.value = 0;
      } else {
        screenOpacity.value = 0;
        screenTranslateY.value = 16;
        screenOpacity.value = withTiming(1, {
          duration: 220,
          easing: Easing.bezier(0.22, 1, 0.36, 1),
        });
        screenTranslateY.value = withTiming(0, {
          duration: 220,
          easing: Easing.bezier(0.22, 1, 0.36, 1),
        });
      }

      if (Platform.OS !== 'android') {
        return undefined;
      }

      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        handleBackToHome();
        return true;
      });

      return () => subscription.remove();
    }, [handleBackToHome, isReducedMotion, screenOpacity, screenTranslateY])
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

  const screenTransitionStyle = useAnimatedStyle(() => ({
    opacity: screenOpacity.value,
    transform: [{ translateY: screenTranslateY.value }],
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
    <Animated.View
      style={[
        styles.container,
        {
          paddingTop: insets.top + SPACING.sm,
          paddingBottom: insets.bottom + SPACING.lg,
        },
        screenTransitionStyle,
      ]}
    >
      {/* Header */}
      <View style={styles.headerContainer}>
        <View style={styles.headerTopRow}>
          <Pressable
            onPress={handleBackToHome}
            style={({ pressed }) => [styles.headerBackButton, pressed && styles.pressed]}
            hitSlop={16}
            accessibilityRole="button"
            accessibilityLabel="Voltar ao inicio"
          >
            <Text style={styles.headerBackIcon}>‹</Text>
          </Pressable>
          <View style={styles.headerTitleBlock}>
            <Text style={styles.deckTitleText}>{deck?.title ?? 'Revisao'}</Text>
          </View>
          <View style={styles.headerRightSpacer} />
        </View>

        <Animated.View style={[styles.headerBody, titleStyle]}>
          <View style={styles.headerMetaRow}>
            <Text style={styles.headerMetaPrimary}>
              {flaggedCards.length === 0
                ? `${String(totalCards).padStart(2, '0')} itens verificados`
                : `${flaggedCards.length} itens para trabalhar`}
            </Text>
          </View>
        </Animated.View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + SPACING.section }]}
        showsVerticalScrollIndicator={false}
      >
        {flaggedCards.length === 0 ? (
          <Animated.View style={[styles.emptyState, emptyStyle]}>
            <View style={styles.resultHeaderRow}>
              <Text style={styles.itemEyebrow}>RESULTADO</Text>
              <View style={styles.approvedBadge}>
                <Text style={styles.approvedBadgeText}>APROVADO</Text>
              </View>
            </View>
            <View style={styles.resultReading}>
              <Text style={styles.resultCount}>{String(totalCards).padStart(2, '0')}</Text>
              <Text style={styles.resultCountSub}>
                {totalCards === 1 ? 'item verificado' : 'itens verificados'}
              </Text>
            </View>
            <View style={styles.itemDivider} />
            <Text style={styles.emptySubtitle}>
              Nenhum ponto crítico identificado. Seus materiais passaram em todos os critérios desta avaliação.
            </Text>
          </Animated.View>
        ) : (
          <View style={styles.list}>
            {flaggedCards.map((card, index) => {
              const isExpanded = expandedId === card.id;
              return (
                <StaggerItem key={card.id} index={index} progress={entranceProgress}>
                  <ReviewItem
                    card={card}
                    isExpanded={isExpanded}
                    onToggle={toggleExpand}
                  />
                </StaggerItem>
              );
            })}
          </View>
        )}

        <Pressable
          onPress={handleRetake}
          style={({ pressed }) => [styles.retakeAction, pressed && styles.pressed]}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Refazer avaliação"
          accessibilityHint="Arquiva o resultado anterior e reinicia este deck após confirmação."
        >
          <Text style={styles.retakeActionText}>Refazer avaliação</Text>
        </Pressable>
      </ScrollView>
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
    fontFamily: FONT_FAMILIES.bold,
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
    fontFamily: FONT_FAMILIES.bold,
  },
  headerContainer: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xl,
    gap: 0,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerBackButton: {
    padding: SPACING.xs,
    width: 44,
  },
  headerBackIcon: {
    fontSize: 28,
    color: COLORS.text,
    fontFamily: FONT_FAMILIES.regular,
    lineHeight: 32,
  },
  headerTitleBlock: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deckTitleText: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
    textAlign: 'center',
    letterSpacing: -0.1,
  },
  headerRightSpacer: {
    width: 44,
  },
  headerBody: {
    gap: SPACING.sm,
    alignItems: 'center',
  },
  headerMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
    flexWrap: 'wrap',
  },
  headerMetaPrimary: {
    fontSize: TYPE_SCALE.xs,
    color: COLORS.textSecondary,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xs,
  },
  retakeAction: {
    minHeight: 48,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.inset,
    paddingVertical: SPACING.md,
    marginTop: SPACING.xl,
  },
  retakeActionText: {
    color: COLORS.text,
    fontSize: TYPE_SCALE.base,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
  },
  list: {
    gap: SPACING.md,
  },
  pressed: {
    opacity: 0.88,
  },
  reviewItem: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.inset,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  itemEyebrow: {
    fontSize: TYPE_SCALE.xs,
    color: COLORS.textSecondary,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 1.4,
  },
  itemTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    lineHeight: 26,
    fontFamily: FONT_FAMILIES.bold,
  },
  itemDivider: {
    height: 1,
    backgroundColor: COLORS.borderSoft,
    marginTop: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  expandIconWrap: {
    width: 32,
    height: 32,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.infoSurface,
  },
  itemResumo: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.textSecondary,
    lineHeight: 20,
    fontFamily: FONT_FAMILIES.regular,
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
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 1.4,
  },
  dicaText: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.bodySlate,
    lineHeight: 22,
    fontFamily: FONT_FAMILIES.regular,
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
    fontFamily: FONT_FAMILIES.bold,
  },
  passoText: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.bodySlate,
    lineHeight: 20,
    flex: 1,
    fontFamily: FONT_FAMILIES.regular,
  },
  emptyState: {
    alignItems: 'flex-start',
    paddingTop: SPACING.block,
    paddingHorizontal: SPACING.block,
    paddingBottom: SPACING.block,
    borderWidth: 1,
    borderColor: COLORS.successSurface,
    borderRadius: RADII.xl,
    backgroundColor: COLORS.successSurface,
  },
  resultHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  approvedBadge: {
    backgroundColor: COLORS.successFill,
    borderRadius: RADII.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
  },
  approvedBadgeText: {
    fontSize: TYPE_SCALE.xs,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
    color: COLORS.surface,
    letterSpacing: 1.0,
  },
  resultReading: {
    marginTop: SPACING.xl,
    gap: SPACING.xs,
  },
  resultCount: {
    fontSize: TYPE_SCALE.display,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
    color: COLORS.ink,
    lineHeight: TYPE_SCALE.display,
    letterSpacing: -1.8,
  },
  resultCountSub: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.bodySlate,
    fontFamily: FONT_FAMILIES.regular,
  },
  emptySubtitle: {
    fontSize: TYPE_SCALE.body,
    color: COLORS.textSecondary,
    lineHeight: 22,
    fontFamily: FONT_FAMILIES.regular,
  },
});
