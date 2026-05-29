import React, { useCallback, useContext, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import type { EntryRitualScreenProps } from '../navigation/types';
import { useLocale } from '../i18n/LocaleContext';
import {
  GLOBAL_NAV_FLOATING_OFFSET,
  GLOBAL_NAV_SCROLL_CLEARANCE,
  GlobalNavigation,
} from '../components/GlobalNavigation';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE, ZERO_INSETS, withAlpha } from '../theme/tokens';
import { WEB_APP_FOREGROUND_FRAME, getScreenFrameStyle } from '../theme/layout';
import { loadEntryRitualSnapshot, startEntryRitualFocus, type EntryRitualSnapshot } from './entryRitualData';
import type { EntryRitualFocusItem } from '../storage/entryRitualStorage';

function EmptyStateCard({
  title,
  body,
  testID,
  children,
}: {
  title: string;
  body: string;
  testID: string;
  children?: React.ReactNode;
}) {
  return (
    <View style={styles.stateCard} testID={testID}>
      <Text style={styles.stateTitle}>{title}</Text>
      <Text style={styles.stateBody}>{body}</Text>
      {children}
    </View>
  );
}

function RitualFocusCard({
  item,
  eyebrow,
  body,
  sourceLabel,
  tipLabel,
  stepsLabel,
  testID,
}: {
  item: EntryRitualFocusItem;
  eyebrow: string;
  body: string;
  sourceLabel: string;
  tipLabel: string;
  stepsLabel: string;
  testID: string;
}) {
  return (
    <View style={styles.focusCard} testID={testID}>
      <Text style={styles.focusEyebrow}>{eyebrow}</Text>
      <Text style={styles.focusTitle}>{item.affirmacao}</Text>
      <Text style={styles.focusBody}>{body}</Text>

      <View style={styles.focusSection}>
        <Text style={styles.focusSectionLabel}>{sourceLabel}</Text>
        <Text style={styles.focusSectionValue}>{item.deckTitle}</Text>
      </View>

      <View style={styles.focusSection}>
        <Text style={styles.focusSectionLabel}>{tipLabel}</Text>
        <Text style={styles.focusSectionValue}>{item.dica}</Text>
      </View>

      <View style={styles.focusSection}>
        <Text style={styles.focusSectionLabel}>{stepsLabel}</Text>
        <View style={styles.stepList}>
          {item.passos.map((step, stepIndex) => (
            <View key={`${item.cardId}-step-${stepIndex + 1}`} style={styles.stepRow}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>{stepIndex + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

export function ImprovementCollectionScreen({ navigation }: EntryRitualScreenProps) {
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
  const [snapshot, setSnapshot] = useState<EntryRitualSnapshot | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);

  const handleOpenDeckCatalog = useCallback(() => {
    navigation.replace('Home');
  }, [navigation]);

  const reloadCollection = useCallback(async () => {
    setIsLoading(true);

    try {
      setSnapshot(await loadEntryRitualSnapshot(locale));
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

  const selectedItem = snapshot?.selectedItem ?? null;

  const handleStartNow = useCallback(async () => {
    if (!selectedItem) {
      return;
    }

    await startEntryRitualFocus(selectedItem);
    await reloadCollection();
  }, [reloadCollection, selectedItem]);

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.content, WEB_APP_FOREGROUND_FRAME, screenFrameStyle]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerBlock} testID="entry-ritual-screen">
          <Text style={styles.title}>{t('entryRitual.title')}</Text>
          <Text style={styles.subtitle}>{t('entryRitual.subtitle')}</Text>
        </View>

        {isLoading ? <View style={styles.loadingCard} testID="entry-ritual-loading" /> : null}

        {!isLoading && hasLoadError ? (
          <View style={styles.stateCard} testID="entry-ritual-state-error">
            <Text style={styles.stateTitle}>{t('entryRitual.error.title')}</Text>
            <Text style={styles.stateBody}>{t('entryRitual.error.body')}</Text>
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

        {!isLoading && snapshot?.status === 'locked' ? (
          <EmptyStateCard
            title={t('entryRitual.locked.title')}
            body={t('entryRitual.locked.body')}
            testID="entry-ritual-state-locked"
          >
            <View style={styles.stateActions}>
              <Pressable
                onPress={handleOpenDeckCatalog}
                style={({ pressed }) => [styles.secondaryAction, pressed && styles.tilePressed]}
                accessibilityRole="button"
                accessibilityLabel={t('common.back')}
              >
                <Text style={styles.secondaryActionText}>{t('entryRitual.continue')}</Text>
              </Pressable>
            </View>
          </EmptyStateCard>
        ) : null}

        {!isLoading && snapshot?.status === 'no-focus' ? (
          <EmptyStateCard
            title={t('entryRitual.noFocus.title')}
            body={t('entryRitual.noFocus.body')}
            testID="entry-ritual-state-no-focus"
          >
            <View style={styles.stateActions}>
              <Pressable
                onPress={handleOpenDeckCatalog}
                style={({ pressed }) => [styles.secondaryAction, pressed && styles.tilePressed]}
                accessibilityRole="button"
                accessibilityLabel={t('common.back')}
              >
                <Text style={styles.secondaryActionText}>{t('entryRitual.continue')}</Text>
              </Pressable>
            </View>
          </EmptyStateCard>
        ) : null}

        {!isLoading && snapshot?.status === 'completion' && selectedItem ? (
          <EmptyStateCard
            title={t('entryRitual.completion.title')}
            body={t('entryRitual.completion.body')}
            testID="entry-ritual-state-completion"
          >
            <View style={styles.stateActions}>
              <Pressable
                onPress={handleOpenDeckCatalog}
                style={({ pressed }) => [styles.secondaryAction, pressed && styles.tilePressed]}
                accessibilityRole="button"
                accessibilityLabel={t('common.back')}
              >
                <Text style={styles.secondaryActionText}>{t('entryRitual.continue')}</Text>
              </Pressable>
            </View>
          </EmptyStateCard>
        ) : null}

        {!isLoading && snapshot?.status === 'recommendation' && selectedItem ? (
          <View style={styles.ritualSection} testID="entry-ritual-recommendation">
            <RitualFocusCard
              item={selectedItem}
              eyebrow={t('entryRitual.recommendation.kicker')}
              body={t('entryRitual.recommendation.body')}
              sourceLabel={t('entryRitual.sourceLabel')}
              tipLabel={t('entryRitual.tipLabel')}
              stepsLabel={t('entryRitual.stepsLabel')}
              testID={`entry-ritual-item-${selectedItem.cardId}`}
            />

            <View style={styles.stateActions}>
              <Pressable
                onPress={() => {
                  void handleStartNow();
                }}
                style={({ pressed }) => [styles.primaryAction, pressed && styles.tilePressed]}
                accessibilityRole="button"
                accessibilityLabel={t('entryRitual.startNow')}
                testID="entry-ritual-start-now"
              >
                <Text style={styles.primaryActionText}>{t('entryRitual.startNow')}</Text>
              </Pressable>
              <Pressable
                onPress={handleOpenDeckCatalog}
                style={({ pressed }) => [styles.secondaryAction, pressed && styles.tilePressed]}
                accessibilityRole="button"
                accessibilityLabel={t('entryRitual.later')}
                testID="entry-ritual-later"
              >
                <Text style={styles.secondaryActionText}>{t('entryRitual.later')}</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {!isLoading && snapshot?.status === 'focus' && selectedItem ? (
          <View style={styles.ritualSection} testID="entry-ritual-focus-surface">
            <RitualFocusCard
              item={selectedItem}
              eyebrow={t('entryRitual.focus.title')}
              body={t('entryRitual.focus.body')}
              sourceLabel={t('entryRitual.sourceLabel')}
              tipLabel={t('entryRitual.tipLabel')}
              stepsLabel={t('entryRitual.stepsLabel')}
              testID={`entry-ritual-focus-${selectedItem.cardId}`}
            />
          </View>
        ) : null}

        {!isLoading && snapshot?.status === 'completion' && selectedItem ? (
          <RitualFocusCard
            item={selectedItem}
            eyebrow={t('entryRitual.focus.title')}
            body={t('entryRitual.completion.body')}
            sourceLabel={t('entryRitual.sourceLabel')}
            tipLabel={t('entryRitual.tipLabel')}
            stepsLabel={t('entryRitual.stepsLabel')}
            testID={`entry-ritual-completed-${selectedItem.cardId}`}
          />
        ) : null}
      </ScrollView>
      <View
        pointerEvents="box-none"
        style={globalNavigationOverlayStyle}
        testID="global-navigation-overlay"
      >
        <GlobalNavigation
          activeRoute="EntryRitual"
          onPressDeckCatalog={handleOpenDeckCatalog}
          onPressEntryRitual={undefined}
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
  ritualSection: {
    gap: SPACING.lg,
  },
  focusCard: {
    padding: SPACING.xl,
    borderRadius: RADII.softCard,
    backgroundColor: withAlpha(COLORS.surface, 0.96),
    borderWidth: 1,
    borderColor: withAlpha(COLORS.textSecondary, 0.14),
    gap: SPACING.md,
  },
  focusEyebrow: {
    color: COLORS.textMuted,
    fontFamily: FONT_FAMILIES.medium,
    fontSize: TYPE_SCALE.label,
    fontWeight: FONT_WEIGHT.medium,
    letterSpacing: 0.8,
  },
  focusTitle: {
    color: COLORS.text,
    fontFamily: FONT_FAMILIES.semibold,
    fontSize: TYPE_SCALE.section,
    fontWeight: FONT_WEIGHT.semibold,
  },
  focusBody: {
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.regular,
    fontSize: TYPE_SCALE.body,
    lineHeight: 24,
  },
  focusSection: {
    gap: SPACING.xs,
  },
  focusSectionLabel: {
    color: COLORS.textMuted,
    fontFamily: FONT_FAMILIES.medium,
    fontSize: TYPE_SCALE.label,
    fontWeight: FONT_WEIGHT.medium,
    letterSpacing: 0.8,
  },
  focusSectionValue: {
    color: COLORS.text,
    fontFamily: FONT_FAMILIES.regular,
    fontSize: TYPE_SCALE.body,
    lineHeight: 24,
    flexShrink: 1,
  },
  stepList: {
    gap: SPACING.sm,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  stepBadge: {
    minWidth: 28,
    minHeight: 28,
    borderRadius: RADII.pill,
    backgroundColor: withAlpha(COLORS.paperBurn, 0.92),
    borderWidth: 1,
    borderColor: withAlpha(COLORS.textSecondary, 0.12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBadgeText: {
    color: COLORS.text,
    fontFamily: FONT_FAMILIES.semibold,
    fontSize: TYPE_SCALE.label,
    fontWeight: FONT_WEIGHT.semibold,
  },
  stepText: {
    flex: 1,
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.regular,
    fontSize: TYPE_SCALE.body,
    lineHeight: 24,
    flexShrink: 1,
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
});
