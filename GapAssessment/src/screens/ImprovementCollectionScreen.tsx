import React, { useCallback, useContext, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { ImprovementReviewStack } from '../components/ImprovementReviewStack';
import type { ImprovementCollectionScreenProps } from '../navigation/types';
import { useLocale } from '../i18n/LocaleContext';
import {
  GLOBAL_NAV_FLOATING_OFFSET,
  GLOBAL_NAV_SCROLL_CLEARANCE,
  GlobalNavigation,
} from '../components/GlobalNavigation';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE, ZERO_INSETS, withAlpha } from '../theme/tokens';
import { WEB_APP_FOREGROUND_FRAME, getScreenFrameStyle } from '../theme/layout';
import { loadImprovementCollection, type ImprovementCollectionSnapshot } from './improvementCollectionData';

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

export function ImprovementCollectionScreen({ navigation }: ImprovementCollectionScreenProps) {
  const { t, locale } = useLocale();
  const insets = useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;
  const prefersReducedMotion = useReducedMotionPreference(null) ?? false;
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
  const [hasLoadError, setHasLoadError] = useState(false);

  const handleOpenDeckCatalog = useCallback(() => {
    navigation.replace('Home');
  }, [navigation]);

  const reloadCollection = useCallback(async () => {
    setIsLoading(true);

    try {
      setSnapshot(await loadImprovementCollection(locale));
      setHasLoadError(false);
    } catch {
      setSnapshot(null);
      setHasLoadError(true);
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

        {!isLoading && hasLoadError ? (
          <View style={styles.stateCard} testID="improvement-state-error">
            <Text style={styles.stateTitle}>{t('improvement.error.title')}</Text>
            <Text style={styles.stateBody}>{t('improvement.error.body')}</Text>
            <View style={styles.stateActions}>
              <Pressable
                onPress={() => {
                  void reloadCollection();
                }}
                style={({ pressed }) => [styles.primaryAction, pressed && styles.tilePressed]}
                accessibilityRole="button"
                accessibilityLabel={t('common.tryAgain')}
              >
                <Text style={styles.primaryActionText}>{t('common.tryAgain')}</Text>
              </Pressable>
              <Pressable
                onPress={handleOpenDeckCatalog}
                style={({ pressed }) => [styles.secondaryAction, pressed && styles.tilePressed]}
                accessibilityRole="button"
                accessibilityLabel={t('common.back')}
              >
                <Text style={styles.secondaryActionText}>{t('common.back')}</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {!isLoading && snapshot?.hasSavedAnswers && items.length === 0 ? (
          <EmptyStateCard
            title={t('improvement.clear.title')}
            body={t('improvement.clear.body')}
            testID="improvement-state-clear"
          />
        ) : null}

        {!isLoading && items.length > 0 ? (
          <View style={styles.gallerySection}>
            <ImprovementReviewStack items={items} isReducedMotion={prefersReducedMotion} />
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
    flexShrink: 1,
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
  stateActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    paddingTop: SPACING.sm,
  },
  primaryAction: {
    minHeight: 44,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.lg,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.successFill,
  },
  primaryActionText: {
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.medium,
    fontSize: TYPE_SCALE.body,
    fontWeight: FONT_WEIGHT.medium,
  },
  secondaryAction: {
    minHeight: 44,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.lg,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.paperBurn,
    borderWidth: 1,
    borderColor: withAlpha(COLORS.textSecondary, 0.12),
  },
  secondaryActionText: {
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.medium,
    fontSize: TYPE_SCALE.body,
    fontWeight: FONT_WEIGHT.medium,
  },
  tilePressed: {
    opacity: 0.88,
  },
  gallerySection: {
    gap: SPACING.lg,
  },
});
