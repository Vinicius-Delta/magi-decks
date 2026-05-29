import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useLocale } from '../../../i18n/LocaleContext';
import { WEB_APP_CONTENT_MAX_WIDTH } from '../../../theme/layout';
import { ReviewPreviewItemContent, ReviewPreviewItemMeta } from '../ReviewPreviewItemContent';
import type { ReviewLayoutProps } from '../reviewLayoutTypes';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE } from '../../../theme/tokens';

const SPLIT_BREAKPOINT = 480;

export function MasterDetailLayout({ cards, tintStyles }: ReviewLayoutProps) {
  const { locale } = useLocale();
  const { width } = useWindowDimensions();
  const indexLabel = locale === 'en' ? 'Index' : 'Índice';
  const mobileHint =
    locale === 'en' ? 'Tap an item to see details.' : 'Toque um item para ver o detalhe.';
  const isWide = width >= SPLIT_BREAKPOINT;
  const [activeId, setActiveId] = useState(cards[0]?.id ?? '');
  const [mobileShowsDetail, setMobileShowsDetail] = useState(false);
  const activeCard = cards.find((card) => card.id === activeId) ?? cards[0];
  const activeIndex = cards.findIndex((card) => card.id === activeId);

  if (!activeCard) {
    return null;
  }

  const handleSelect = (cardId: string) => {
    setActiveId(cardId);
    if (!isWide) {
      setMobileShowsDetail(true);
    }
  };

  const indexPanel = (
    <ScrollView style={styles.indexScroll} showsVerticalScrollIndicator={false}>
      <View style={styles.indexList}>
        {cards.map((card, index) => {
          const isActive = card.id === activeId;
          return (
            <Pressable
              key={card.id}
              onPress={() => handleSelect(card.id)}
              style={({ pressed }) => [
                styles.indexRow,
                isActive ? tintStyles.chipActive : tintStyles.chipIdle,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              testID={`review-master-index-${card.id}`}
            >
              {index === 0 ? (
                <ReviewPreviewItemMeta
                  itemNumber={1}
                  priorityMetaTintStyle={tintStyles.priorityMeta}
                  itemIndexTintStyle={tintStyles.itemIndex}
                />
              ) : (
                <Text style={[styles.indexEyebrow, tintStyles.itemIndex]}>
                  {String(index + 1).padStart(2, '0')}
                </Text>
              )}
              <Text style={styles.indexTitle} numberOfLines={isWide ? 3 : 2}>
                {card.affirmacao}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );

  const detailPanel = (
    <View style={[styles.detailPanel, tintStyles.reviewItem]} testID="review-master-detail-panel">
      {!isWide ? (
        <Pressable
          onPress={() => setMobileShowsDetail(false)}
          style={({ pressed }) => [styles.backToIndex, pressed && styles.pressed]}
          accessibilityRole="button"
          testID="review-master-back-to-index"
        >
          <Text style={styles.backToIndexText}>{indexLabel}</Text>
        </Pressable>
      ) : null}
      <View style={styles.detailMeta}>
        {activeIndex === 0 ? (
          <ReviewPreviewItemMeta
            itemNumber={1}
            priorityMetaTintStyle={tintStyles.priorityMeta}
            itemIndexTintStyle={tintStyles.itemIndex}
          />
        ) : (
          <Text style={[styles.indexEyebrow, tintStyles.itemIndex]}>
            {String(activeIndex + 1).padStart(2, '0')}
          </Text>
        )}
      </View>
      <Text style={styles.detailTitle}>{activeCard.affirmacao}</Text>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ReviewPreviewItemContent card={activeCard} stepBadgeTintStyle={tintStyles.stepBadge} />
      </ScrollView>
    </View>
  );

  if (!isWide && mobileShowsDetail) {
    return (
      <View style={styles.root} testID="review-layout-master-detail-mobile-detail">
        {detailPanel}
      </View>
    );
  }

  return (
    <View
      style={[styles.root, isWide && styles.rootWide]}
      testID="review-layout-master-detail"
    >
      <View style={[styles.indexColumn, isWide && styles.indexColumnWide]}>{indexPanel}</View>
      {isWide ? <View style={styles.detailColumn}>{detailPanel}</View> : null}
      {!isWide && !mobileShowsDetail ? (
        <Text style={styles.mobileHint}>{mobileHint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    minHeight: 0,
    gap: SPACING.sm,
  },
  rootWide: {
    flexDirection: 'row',
    gap: SPACING.md,
    maxWidth: WEB_APP_CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    width: '100%',
  },
  indexColumn: {
    flex: 1,
    minHeight: 0,
  },
  indexColumnWide: {
    flex: 0.38,
    minWidth: 0,
  },
  detailColumn: {
    flex: 0.62,
    minWidth: 0,
    minHeight: 0,
  },
  indexScroll: {
    flex: 1,
  },
  indexList: {
    gap: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  indexRow: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    gap: SPACING.sm,
  },
  indexEyebrow: {
    fontSize: TYPE_SCALE.xs,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
    letterSpacing: 1.2,
  },
  indexTitle: {
    fontSize: TYPE_SCALE.base,
    lineHeight: 22,
    color: COLORS.text,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
  },
  detailPanel: {
    flex: 1,
    borderRadius: RADII.xl,
    borderWidth: 1,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.inset,
    minHeight: 0,
  },
  detailMeta: {
    marginBottom: SPACING.md,
  },
  detailTitle: {
    fontSize: 21,
    lineHeight: 30,
    color: COLORS.text,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
    marginBottom: SPACING.sm,
  },
  backToIndex: {
    alignSelf: 'flex-start',
    marginBottom: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  backToIndexText: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
  },
  mobileHint: {
    fontSize: TYPE_SCALE.sm,
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.regular,
    textAlign: 'center',
    paddingTop: SPACING.xs,
  },
  pressed: {
    opacity: 0.88,
  },
});
