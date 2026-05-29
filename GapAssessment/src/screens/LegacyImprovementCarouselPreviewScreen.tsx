import React, { useCallback, useContext, useMemo, useRef, useState } from 'react';
import { NativeScrollEvent, NativeSyntheticEvent, Platform, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import type { ImproveCarouselPreviewScreenProps } from '../navigation/types';
import { useLocale } from '../i18n/LocaleContext';
import {
  GLOBAL_NAV_FLOATING_OFFSET,
  GLOBAL_NAV_SCROLL_CLEARANCE,
  GlobalNavigation,
} from '../components/GlobalNavigation';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TITLE_ROLES, TYPE_SCALE, ZERO_INSETS, withAlpha } from '../theme/tokens';
import { WEB_APP_FOREGROUND_FRAME, getScreenFrameStyle } from '../theme/layout';
import { loadImprovementCollection, type ImprovementCollectionSnapshot } from './improvementCollectionData';

const IMPROVEMENT_CARD_HEIGHT = 540;
const IMPROVEMENT_CARD_GAP = SPACING.lg;
const IMPROVEMENT_SNAP_INTERVAL = IMPROVEMENT_CARD_HEIGHT + IMPROVEMENT_CARD_GAP;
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

function clampIndex(index: number, itemCount: number) {
  if (itemCount <= 0) {
    return 0;
  }

  return Math.max(0, Math.min(index, itemCount - 1));
}

function EmptyStateCard({
  title,
  body,
  testID,
}: {
  title: string;
  body: string;
  testID: string;
}) {
  return (
    <View style={styles.stateCard} testID={testID}>
      <Text style={styles.stateTitle}>{title}</Text>
      <Text style={styles.stateBody}>{body}</Text>
    </View>
  );
}

