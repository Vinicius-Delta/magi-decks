import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useLocale } from '../../i18n/LocaleContext';
import type { Card, CardAnswer } from '../../types';
import type { DeckTheme } from '../../theme/deckThemes';
import { WEB_APP_CONTENT_MAX_WIDTH } from '../../theme/layout';
import { RELIEF, RELIEF_STYLE } from '../../theme/relief';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, SPACING, withAlpha } from '../../theme/tokens';
import { IconButton, ReliefTone } from '../ui';
import { ReviewEntrancePile, ReviewFrontEntrance, ReviewSideEntrance } from './ReviewEntrance';
import { REDUCED_REVIEW_MS, REVIEW_ENTRANCE_MS, easeEntrance, span } from '../../theme/motion';

export type ReviewCarouselCard = Card & { answer: CardAnswer };

const CARD_SIDE_MARGIN = 36;
const CARD_GAP = 8;
const CARD_MAX_HEIGHT = 436;
/** Neighbours sit shorter than the card in view, so it reads as the one on top. */
const INACTIVE_INSET = 44;
const CARD_RADIUS = 16;
const SHADOW_ROOM = RELIEF.shadowY + 1;
const FADE_HEIGHT = 36;

type ReviewCarouselProps = {
  cards: ReviewCarouselCard[];
  highlightColor?: string;
  isReducedMotion: boolean;
  showApprovedBadge: boolean;
  theme: DeckTheme;
  /** Milliseconds into the screen entrance. */
  entrance: SharedValue<number>;
};

export function ReviewCarousel({
  cards,
  highlightColor,
  isReducedMotion,
  showApprovedBadge,
  theme,
  entrance,
}: ReviewCarouselProps) {
  const { t } = useLocale();
  const window = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const [areaHeight, setAreaHeight] = useState(0);
  const [isSettled, setIsSettled] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsSettled(true), REVIEW_ENTRANCE_MS + 100);
    return () => clearTimeout(timer);
  }, []);
  const scrollRef = useRef<ScrollView>(null);
  const targetRef = useRef<number | null>(null);

  const viewportWidth = Math.min(window.width, WEB_APP_CONTENT_MAX_WIDTH);
  const cardWidth = viewportWidth - CARD_SIDE_MARGIN * 2;
  const interval = cardWidth + CARD_GAP;
  // Every card takes the same height, whatever its text, so nothing drifts while swiping.
  const cardHeight = areaHeight > 0 ? Math.min(CARD_MAX_HEIGHT, areaHeight - SHADOW_ROOM) : CARD_MAX_HEIGHT;
  const lastIndex = cards.length - 1;

  const handleAreaLayout = useCallback((event: LayoutChangeEvent) => {
    setAreaHeight(event.nativeEvent.layout.height);
  }, []);

  const goTo = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(lastIndex, next));
      targetRef.current = clamped;
      setIndex(clamped);
      scrollRef.current?.scrollTo({ x: clamped * interval, animated: !isReducedMotion });
    },
    [interval, isReducedMotion, lastIndex]
  );

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const x = event.nativeEvent.contentOffset.x;

      // While an arrow press is scrolling, the pager already shows where it is going.
      if (targetRef.current !== null) {
        if (Math.abs(x - targetRef.current * interval) < 2) {
          targetRef.current = null;
        }
        return;
      }

      setIndex(Math.max(0, Math.min(lastIndex, Math.round(x / interval))));
    },
    [interval, lastIndex]
  );

  const releaseTarget = useCallback(() => {
    targetRef.current = null;
  }, []);

  const pagerStyle = useAnimatedStyle(() => {
    if (isReducedMotion) {
      return { opacity: span(entrance.value, 0, REDUCED_REVIEW_MS), transform: [{ translateY: 0 }] };
    }
    const k = easeEntrance(span(entrance.value, 500, 750));
    return { opacity: k, transform: [{ translateY: 14 * (1 - k) }] };
  });
  const trackStyle = useAnimatedStyle(() => ({
    opacity: isReducedMotion ? span(entrance.value, 0, REDUCED_REVIEW_MS) : 1,
  }));

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.area, trackStyle]} onLayout={handleAreaLayout}>
        {isReducedMotion || isSettled ? null : <ReviewEntrancePile clock={entrance} />}
        <ScrollView
          ref={scrollRef}
          horizontal
          contentContainerStyle={styles.track}
          decelerationRate="fast"
          onScroll={handleScroll}
          onScrollBeginDrag={releaseTarget}
          scrollEventThrottle={16}
          showsHorizontalScrollIndicator={false}
          snapToInterval={interval}
          testID="review-carousel"
        >
          {cards.map((card, cardIndex) => {
            const itemProps = {
              card,
              height: cardHeight,
              highlightColor,
              isActive: cardIndex === index,
              isLast: cardIndex === lastIndex,
              showApprovedBadge: showApprovedBadge && card.answer?.response === 'ja-fiz',
              theme,
              width: cardWidth,
            };
            const item = <ReviewCarouselItem {...itemProps} />;
            // Only the first two cards take part in the entrance.
            if (isReducedMotion || cardIndex > 1) {
              return <View key={card.id}>{item}</View>;
            }
            if (cardIndex === 1) {
              return (
                <ReviewSideEntrance key={card.id} clock={entrance}>
                  {item}
                </ReviewSideEntrance>
              );
            }
            return (
              <View key={card.id} style={styles.front}>
                <ReviewFrontEntrance
                  clock={entrance}
                  cardWidth={cardWidth}
                  cardHeight={cardHeight}
                  isSettled={isSettled}
                  renderCard={item}
                  renderCopy={<ReviewCarouselItem {...itemProps} isCopy />}
                />
              </View>
            );
          })}
        </ScrollView>
      </Animated.View>
      <Animated.View style={[styles.pager, pagerStyle]}>
        <PagerArrow
          accessibilityLabel={t('review.pager.previousA11y')}
          direction="previous"
          disabled={index <= 0}
          onPress={() => goTo(index - 1)}
        />
        <Text accessibilityLiveRegion="polite" style={styles.pagerPosition} testID="review-pager-position">
          {t('review.pager.position', { current: index + 1, total: cards.length })}
        </Text>
        <PagerArrow
          accessibilityLabel={t('review.pager.nextA11y')}
          direction="next"
          disabled={index >= lastIndex}
          onPress={() => goTo(index + 1)}
        />
      </Animated.View>
    </View>
  );
}

