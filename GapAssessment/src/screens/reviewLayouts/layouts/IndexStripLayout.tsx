import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useLocale } from '../../../i18n/LocaleContext';
import { REVIEW_PREVIEW_DECK_ID } from '../reviewPreviewData';
import { ReviewPreviewItemContent, ReviewPreviewItemMeta } from '../ReviewPreviewItemContent';
import type { ReviewLayoutProps } from '../reviewLayoutTypes';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE } from '../../../theme/tokens';

const REVIEW_EASE = Easing.bezier(0.22, 1, 0.36, 1);
const REVIEW_ENTER_MS = 220;
const REVIEW_EXIT_MS = 160;

export function IndexStripLayout({ cards, tintStyles, isReducedMotion }: ReviewLayoutProps) {
  const { t, locale } = useLocale();
  const [expandedId, setExpandedId] = useState<string | null>(cards[0]?.id ?? null);
  const scrollRef = useRef<ScrollView>(null);
  const itemOffsetsRef = useRef<Record<string, number>>({});
  const reviewSurfaceLabel = t(`review.surface.${REVIEW_PREVIEW_DECK_ID}`) || t('review.surface.default');
  const stripSummary =
    locale === 'en'
      ? `${cards.length} gaps · ${reviewSurfaceLabel}`
      : `${cards.length} pontos · ${reviewSurfaceLabel}`;

  useEffect(() => {
    if (!expandedId && cards[0]) {
      setExpandedId(cards[0].id);
    }
  }, [cards, expandedId]);

  const handleSelectPill = useCallback((cardId: string) => {
    setExpandedId(cardId);
    const offset = itemOffsetsRef.current[cardId];
    if (offset !== undefined) {
      scrollRef.current?.scrollTo({ y: Math.max(0, offset - 8), animated: !isReducedMotion });
    }
  }, [isReducedMotion]);

  const handleToggleCard = useCallback((cardId: string) => {
    setExpandedId((current) => (current === cardId ? null : cardId));
  }, []);

  return (
    <View style={styles.root} testID="review-layout-index-strip">
      <View style={styles.strip}>
        <Text style={styles.stripSummary}>{stripSummary}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.stripPills}>
          {cards.map((card, index) => {
            const isActive = expandedId === card.id;
            return (
              <Pressable
                key={card.id}
                onPress={() => handleSelectPill(card.id)}
                style={({ pressed }) => [
                  styles.stripPill,
                  isActive ? tintStyles.chipActive : tintStyles.chipIdle,
                  pressed && styles.pressed,
                ]}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                testID={`review-strip-pill-${card.id}`}
              >
                <Text style={[styles.stripPillText, isActive && styles.stripPillTextActive]}>
                  {String(index + 1).padStart(2, '0')}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView ref={scrollRef} style={styles.listScroll} showsVerticalScrollIndicator={false}>
        <View style={styles.list}>
          {cards.map((card, index) => {
            const expandedIndex = cards.findIndex((item) => item.id === expandedId);
            const hasExpandedAbove = expandedIndex >= 0 && index > expandedIndex;
            const stackDepth =
              expandedIndex === -1
                ? index
                : index < expandedIndex
                  ? index
                  : index > expandedIndex
                    ? index - expandedIndex
                    : 0;

            return (
              <IndexStripItem
                key={card.id}
                card={card}
                itemNumber={index + 1}
                isFeatured={expandedId === card.id}
                stackDepth={stackDepth}
                hasExpandedAbove={hasExpandedAbove}
                isLast={index === cards.length - 1}
                isReducedMotion={isReducedMotion}
                tintStyles={tintStyles}
                onPress={handleToggleCard}
                onLayout={(event) => {
                  itemOffsetsRef.current[card.id] = event.nativeEvent.layout.y;
                }}
              />
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

function IndexStripItem({
  card,
  itemNumber,
  isFeatured,
  stackDepth,
  hasExpandedAbove,
  isLast,
  isReducedMotion,
  tintStyles,
  onPress,
  onLayout,
}: {
  card: ReviewLayoutProps['cards'][number];
  itemNumber: number;
  isFeatured: boolean;
  stackDepth: number;
  hasExpandedAbove: boolean;
  isLast: boolean;
  isReducedMotion: boolean;
  tintStyles: ReviewLayoutProps['tintStyles'];
  onPress: (cardId: string) => void;
  onLayout: (event: LayoutChangeEvent) => void;
}) {
  const expandProgress = useSharedValue(isFeatured ? 1 : 0);
  const stackProgress = useSharedValue(stackDepth);
  const [isDetailMounted, setIsDetailMounted] = useState(isFeatured);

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
      { duration: isFeatured ? REVIEW_ENTER_MS : REVIEW_EXIT_MS, easing: REVIEW_EASE },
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

  const shellStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(stackProgress.get(), [0, 1, 2, 3], [0, 2, 10, 16], Extrapolation.CLAMP),
      },
      {
        scale: interpolate(expandProgress.get(), [0, 1], [0.992, 1], Extrapolation.CLAMP),
      },
    ],
  }));

  return (
    <Animated.View
      onLayout={onLayout}
      style={[
        styles.itemShell,
        isFeatured ? styles.itemShellFeatured : null,
        !isFeatured && stackDepth === 1 ? styles.itemShellSecond : null,
        !isFeatured && stackDepth >= 2 ? styles.itemShellTrailing : null,
        !isFeatured && hasExpandedAbove && stackDepth === 1 ? styles.itemBelowExpanded : null,
        !isFeatured && stackDepth > 0 ? styles.itemStacked : null,
        shellStyle,
      ]}
    >
      <Pressable
        onPress={() => onPress(card.id)}
        style={({ pressed }) => [
          styles.itemCard,
          tintStyles.reviewItem,
          isFeatured ? styles.itemFeatured : styles.itemCollapsed,
          isLast && !isFeatured ? styles.itemCollapsedTrailing : null,
          pressed && styles.pressed,
        ]}
        accessibilityRole="button"
        accessibilityState={{ expanded: isFeatured }}
        testID={`review-strip-item-${card.id}`}
      >
        <View style={styles.itemMetaRow}>
          <ReviewPreviewItemMeta
            itemNumber={itemNumber}
            priorityMetaTintStyle={tintStyles.priorityMeta}
            itemIndexTintStyle={tintStyles.itemIndex}
          />
        </View>
        <Text style={styles.itemTitle} numberOfLines={isFeatured ? undefined : 2}>
          {card.affirmacao}
        </Text>
        {isDetailMounted ? (
          <ReviewPreviewItemContent card={card} stepBadgeTintStyle={tintStyles.stepBadge} />
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    minHeight: 0,
  },
  strip: {
    gap: SPACING.sm,
    marginBottom: SPACING.md,
    zIndex: 2,
  },
  stripSummary: {
    fontSize: TYPE_SCALE.xs,
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  stripPills: {
    gap: SPACING.xs,
    paddingRight: SPACING.sm,
  },
  stripPill: {
    minWidth: 44,
    height: 36,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.sm,
  },
  stripPillText: {
    fontSize: TYPE_SCALE.label,
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
  },
  stripPillTextActive: {
    color: COLORS.text,
  },
  listScroll: {
    flex: 1,
  },
  list: {
    gap: SPACING.xs,
    paddingBottom: SPACING.md,
  },
  itemShell: {
    position: 'relative',
  },
  itemShellFeatured: {
    zIndex: 30,
  },
  itemShellSecond: {
    zIndex: 20,
  },
  itemShellTrailing: {
    zIndex: 10,
  },
  itemBelowExpanded: {
    marginTop: SPACING.sm,
  },
  itemStacked: {
    marginTop: -72,
  },
  itemCard: {
    borderRadius: RADII.xl,
    borderWidth: 1,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.inset,
    overflow: 'hidden',
    minHeight: 172,
  },
  itemFeatured: {
    minHeight: 198,
  },
  itemCollapsed: {
    paddingBottom: 72,
  },
  itemCollapsedTrailing: {
    paddingBottom: SPACING.block,
  },
  itemMetaRow: {
    marginBottom: SPACING.md,
  },
  itemTitle: {
    fontSize: 21,
    lineHeight: 30,
    color: COLORS.text,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
  },
  pressed: {
    opacity: 0.88,
  },
});
