import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { useLocale } from '../i18n/LocaleContext';
import type { ImprovementCollectionItem } from '../screens/improvementCollectionData';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE, withAlpha } from '../theme/tokens';

const CARD_DECK_THEMES = {
  curriculo: {
    surfaceMuted: COLORS.curriculoSurfaceMuted,
    border: COLORS.curriculoBorder,
  },
  portfolio: {
    surfaceMuted: COLORS.portfolioSurfaceMuted,
    border: COLORS.portfolioBorder,
  },
  linkedin: {
    surfaceMuted: COLORS.linkedinSurfaceMuted,
    border: COLORS.linkedinBorder,
  },
} as const;

const REVIEW_EASE = Easing.bezier(0.22, 1, 0.36, 1);
const REVIEW_ENTER_MS = 220;
const REVIEW_EXIT_MS = 160;
const REVIEW_HEADER_LEAD_MS = 110;
const REVIEW_CARD_STAGGER_MS = 70;
const REVIEW_AUTO_EXPAND_DELAY_MS = 200;
const REVIEW_FOCUS_DELAY_MS = 40;

type ImprovementReviewItemProps = {
  item: ImprovementCollectionItem;
  itemNumber: number;
  isFeatured: boolean;
  isFeaturedBelowPrevious: boolean;
  isLastCollapsed: boolean;
  stackDepth: number;
  hasExpandedCardAbove: boolean;
  isReducedMotion: boolean;
  onPress: (cardId: string) => void;
};