function PagerArrow({
  accessibilityLabel,
  direction,
  disabled,
  onPress,
}: {
  accessibilityLabel: string;
  direction: 'previous' | 'next';
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <IconButton
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      onPress={onPress}
      style={styles.pagerArrow}
      testID={`review-pager-${direction}`}
    >
      <Svg accessible={false} width={16} height={16} viewBox="0 0 16 16">
        <Path
          d={direction === 'previous' ? 'M10 3 5 8l5 5' : 'M6 3l5 5-5 5'}
          fill="none"
          stroke={COLORS.ink}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </IconButton>
  );
}

function ReviewCarouselItem({
  card,
  height,
  highlightColor,
  isActive,
  isLast,
  showApprovedBadge,
  theme,
  width,
  isCopy = false,
}: {
  /** A second drawing of the card, used out of focus during the entrance. */
  isCopy?: boolean;
  card: ReviewCarouselCard;
  height: number;
  highlightColor?: string;
  isActive: boolean;
  isLast: boolean;
  showApprovedBadge: boolean;
  theme: DeckTheme;
  width: number;
}) {
  const { t } = useLocale();
  const face = isActive ? theme.surface : COLORS.paperCard;
  const titleColor = { color: isActive ? theme.title : COLORS.ink };
  const textColor = { color: isActive ? theme.onSurface : COLORS.textSecondary };

  return (
    <View
      style={[styles.slot, { width, height, marginRight: isLast ? 0 : CARD_GAP }]}
      testID={isCopy ? undefined : `review-item-${card.id}`}
    >
      <View
        style={[
          styles.card,
          { backgroundColor: face, height: isActive ? height : height - INACTIVE_INSET * 2 },
          isActive ? null : styles.cardInactive,
        ]}
      >
        <ReliefTone
          color={isActive ? theme.surfaceMuted : COLORS.paperCardShade}
          highlightColor={isActive ? highlightColor : undefined}
          radius={CARD_RADIUS}
        />
        <ScrollView
          nestedScrollEnabled
          contentContainerStyle={styles.cardContent}
          scrollEnabled={isActive}
          showsVerticalScrollIndicator={isActive}
          style={styles.cardScroll}
          testID={isCopy ? undefined : `review-item-details-${card.id}`}
        >
          {showApprovedBadge ? (
            <View
              style={[styles.badge, { borderColor: titleColor.color }]}
              testID={isCopy ? undefined : `review-item-${card.id}-approved-badge`}
            >
              <Text style={[styles.badgeText, titleColor]}>{t('review.item.approvedBadge')}</Text>
            </View>
          ) : null}
          <Text accessibilityRole={isCopy ? undefined : 'header'} style={[styles.title, titleColor]}>
            {card.tituloAcao}
          </Text>
          <Text style={[styles.tip, textColor]}>{card.dica}</Text>
          <View style={[styles.divider, { backgroundColor: isActive ? theme.border : COLORS.hairline }]} />
          <Text style={[styles.howTitle, titleColor]}>{t('review.card.howTitle')}</Text>
          {card.passos.map((passo, stepIndex) => (
            <View key={stepIndex} style={styles.step}>
              <View style={[styles.stepBadge, { backgroundColor: titleColor.color }]}>
                <Text style={[styles.stepNumber, { color: face }]}>{stepIndex + 1}</Text>
              </View>
              <Text style={[styles.stepText, textColor]}>{passo}</Text>
            </View>
          ))}
        </ScrollView>
        {isActive ? (
          <View pointerEvents="none" style={styles.fade}>
            <LinearGradient colors={[withAlpha(face, 0), face]} style={StyleSheet.absoluteFill} />
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  area: {
    flex: 1,
    justifyContent: 'center',
  },
  track: {
    paddingHorizontal: CARD_SIDE_MARGIN,
    paddingBottom: SHADOW_ROOM,
    alignItems: 'center',
  },
  slot: {
    justifyContent: 'center',
  },
  front: {
    zIndex: 2,
  },
  card: {
    ...RELIEF_STYLE,
    borderRadius: CARD_RADIUS,
  },
  cardInactive: {
    opacity: 0.6,
    filter: [{ blur: 3 }],
  },
  cardScroll: {
    flex: 1,
    // Keeps the scrolled text above the second tone along the bottom edge.
    marginBottom: RELIEF.toneBottom,
    marginRight: RELIEF.toneRight,
  },
  cardContent: {
    paddingLeft: 20,
    paddingRight: 17,
    paddingTop: SPACING.xl,
    paddingBottom: FADE_HEIGHT,
  },
  fade: {
    position: 'absolute',
    left: 0,
    right: RELIEF.toneRight,
    bottom: RELIEF.toneBottom,
    height: FADE_HEIGHT,
  },
  badge: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: SPACING.md,
    paddingVertical: 3,
    marginBottom: SPACING.md,
  },
  badgeText: {
    fontSize: 13,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
  },
  title: {
    fontSize: 22,
    lineHeight: 27,
    letterSpacing: -0.4,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
  },
  tip: {
    fontSize: 14,
    lineHeight: 21,
    fontFamily: FONT_FAMILIES.regular,
    marginTop: SPACING.sm,
  },
  divider: {
    height: 1,
    marginTop: SPACING.md,
    marginBottom: SPACING.md,
  },
  howTitle: {
    fontSize: 14,
    fontFamily: FONT_FAMILIES.bold,
    fontWeight: FONT_WEIGHT.bold,
    marginBottom: SPACING.md,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 14,
  },
  stepBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumber: {
    fontSize: 12,
    fontFamily: FONT_FAMILIES.bold,
    fontWeight: FONT_WEIGHT.bold,
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: FONT_FAMILIES.regular,
  },
  pager: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.lg,
    paddingVertical: SPACING.xs,
  },
  pagerArrow: {
    borderWidth: 1,
    borderColor: COLORS.hairline,
  },
  pagerPosition: {
    minWidth: 64,
    textAlign: 'center',
    color: COLORS.ink,
    fontSize: 14,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
  },
});
