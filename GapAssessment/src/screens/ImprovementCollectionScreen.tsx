import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import type { ImprovementCollectionScreenProps } from '../navigation/types';
import { useLocale } from '../i18n/LocaleContext';
import {
  GLOBAL_NAV_FLOATING_OFFSET,
  GLOBAL_NAV_SCROLL_CLEARANCE,
  GlobalNavigation,
} from '../components/GlobalNavigation';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE, ZERO_INSETS, withAlpha } from '../theme/tokens';
import { WEB_APP_FOREGROUND_FRAME, getScreenFrameStyle } from '../theme/layout';
import { loadImprovementCollection, type ImprovementCollectionItem, type ImprovementCollectionSnapshot } from './improvementCollectionData';

const CARD_DECK_THEMES = {
  curriculo: {
    surfaceMuted: COLORS.curriculoSurfaceMuted,
    border: COLORS.curriculoBorder,
    accent: COLORS.curriculoAccent,
  },
  portfolio: {
    surfaceMuted: COLORS.portfolioSurfaceMuted,
    border: COLORS.portfolioBorder,
    accent: COLORS.portfolioAccent,
  },
  linkedin: {
    surfaceMuted: COLORS.linkedinSurfaceMuted,
    border: COLORS.linkedinBorder,
    accent: COLORS.linkedinAccent,
  },
} as const;

type CardDeckTheme = (typeof CARD_DECK_THEMES)[keyof typeof CARD_DECK_THEMES];

const SHEET_DISMISS_DRAG_THRESHOLD = 96;
const SHEET_DISMISS_VELOCITY = 900;
const SHEET_DISMISS_EXIT_DISTANCE = 420;
const SHEET_OVERLAY_OPACITY = 0.3;
const SHEET_OVERLAY_FADE_MS = 220;

function estimateTileWeight(affirmacao: string) {
  return Math.max(1, Math.ceil(affirmacao.length / 44)) + 2;
}