const ImprovementReviewItem = React.memo(function ImprovementReviewItem({
  item,
  itemNumber,
  isFeatured,
  isFeaturedBelowPrevious,
  isLastCollapsed,
  stackDepth,
  hasExpandedCardAbove,
  isReducedMotion,
  onPress,
}: ImprovementReviewItemProps) {
  const { t } = useLocale();
  const expandProgress = useSharedValue(isFeatured ? 1 : 0);
  const stackProgress = useSharedValue(stackDepth);
  const [isDetailMounted, setIsDetailMounted] = useState(isFeatured);
  const cardNumberText = String(itemNumber).padStart(2, '0');
  const isPriorityCard = itemNumber === 1;
  const handlePress = useCallback(() => onPress(item.cardId), [item.cardId, onPress]);
  const deckTheme = useMemo(
    () => CARD_DECK_THEMES[item.deckId as keyof typeof CARD_DECK_THEMES] ?? CARD_DECK_THEMES.curriculo,
    [item.deckId]
  );
  const deckTintStyle = useMemo(
    () => ({
      backgroundColor: withAlpha(COLORS.surface, 0.96),
      borderColor: withAlpha(deckTheme.border, 0.34),
    }),
    [deckTheme.border]
  );
  const priorityMetaTintStyle = useMemo(
    () => ({
      backgroundColor: withAlpha(deckTheme.surfaceMuted, 0.22),
      borderColor: withAlpha(deckTheme.border, 0.34),
    }),
    [deckTheme.border, deckTheme.surfaceMuted]
  );
  const stepBadgeTintStyle = useMemo(
    () => ({
      backgroundColor: withAlpha(deckTheme.surfaceMuted, 0.3),
      borderColor: withAlpha(deckTheme.border, 0.34),
    }),
    [deckTheme.border, deckTheme.surfaceMuted]
  );
  const itemIndexTintStyle = useMemo(
    () => ({
      color: withAlpha(deckTheme.border, 0.86),
    }),
    [deckTheme.border]
  );

  useEffect(() => {
    if (isReducedMotion) {
      setIsDetailMounted(isFeatured);
      expandProgress.value = isFeatured ? 1 : 0;
      stackProgress.value = stackDepth;
      return;
    }

    if (isFeatured) {
      setIsDetailMounted(true);
    }

    expandProgress.value = withTiming(
      isFeatured ? 1 : 0,
      {
        duration: isFeatured ? REVIEW_ENTER_MS : REVIEW_EXIT_MS,
        easing: REVIEW_EASE,
      },
      (finished) => {
        if (finished && !isFeatured) {
          runOnJS(setIsDetailMounted)(false);
        }
      }
    );

    stackProgress.value = withTiming(stackDepth, {
      duration: isFeatured ? REVIEW_ENTER_MS : REVIEW_EXIT_MS,
      easing: REVIEW_EASE,
    });
  }, [expandProgress, isFeatured, isReducedMotion, stackDepth, stackProgress]);

  const detailStyle = useAnimatedStyle(() => ({
    opacity: interpolate(expandProgress.value, [0, 0.22, 1], [0, 0.45, 1], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(expandProgress.value, [0, 1], [-8, 0], Extrapolation.CLAMP) }],
  }));

  const shellStyle = useAnimatedStyle(() => ({
    opacity: interpolate(expandProgress.value, [0, 1], [0.97, 1], Extrapolation.CLAMP),
    transform: [
      {
        translateY: interpolate(stackProgress.value, [0, 1, 2, 3], [0, 2, 10, 16], Extrapolation.CLAMP),
      },
      {
        scale: interpolate(expandProgress.value, [0, 1], [0.992, 1], Extrapolation.CLAMP),
      },
    ],
  }));

  const accordionBodyStyle = useAnimatedStyle(() => ({
    opacity: interpolate(expandProgress.value, [0, 0.15, 1], [0, 0.6, 1], Extrapolation.CLAMP),
  }));

  const reviewItemShellStyle = useMemo(
    () => [
      styles.reviewItemShell,
      isFeatured ? styles.reviewItemShellFeatured : null,
      isFeatured && isFeaturedBelowPrevious ? styles.reviewItemFeaturedStacked : null,
      !isFeatured && stackDepth === 1 ? styles.reviewItemShellSecond : null,
      !isFeatured && stackDepth >= 2 ? styles.reviewItemShellTrailing : null,
      !isFeatured && hasExpandedCardAbove && stackDepth === 1 ? styles.reviewItemBelowExpanded : null,
      !isFeatured && (!hasExpandedCardAbove || stackDepth >= 2) && stackDepth > 0 ? styles.reviewItemStacked : null,
      shellStyle,
    ],
    [hasExpandedCardAbove, isFeatured, isFeaturedBelowPrevious, shellStyle, stackDepth]
  );

  return (
    <Animated.View style={reviewItemShellStyle}>
      <Pressable
        style={({ pressed }) => [
          styles.reviewItem,
          deckTintStyle,
          isFeatured ? styles.reviewItemFeatured : styles.reviewItemCollapsed,
          isLastCollapsed ? styles.reviewItemCollapsedTrailing : null,
          pressed && styles.pressed,
        ]}
        onPress={handlePress}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel={
          isFeatured
            ? t('review.item.collapseA11y', { title: item.tituloAcao })
            : t('review.item.expandA11y', { title: item.tituloAcao })
        }
        accessibilityHint={isFeatured ? t('review.item.collapseHint') : t('review.item.expandHint')}
        accessibilityState={{ expanded: isFeatured }}
        testID={`improvement-card-${item.cardId}`}
      >
        <View style={styles.itemMetaRow}>
          {isPriorityCard ? (
            <View style={[styles.priorityMetaPill, priorityMetaTintStyle]}>
              <Text style={styles.priorityMetaIndexText}>{t('review.item.label')} {cardNumberText}</Text>
              <View style={styles.priorityMetaDivider} />
              <Text style={styles.priorityBadgeText}>{t('review.item.priorityBadge')}</Text>
            </View>
          ) : (
            <Text style={[styles.itemIndexEyebrow, itemIndexTintStyle]}>{t('review.item.label')} {cardNumberText}</Text>
          )}

          <View style={styles.sourceMeta}>
            <Text
              style={styles.sourceTitle}
              numberOfLines={2}
              testID={`improvement-card-source-title-${item.cardId}`}
            >
              {item.deckTitle}
            </Text>
          </View>
        </View>

        <View style={styles.itemHeader}>
          <Text
            style={styles.itemTitle}
            numberOfLines={isFeatured ? undefined : 2}
            ellipsizeMode="tail"
            testID={`improvement-card-affirmation-${item.cardId}`}
          >
            {item.tituloAcao}
          </Text>
        </View>

        {isDetailMounted ? (
          <Animated.View
            style={[styles.accordionWrap, accordionBodyStyle]}
            testID={`improvement-card-details-${item.cardId}`}
          >
            <Animated.View style={[styles.expandedContent, styles.expandedContentInner, detailStyle]}>
              <View style={styles.dicaBox}>
                <Text style={styles.dicaText}>{item.dica}</Text>
              </View>
              <View style={styles.passosBox}>
                <Text style={styles.sectionStamp}>{t('review.item.howTitle')}</Text>
                {item.passos.map((passo, idx) => (
                  <View key={`${item.cardId}-step-${idx + 1}`} style={styles.passoRow}>
                    <View style={[styles.stepBadge, stepBadgeTintStyle]}>
                      <Text style={styles.stepBadgeText}>{idx + 1}</Text>
                    </View>
                    <Text style={styles.passoText}>{passo}</Text>
                  </View>
                ))}
              </View>
            </Animated.View>
          </Animated.View>
        ) : null}
      </Pressable>
    </Animated.View>
  );
});