export function LegacyImprovementCarouselPreviewScreen({ navigation }: ImproveCarouselPreviewScreenProps) {
  const { t, locale } = useLocale();
  const insets = useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;
  const { width: windowWidth } = useWindowDimensions();
  const screenFrameStyle = useMemo(
    () => getScreenFrameStyle(insets, { bottom: SPACING.xl + GLOBAL_NAV_SCROLL_CLEARANCE }),
    [insets]
  );
  const globalNavigationOverlayStyle = useMemo(
    () => [styles.globalNavigationOverlay, { bottom: insets.bottom + GLOBAL_NAV_FLOATING_OFFSET }],
    [insets.bottom]
  );
  const cardScrollRef = useRef<ScrollView | null>(null);
  const [snapshot, setSnapshot] = useState<ImprovementCollectionSnapshot | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleOpenDeckCatalog = useCallback(() => {
    navigation.replace('Home');
  }, [navigation]);
  const handleOpenEntryRitual = useCallback(() => {
    navigation.replace('EntryRitual');
  }, [navigation]);

  const reloadCollection = useCallback(async () => {
    setIsLoading(true);

    try {
      setSnapshot(await loadImprovementCollection(locale));
    } finally {
      setIsLoading(false);
    }
  }, [locale]);

  useFocusEffect(
    useCallback(() => {
      void reloadCollection();
    }, [reloadCollection])
  );

  const items = snapshot?.items ?? [];
  const safeIndex = clampIndex(currentIndex, items.length);
  const currentItem = items[safeIndex] ?? null;

  const goToPrevious = useCallback(() => {
    setCurrentIndex((previousIndex) => {
      const nextIndex = clampIndex(previousIndex - 1, items.length);
      if (nextIndex !== previousIndex) {
        cardScrollRef.current?.scrollTo({ y: nextIndex * IMPROVEMENT_SNAP_INTERVAL, animated: true });
      }
      return nextIndex;
    });
  }, [items.length]);

  const goToNext = useCallback(() => {
    setCurrentIndex((previousIndex) => {
      const nextIndex = clampIndex(previousIndex + 1, items.length);
      if (nextIndex !== previousIndex) {
        cardScrollRef.current?.scrollTo({ y: nextIndex * IMPROVEMENT_SNAP_INTERVAL, animated: true });
      }
      return nextIndex;
    });
  }, [items.length]);

  const handleCardScrollEnd = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const nextIndex = clampIndex(
      Math.round(event.nativeEvent.contentOffset.y / IMPROVEMENT_SNAP_INTERVAL),
      items.length
    );
    setCurrentIndex(nextIndex);
  }, [items.length]);

  const carouselKeyboardProps = Platform.OS === 'web'
    ? ({
        focusable: true,
        onKeyDown: (event: { nativeEvent?: { key?: string } }) => {
          const key = event.nativeEvent?.key;

          if (key === 'ArrowUp') {
            goToPrevious();
          }

          if (key === 'ArrowDown') {
            goToNext();
          }
        },
      } as const)
    : {};

  const carouselWidth = Math.min(windowWidth - SPACING.xxxl, 420);
  const carouselHeight = Math.min(windowWidth > 480 ? 620 : 580, IMPROVEMENT_CARD_HEIGHT + 40);

  return (
    <View style={styles.screen}>
      <View style={[styles.content, WEB_APP_FOREGROUND_FRAME, screenFrameStyle]}>
        <View style={styles.headerBlock} testID="improvement-carousel-preview-screen">
          <Text style={styles.title}>{t('improvement.title')}</Text>
          <Text style={styles.subtitle}>{t('improvement.subtitle')}</Text>
        </View>

        {isLoading ? <View style={styles.loadingCard} testID="improvement-collection-loading" /> : null}

        {!isLoading && snapshot?.hasSavedAnswers && items.length === 0 ? (
          <EmptyStateCard
            title={t('improvement.clear.title')}
            body={t('improvement.clear.body')}
            testID="improvement-state-clear"
          />
        ) : null}

        {!isLoading && currentItem ? (
          <View style={styles.carouselSection}>
            <View style={styles.carouselMetaRow}>
              <Text style={styles.carouselHint}>{t('improvement.carousel.hint')}</Text>
              <Text style={styles.carouselPosition} testID="improvement-carousel-position">
                {t('improvement.carousel.position', { current: safeIndex + 1, total: items.length })}
              </Text>
            </View>

            <View
              style={[styles.carouselFrame, { width: carouselWidth, height: carouselHeight }]}
              testID="improvement-carousel-surface"
              {...carouselKeyboardProps}
            >
              <ScrollView
                ref={cardScrollRef}
                nestedScrollEnabled
                pagingEnabled={false}
                snapToInterval={IMPROVEMENT_SNAP_INTERVAL}
                decelerationRate="fast"
                disableIntervalMomentum
                showsVerticalScrollIndicator={false}
                onMomentumScrollEnd={handleCardScrollEnd}
                onScrollEndDrag={handleCardScrollEnd}
                contentContainerStyle={styles.carouselScrollContent}
                testID="improvement-carousel-scroll"
              >
                {items.map((item) => {
                  const deckTheme =
                    CARD_DECK_THEMES[item.deckId as keyof typeof CARD_DECK_THEMES] ?? CARD_DECK_THEMES.curriculo;
                  const cardTintStyle = {
                    backgroundColor: withAlpha(COLORS.surface, 0.96),
                    borderColor: withAlpha(deckTheme.border, 0.34),
                  };
                  const badgeTintStyle = {
                    backgroundColor: withAlpha(deckTheme.surfaceMuted, 0.3),
                    borderColor: withAlpha(deckTheme.border, 0.38),
                  };

                  return (
                    <View
                      key={item.cardId}
                      style={[styles.currentCard, styles.scrollCard, cardTintStyle]}
                      testID={`improvement-card-${item.cardId}`}
                    >
                      <View style={styles.cardHeader}>
                        <Text style={styles.cardEyebrow}>{t('improvement.sourceLabel')}</Text>
                        <Text style={styles.cardDeckTitle}>{item.deckTitle}</Text>
                      </View>

                      <View style={styles.cardBody}>
                        <View style={styles.itemHeader}>
                          <Text style={styles.itemTitle}>{item.affirmacao}</Text>
                        </View>

                        <View style={styles.expandedContent}>
                          <View style={styles.dicaBox}>
                            <Text style={styles.dicaText}>{item.dica}</Text>
                          </View>

                          <View style={styles.passosBox}>
                            <Text style={styles.sectionStamp}>{t('review.item.howTitle')}</Text>
                            {item.passos.map((step, stepIndex) => (
                              <View key={`${item.cardId}-step-${stepIndex + 1}`} style={styles.passoRow}>
                                <View style={[styles.stepBadge, badgeTintStyle]}>
                                  <Text style={styles.stepBadgeText}>{stepIndex + 1}</Text>
                                </View>
                                <Text style={styles.passoText}>{step}</Text>
                              </View>
                            ))}
                          </View>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </ScrollView>
            </View>
          </View>
        ) : null}
      </View>
      <View
        pointerEvents="box-none"
        style={globalNavigationOverlayStyle}
        testID="global-navigation-overlay"
      >
        <GlobalNavigation
          activeRoute="Home"
          onPressDeckCatalog={handleOpenDeckCatalog}
          onPressEntryRitual={handleOpenEntryRitual}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  content: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xl,
    gap: SPACING.lg,
  },
  globalNavigationOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 20,
  },
  headerBlock: {
    gap: SPACING.sm,
  },
  title: {
    ...TITLE_ROLES.screenHeaderTitle,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.regular,
    fontSize: TYPE_SCALE.body,
    lineHeight: 24,
    maxWidth: 440,
  },
  loadingCard: {
    minHeight: 240,
    borderRadius: RADII.softCard,
    backgroundColor: withAlpha(COLORS.surface, 0.72),
    borderWidth: 1,
    borderColor: withAlpha(COLORS.textSecondary, 0.1),
  },
  stateCard: {
    padding: SPACING.xl,
    borderRadius: RADII.softCard,
    backgroundColor: withAlpha(COLORS.surface, 0.94),
    borderWidth: 1,
    borderColor: withAlpha(COLORS.textSecondary, 0.12),
    gap: SPACING.sm,
  },
  stateTitle: {
    color: COLORS.text,
    fontFamily: FONT_FAMILIES.semibold,
    fontSize: TYPE_SCALE.section,
    fontWeight: FONT_WEIGHT.semibold,
  },
  stateBody: {
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.regular,
    fontSize: TYPE_SCALE.body,
    lineHeight: 24,
  },
  carouselSection: {
    gap: SPACING.md,
  },
  carouselMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  carouselHint: {
    flex: 1,
    color: COLORS.textMuted,
    fontFamily: FONT_FAMILIES.regular,
    fontSize: TYPE_SCALE.base,
    lineHeight: 20,
  },
  carouselPosition: {
    color: COLORS.text,
    fontFamily: FONT_FAMILIES.semibold,
    fontSize: TYPE_SCALE.label,
    fontWeight: FONT_WEIGHT.semibold,
  },
  carouselFrame: {
    alignSelf: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  carouselScrollContent: {
    paddingBottom: SPACING.lg,
  },
  currentCard: {
    minHeight: IMPROVEMENT_CARD_HEIGHT,
    borderRadius: RADII.softCard,
    borderWidth: 1,
    padding: SPACING.xl,
    shadowColor: COLORS.shadow,
    shadowOpacity: 0.14,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 16 },
    gap: SPACING.lg,
  },
  scrollCard: {
    marginBottom: IMPROVEMENT_CARD_GAP,
  },
  cardHeader: {
    gap: SPACING.xs,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: withAlpha(COLORS.textSecondary, 0.12),
  },
  cardEyebrow: {
    color: COLORS.textMuted,
    fontFamily: FONT_FAMILIES.medium,
    fontSize: TYPE_SCALE.xs,
    fontWeight: FONT_WEIGHT.medium,
    letterSpacing: 1.2,
  },
  cardDeckTitle: {
    color: COLORS.text,
    fontFamily: FONT_FAMILIES.semibold,
    fontSize: TYPE_SCALE.section,
    fontWeight: FONT_WEIGHT.semibold,
  },
  cardBody: {
    gap: SPACING.lg,
  },
  itemHeader: {
    paddingTop: SPACING.xs,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
  },
  itemTitle: {
    width: '100%',
    fontSize: 21,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.text,
    lineHeight: 30,
    fontFamily: FONT_FAMILIES.semibold,
  },
  expandedContent: {
    gap: SPACING.lg,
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
    marginTop: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    fontFamily: FONT_FAMILIES.regular,
  },
});