function buildMasonryColumns(items: ImprovementCollectionItem[], columnCount: number) {
  const columns = Array.from({ length: Math.max(1, columnCount) }, () => ({
    items: [] as ImprovementCollectionItem[],
    weight: 0,
  }));

  for (const item of items) {
    let targetColumn = columns[0];

    for (const column of columns) {
      if (column.weight < targetColumn.weight) {
        targetColumn = column;
      }
    }

    targetColumn.items.push(item);
    targetColumn.weight += estimateTileWeight(item.affirmacao);
  }

  return columns.map((column) => column.items);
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

function ImprovementDetailSheet({
  item,
  deckTheme,
  paddingBottom,
  onClose,
}: {
  item: ImprovementCollectionItem;
  deckTheme: CardDeckTheme | null;
  paddingBottom: number;
  onClose: () => void;
}) {
  const { t } = useLocale();
  const sheetDragY = useSharedValue(0);
  const sheetDragStartY = useSharedValue(0);

  useEffect(() => {
    sheetDragY.value = 0;
  }, [item.cardId, sheetDragY]);

  const finishDismiss = useCallback(() => {
    onClose();
  }, [onClose]);

  const sheetPanGesture = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetY([8, 10000])
        .failOffsetX([-24, 24])
        .onStart(() => {
          'worklet';

          sheetDragStartY.value = sheetDragY.value;
        })
        .onUpdate((event) => {
          'worklet';

          sheetDragY.value = Math.max(0, sheetDragStartY.value + event.translationY);
        })
        .onEnd((event) => {
          'worklet';

          const shouldDismiss =
            sheetDragY.value > SHEET_DISMISS_DRAG_THRESHOLD || event.velocityY > SHEET_DISMISS_VELOCITY;

          if (shouldDismiss) {
            sheetDragY.value = withTiming(SHEET_DISMISS_EXIT_DISTANCE, { duration: 220 }, (finished) => {
              if (finished) {
                runOnJS(finishDismiss)();
              }
            });
            return;
          }

          sheetDragY.value = withSpring(0, { stiffness: 320, damping: 32 });
        }),
    [finishDismiss, sheetDragStartY, sheetDragY]
  );

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetDragY.value }],
  }));

  return (
    <View style={[styles.sheetWrap, WEB_APP_FOREGROUND_FRAME, { paddingBottom }]}>
      <Animated.View style={[styles.sheetCard, sheetAnimatedStyle]} testID="improvement-detail-sheet">
        <GestureDetector gesture={sheetPanGesture}>
          <View style={styles.sheetDragHeader}>
            <View style={[styles.sheetAccent, deckTheme ? { backgroundColor: deckTheme.accent } : null]} />
            <View style={styles.sheetHandleHitArea}>
              <View style={styles.sheetHandle} />
            </View>
            <View style={styles.sheetHeader}>
              <Text style={styles.cardDeckTitle} testID="improvement-card-source-title">
                {item.deckTitle}
              </Text>
            </View>
          </View>
        </GestureDetector>
        <ScrollView contentContainerStyle={styles.sheetContent} showsVerticalScrollIndicator={false}>
            <View style={styles.detailSection}>
              <Text style={styles.sheetTitle} testID="improvement-card-affirmation">
                {item.affirmacao}
              </Text>
            </View>

            <View style={styles.detailSection}>
              <Text style={styles.dicaText} testID="improvement-card-tip">
                {item.dica}
              </Text>
            </View>

            <View style={[styles.detailSection, styles.stepsSection]} testID="improvement-card-steps">
              <Text style={styles.cardEyebrow}>{t('improvement.stepsLabel')}</Text>
              <View style={styles.passosBox}>
                {item.passos.map((step, stepIndex) => {
                  const badgeTintStyle = deckTheme
                    ? {
                        backgroundColor: withAlpha(deckTheme.surfaceMuted, 0.3),
                        borderColor: withAlpha(deckTheme.border, 0.38),
                      }
                    : null;

                  return (
                    <View key={`${item.cardId}-step-${stepIndex + 1}`} style={styles.passoRow}>
                      <View style={[styles.stepBadge, badgeTintStyle]}>
                        <Text style={styles.stepBadgeText}>{stepIndex + 1}</Text>
                      </View>
                      <Text style={styles.passoText}>{step}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

export function ImprovementCollectionScreen({ navigation }: ImprovementCollectionScreenProps) {
  const { t, locale } = useLocale();
  const insets = useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;
  const screenFrameStyle = useMemo(
    () => getScreenFrameStyle(insets, { bottom: SPACING.xl + GLOBAL_NAV_SCROLL_CLEARANCE }),
    [insets]
  );
  const globalNavigationOverlayStyle = useMemo(
    () => [styles.globalNavigationOverlay, { bottom: insets.bottom + GLOBAL_NAV_FLOATING_OFFSET }],
    [insets.bottom]
  );
  const [snapshot, setSnapshot] = useState<ImprovementCollectionSnapshot | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<ImprovementCollectionItem | null>(null);
  const sheetOverlayOpacity = useSharedValue(0);

  const handleOpenDeckCatalog = useCallback(() => {
    navigation.replace('Home');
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
  const columnCount = 2;
  const masonryColumns = useMemo(() => buildMasonryColumns(items, columnCount), [items]);
  const selectedItemDeckTheme = selectedItem
    ? CARD_DECK_THEMES[selectedItem.deckId as keyof typeof CARD_DECK_THEMES] ?? CARD_DECK_THEMES.curriculo
    : null;

  const handleOpenItem = useCallback(
    (item: ImprovementCollectionItem) => {
      setSelectedItem(item);
      sheetOverlayOpacity.value = withTiming(1, { duration: SHEET_OVERLAY_FADE_MS });
    },
    [sheetOverlayOpacity]
  );

  const handleCloseItem = useCallback(() => {
    sheetOverlayOpacity.value = withTiming(0, { duration: SHEET_OVERLAY_FADE_MS }, (finished) => {
      if (finished) {
        runOnJS(setSelectedItem)(null);
      }
    });
  }, [sheetOverlayOpacity]);

  const sheetOverlayAnimatedStyle = useAnimatedStyle(() => ({
    opacity: sheetOverlayOpacity.value,
  }));

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.content, WEB_APP_FOREGROUND_FRAME, screenFrameStyle]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerBlock} testID="improvement-collection-screen">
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

        {!isLoading && items.length > 0 ? (
          <View style={styles.gallerySection} testID="improvement-masonry-gallery">
            <View style={styles.masonryColumns}>
              {masonryColumns.map((columnItems, columnIndex) => (
                <View
                  key={`improvement-column-${columnIndex + 1}`}
                  style={styles.masonryColumn}
                >
                  {columnItems.map((item) => {
                    const deckTheme =
                      CARD_DECK_THEMES[item.deckId as keyof typeof CARD_DECK_THEMES] ?? CARD_DECK_THEMES.curriculo;

                    return (
                      <Pressable
                        key={item.cardId}
                        onPress={() => handleOpenItem(item)}
                        style={({ pressed }) => [
                          styles.tile,
                          {
                            backgroundColor: withAlpha(COLORS.surface, 0.98),
                            borderColor: withAlpha(deckTheme.border, 0.34),
                          },
                          pressed && styles.tilePressed,
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel={item.affirmacao}
                        testID={`improvement-card-${item.cardId}`}
                      >
                        <View
                          style={[styles.tileAccent, { backgroundColor: deckTheme.accent }]}
                          testID={`improvement-tile-accent-${item.cardId}`}
                        />
                        <Text
                          style={styles.tileTitle}
                          numberOfLines={6}
                          testID={`improvement-tile-affirmation-${item.cardId}`}
                        >
                          {item.affirmacao}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>
      <View
        pointerEvents="box-none"
        style={globalNavigationOverlayStyle}
        testID="global-navigation-overlay"
      >
        <GlobalNavigation
          activeRoute="ImprovementCollection"
          onPressDeckCatalog={handleOpenDeckCatalog}
          onPressImprove={undefined}
        />
      </View>
      <Modal visible={selectedItem !== null} transparent animationType="none" onRequestClose={handleCloseItem}>
        <View style={styles.sheetRoot}>
          <Pressable
            style={styles.sheetDismissLayerPressable}
            onPress={handleCloseItem}
            accessibilityRole="button"
            testID="improvement-sheet-overlay"
          >
            <Animated.View style={[styles.sheetDismissLayer, sheetOverlayAnimatedStyle]} pointerEvents="none" />
          </Pressable>
          {selectedItem ? (
            <ImprovementDetailSheet
              item={selectedItem}
              deckTheme={selectedItemDeckTheme}
              paddingBottom={insets.bottom + SPACING.lg}
              onClose={handleCloseItem}
            />
          ) : null}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  scrollView: {
    flex: 1,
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
    alignItems: 'center',
  },
  title: {
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
    fontSize: 15,
    lineHeight: 15,
    textAlign: 'center',
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.regular,
    fontSize: TYPE_SCALE.body,
    lineHeight: TYPE_SCALE.body,
    textAlign: 'center',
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
  gallerySection: {
    gap: SPACING.lg,
  },
  masonryColumns: {
    flexDirection: 'row',
    gap: SPACING.md,
    alignItems: 'flex-start',
  },
  masonryColumn: {
    flex: 1,
    gap: SPACING.md,
  },
  tile: {
    borderRadius: RADII.softCard,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: COLORS.shadow,
    shadowOpacity: 0.05,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 12 },
  },
  tilePressed: {
    opacity: 0.88,
  },
  tileAccent: {
    height: 3,
    width: '100%',
  },
  tileTitle: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xl,
    color: COLORS.text,
    fontSize: 16,
    lineHeight: 28,
    fontWeight: FONT_WEIGHT.regular,
    fontFamily: FONT_FAMILIES.regular,
  },
  sheetRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheetDismissLayerPressable: {
    ...StyleSheet.absoluteFillObject,
  },
  sheetDismissLayer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: withAlpha(COLORS.ink, SHEET_OVERLAY_OPACITY),
    ...Platform.select({
      web: {
        backdropFilter: 'blur(1px)',
        WebkitBackdropFilter: 'blur(1px)',
      },
      default: {},
    }),
  },
  sheetWrap: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xl,
  },
  sheetCard: {
    borderTopLeftRadius: RADII.softCard,
    borderTopRightRadius: RADII.softCard,
    backgroundColor: withAlpha(COLORS.surface, 0.98),
    borderWidth: 1,
    borderColor: withAlpha(COLORS.textSecondary, 0.12),
    overflow: 'hidden',
    maxHeight: 560,
  },
  sheetDragHeader: {
    width: '100%',
  },
  sheetAccent: {
    height: SPACING.xs,
    width: '100%',
  },
  sheetHandleHitArea: {
    alignItems: 'center',
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xs,
  },
  sheetHandle: {
    width: 52,
    height: 5,
    borderRadius: RADII.pill,
    backgroundColor: withAlpha(COLORS.textMuted, 0.28),
  },
  sheetContent: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
    gap: SPACING.lg,
  },
  sheetHeader: {
    gap: SPACING.xs,
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: withAlpha(COLORS.textSecondary, 0.12),
  },
  cardEyebrow: {
    color: COLORS.textMuted,
    fontFamily: FONT_FAMILIES.medium,
    fontSize: TYPE_SCALE.sm,
    fontWeight: FONT_WEIGHT.medium,
    letterSpacing: 1.2,
    textAlign: 'left',
  },
  cardDeckTitle: {
    color: COLORS.text,
    fontFamily: FONT_FAMILIES.medium,
    fontSize: TYPE_SCALE.sm,
    fontWeight: FONT_WEIGHT.medium,
    textAlign: 'center',
  },
  sheetTitle: {
    color: COLORS.text,
    fontFamily: FONT_FAMILIES.semibold,
    fontSize: TYPE_SCALE.body,
    lineHeight: 20,
    fontWeight: FONT_WEIGHT.semibold,
  },
  detailSection: {
    gap: SPACING.sm,
  },
  stepsSection: {
    paddingTop: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: withAlpha(COLORS.textSecondary, 0.12),
  },
  dicaText: {
    fontSize: TYPE_SCALE.body,
    lineHeight: 24,
    color: COLORS.bodySlate,
    fontFamily: FONT_FAMILIES.regular,
    textAlign: 'left',
  },
  passosBox: {
    gap: SPACING.compact,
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