function StaggerItem({
  index,
  children,
  isReducedMotion,
  isFeatured,
}: {
  index: number;
  children: React.ReactNode;
  isReducedMotion: boolean;
  isFeatured: boolean;
}) {
  const itemProgress = useSharedValue(isReducedMotion ? 1 : 0);

  useEffect(() => {
    if (isReducedMotion) {
      itemProgress.value = 1;
      return;
    }

    itemProgress.value = 0;
    itemProgress.value = withDelay(
      index * REVIEW_CARD_STAGGER_MS,
      withTiming(1, {
        duration: REVIEW_ENTER_MS,
        easing: REVIEW_EASE,
      })
    );
  }, [index, isReducedMotion, itemProgress]);

  const style = useAnimatedStyle(() => ({
    opacity: interpolate(itemProgress.value, [0, 0.55, 1], [0, 0.18, 1], Extrapolation.CLAMP),
    transform: [
      {
        translateY: interpolate(itemProgress.value, [0, 1], [18, 0], Extrapolation.CLAMP),
      },
      {
        scale: interpolate(itemProgress.value, [0, 1], [0.988, 1], Extrapolation.CLAMP),
      },
    ],
  }));

  return (
    <Animated.View style={[styles.staggerItem, isFeatured ? styles.staggerItemFeatured : null, style]}>
      {children}
    </Animated.View>
  );
}

type ImprovementReviewStackProps = {
  items: ImprovementCollectionItem[];
  isReducedMotion: boolean;
};

export function ImprovementReviewStack({ items, isReducedMotion }: ImprovementReviewStackProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isListVisible, setIsListVisible] = useState(items.length === 0);
  const revealListTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoExpandTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearIntroTimers = useCallback(() => {
    if (revealListTimeoutRef.current) {
      clearTimeout(revealListTimeoutRef.current);
      revealListTimeoutRef.current = null;
    }

    if (autoExpandTimeoutRef.current) {
      clearTimeout(autoExpandTimeoutRef.current);
      autoExpandTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    clearIntroTimers();

    if (items.length === 0) {
      setExpandedId(null);
      setIsListVisible(true);
      return;
    }

    if (isReducedMotion) {
      setIsListVisible(true);
      setExpandedId(items[0]?.cardId ?? null);
      return;
    }

    setExpandedId(null);
    setIsListVisible(false);

    revealListTimeoutRef.current = setTimeout(() => {
      setIsListVisible(true);
    }, REVIEW_HEADER_LEAD_MS);

    const lastCardEntranceDelay =
      REVIEW_HEADER_LEAD_MS
      + Math.max(0, items.length - 1) * REVIEW_CARD_STAGGER_MS
      + REVIEW_ENTER_MS;
    const totalIntroDelay = lastCardEntranceDelay + REVIEW_FOCUS_DELAY_MS + REVIEW_AUTO_EXPAND_DELAY_MS;

    autoExpandTimeoutRef.current = setTimeout(() => {
      setExpandedId((currentExpandedId) => currentExpandedId ?? items[0]?.cardId ?? null);
    }, totalIntroDelay);

    return clearIntroTimers;
  }, [clearIntroTimers, isReducedMotion, items]);

  useEffect(() => () => {
    clearIntroTimers();
  }, [clearIntroTimers]);

  const handleExpandCard = useCallback((cardId: string) => {
    setExpandedId((currentExpandedId) => (currentExpandedId === cardId ? null : cardId));
  }, []);

  if (!isListVisible) {
    return null;
  }

  return (
    <View style={styles.list} testID="improvement-review-list">
      {items.map((item, index) => {
        const expandedIndex = items.findIndex((candidate) => candidate.cardId === expandedId);
        const hasExpandedCardAbove = expandedIndex >= 0 && index > expandedIndex;
        const previewDepth =
          expandedIndex === -1
            ? index
            : index < expandedIndex
              ? index
              : expandedIndex >= 0 && index > expandedIndex
                ? index - expandedIndex
                : 0;

        return (
          <StaggerItem
            key={item.cardId}
            index={index}
            isReducedMotion={isReducedMotion}
            isFeatured={expandedId === item.cardId}
          >
            <ImprovementReviewItem
              item={item}
              itemNumber={index + 1}
              isFeatured={expandedId === item.cardId}
              isFeaturedBelowPrevious={expandedId === item.cardId && index > 0}
              isLastCollapsed={expandedId !== item.cardId && index === items.length - 1}
              stackDepth={previewDepth}
              hasExpandedCardAbove={hasExpandedCardAbove}
              isReducedMotion={isReducedMotion}
              onPress={handleExpandCard}
            />
          </StaggerItem>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 0,
  },
  staggerItem: {
    zIndex: 1,
  },
  staggerItemFeatured: {
    zIndex: 100,
  },
  reviewItemShell: {
    position: 'relative',
  },
  reviewItemShellFeatured: {
    zIndex: 30,
    elevation: 2,
  },
  reviewItemFeaturedStacked: {
    marginTop: -72,
  },
  reviewItemShellSecond: {
    zIndex: 20,
    elevation: 1,
  },
  reviewItemShellTrailing: {
    zIndex: 10,
    elevation: 0,
  },
  pressed: {
    opacity: 0.88,
  },
  reviewItem: {
    position: 'relative',
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.inset,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    overflow: 'hidden',
    minHeight: 198,
  },
  reviewItemFeatured: {
    shadowColor: COLORS.ink,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.035,
    shadowRadius: 12,
    elevation: 1,
  },
  reviewItemCollapsed: {
    justifyContent: 'flex-start',
    paddingBottom: 72,
  },
  reviewItemCollapsedTrailing: {
    minHeight: 172,
    paddingTop: SPACING.inset,
    paddingBottom: SPACING.block,
  },
  reviewItemBelowExpanded: {
    marginTop: SPACING.sm,
    marginHorizontal: 0,
  },
  reviewItemStacked: {
    marginTop: -72,
    marginHorizontal: 0,
  },
  itemMetaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  itemHeader: {
    paddingTop: SPACING.xs,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
  },
  itemIndexEyebrow: {
    fontSize: TYPE_SCALE.xs,
    color: COLORS.textSecondary,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
    letterSpacing: 1.4,
  },
  priorityMetaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.xxs,
    paddingVertical: SPACING.xs,
    backgroundColor: COLORS.paperBurn,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    gap: SPACING.xs,
  },
  priorityMetaIndexText: {
    fontSize: TYPE_SCALE.xs,
    color: COLORS.textSecondary,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
    letterSpacing: 1.4,
  },
  priorityMetaDivider: {
    width: 1,
    height: 12,
    backgroundColor: COLORS.hairline,
  },
  priorityBadgeText: {
    fontSize: TYPE_SCALE.xs,
    color: COLORS.textSecondary,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 0.6,
  },
  sourceMeta: {
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
    flexShrink: 1,
    minWidth: 0,
  },
  sourceTitle: {
    color: COLORS.ink,
    fontSize: TYPE_SCALE.sm,
    lineHeight: 18,
    fontWeight: FONT_WEIGHT.medium,
    fontFamily: FONT_FAMILIES.medium,
    textAlign: 'right',
    flexShrink: 1,
  },
  itemTitle: {
    width: '100%',
    fontSize: 21,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.ink,
    lineHeight: 30,
    fontFamily: FONT_FAMILIES.semibold,
    flexShrink: 1,
  },
  accordionWrap: {
    overflow: 'hidden',
  },
  expandedContent: {
    gap: SPACING.lg,
  },
  expandedContentInner: {
    paddingTop: 0,
  },
  dicaBox: {
    paddingTop: SPACING.lg,
    gap: SPACING.sm,
  },
  sectionStamp: {
    alignSelf: 'flex-start',
    fontSize: 14,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 1.4,
  },
  dicaText: {
    fontSize: TYPE_SCALE.body,
    color: COLORS.bodySlate,
    lineHeight: 22,
    fontFamily: FONT_FAMILIES.regular,
  },
  passosBox: {
    gap: SPACING.compact,
    paddingTop: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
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
    borderColor: COLORS.hairline,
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
    fontSize: TYPE_SCALE.body,
    color: COLORS.textSecondary,
    lineHeight: 20,
    flex: 1,
    flexShrink: 1,
    fontFamily: FONT_FAMILIES.regular,
  },
});