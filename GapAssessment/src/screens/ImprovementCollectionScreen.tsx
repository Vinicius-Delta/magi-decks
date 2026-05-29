import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import type { EntryRitualScreenProps } from '../navigation/types';
import { useLocale } from '../i18n/LocaleContext';
import {
  GLOBAL_NAV_FLOATING_OFFSET,
  GLOBAL_NAV_SCROLL_CLEARANCE,
  GlobalNavigation,
} from '../components/GlobalNavigation';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE, ZERO_INSETS, withAlpha } from '../theme/tokens';
import { WEB_APP_FOREGROUND_FRAME, getScreenFrameStyle } from '../theme/layout';
import {
  completeEntryRitualFocus,
  loadEntryRitualSnapshot,
  revealEntryRitualFocus,
  type EntryRitualSnapshot,
} from './entryRitualData';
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

function FacedownRitualCard({
  kicker,
  body,
  tapHint,
  onPress,
}: {
  kicker: string;
  body: string;
  tapHint: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.facedownCardPressable, pressed && styles.tilePressed]}
      accessibilityRole="button"
      accessibilityLabel={tapHint}
      testID="entry-ritual-pre-reveal"
    >
      <View style={styles.facedownCardBackdrop}>
        <View style={styles.facedownCardBack}>
          <Text style={styles.focusEyebrow}>{kicker}</Text>
          <View style={styles.facedownPattern}>
            <View style={styles.facedownPatternRing} />
            <View style={styles.facedownPatternStripe} />
            <View style={styles.facedownPatternStripeShort} />
          </View>
          <Text style={styles.facedownBody}>{body}</Text>
          <Text style={styles.facedownTapHint}>{tapHint}</Text>
        </View>
      </View>
    </Pressable>
  );
}

function CelebrationBurst() {
  const isReducedMotion = useReducedMotionPreference() === true;
  const pulse = useSharedValue(isReducedMotion ? 1 : 0);
  const driftA = useSharedValue(isReducedMotion ? 1 : 0);
  const driftB = useSharedValue(isReducedMotion ? 1 : 0);
  const driftC = useSharedValue(isReducedMotion ? 1 : 0);

  useEffect(() => {
    if (isReducedMotion) {
      pulse.value = 1;
      driftA.value = 1;
      driftB.value = 1;
      driftC.value = 1;
      return;
    }

    pulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) }),
        withTiming(0, { duration: 900, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      false
    );
    driftA.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1100, easing: Easing.out(Easing.cubic) }),
        withTiming(0, { duration: 1100, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      false
    );
    driftB.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1000, easing: Easing.out(Easing.cubic) }),
        withTiming(0, { duration: 1000, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      false
    );
    driftC.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1200, easing: Easing.out(Easing.cubic) }),
        withTiming(0, { duration: 1200, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      false
    );
  }, [driftA, driftB, driftC, isReducedMotion, pulse]);

  const haloStyle = useAnimatedStyle(() => ({
    opacity: 0.18 + pulse.value * 0.16,
    transform: [{ scale: 0.92 + pulse.value * 0.14 }],
  }));
  const particleAStyle = useAnimatedStyle(() => ({
    opacity: 0.42 + driftA.value * 0.22,
    transform: [{ translateY: -6 - driftA.value * 14 }, { translateX: -12 - driftA.value * 10 }],
  }));
  const particleBStyle = useAnimatedStyle(() => ({
    opacity: 0.4 + driftB.value * 0.24,
    transform: [{ translateY: -4 - driftB.value * 16 }, { translateX: driftB.value * 14 }],
  }));
  const particleCStyle = useAnimatedStyle(() => ({
    opacity: 0.35 + driftC.value * 0.2,
    transform: [{ translateY: 2 - driftC.value * 12 }, { translateX: -4 + driftC.value * 12 }],
  }));

  return (
    <View style={styles.celebrationShell} testID="entry-ritual-celebration">
      <Animated.View style={[styles.celebrationHalo, haloStyle]} />
      <Animated.View style={[styles.celebrationParticle, styles.celebrationParticleLeft, particleAStyle]} />
      <Animated.View style={[styles.celebrationParticle, styles.celebrationParticleRight, particleBStyle]} />
      <Animated.View style={[styles.celebrationParticle, styles.celebrationParticleCenter, particleCStyle]} />
      <View style={styles.celebrationCore}>
        <Text style={styles.celebrationCoreText}>OK</Text>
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

  const handleReveal = useCallback(async () => {
    setIsLoading(true);

    try {
      setSnapshot(await revealEntryRitualFocus(locale));
      setHasLoadError(false);
    } catch {
      setSnapshot(null);
      setHasLoadError(true);
    } finally {
      setIsLoading(false);
    }
  }, [locale]);

  const handleComplete = useCallback(async () => {
    if (!selectedItem) {
      return;
    }

    setIsLoading(true);

    try {
      setSnapshot(await completeEntryRitualFocus(selectedItem, locale));
      setHasLoadError(false);
    } catch {
      setSnapshot(null);
      setHasLoadError(true);
    } finally {
      setIsLoading(false);
    }
  }, [locale, selectedItem]);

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

        {!isLoading && snapshot?.status === 'pre-reveal' ? (
          <View style={styles.ritualSection}>
            <FacedownRitualCard
              kicker={t('entryRitual.preReveal.kicker')}
              body={t('entryRitual.preReveal.body')}
              tapHint={t('entryRitual.preReveal.tapHint')}
              onPress={() => {
                void handleReveal();
              }}
            />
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
            <View style={styles.stateActions}>
              <Pressable
                onPress={() => {
                  void handleComplete();
                }}
                style={({ pressed }) => [styles.primaryAction, pressed && styles.tilePressed]}
                accessibilityRole="button"
                accessibilityLabel={t('entryRitual.completed')}
                testID="entry-ritual-completed"
              >
                <Text style={styles.primaryActionText}>{t('entryRitual.completed')}</Text>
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

        {!isLoading && snapshot?.status === 'completion' && selectedItem ? (
          <View style={styles.ritualSection}>
            <CelebrationBurst />
            <RitualFocusCard
              item={selectedItem}
              eyebrow={t('entryRitual.focus.title')}
              body={t('entryRitual.completion.body')}
              sourceLabel={t('entryRitual.sourceLabel')}
              tipLabel={t('entryRitual.tipLabel')}
              stepsLabel={t('entryRitual.stepsLabel')}
              testID={`entry-ritual-completed-${selectedItem.cardId}`}
            />
          </View>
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
  facedownCardPressable: {
    borderRadius: RADII.softCard,
  },
  facedownCardBackdrop: {
    borderRadius: RADII.softCard,
    padding: 1,
    backgroundColor: withAlpha(COLORS.textSecondary, 0.16),
  },
  facedownCardBack: {
    minHeight: 264,
    padding: SPACING.xl,
    borderRadius: RADII.softCard,
    backgroundColor: withAlpha(COLORS.ink, 0.96),
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.lg,
  },
  facedownPattern: {
    width: 156,
    height: 156,
    borderRadius: RADII.softCard,
    borderWidth: 1,
    borderColor: withAlpha(COLORS.paperBurn, 0.28),
    backgroundColor: withAlpha(COLORS.paperBurn, 0.08),
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  facedownPatternRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1,
    borderColor: withAlpha(COLORS.paperBurn, 0.48),
  },
  facedownPatternStripe: {
    width: 84,
    height: 8,
    borderRadius: RADII.pill,
    backgroundColor: withAlpha(COLORS.paperBurn, 0.42),
  },
  facedownPatternStripeShort: {
    width: 56,
    height: 8,
    borderRadius: RADII.pill,
    backgroundColor: withAlpha(COLORS.paperBurn, 0.24),
  },
  facedownBody: {
    color: withAlpha(COLORS.surface, 0.88),
    fontFamily: FONT_FAMILIES.regular,
    fontSize: TYPE_SCALE.body,
    lineHeight: 24,
    textAlign: 'center',
    maxWidth: 360,
  },
  facedownTapHint: {
    color: COLORS.paperBurn,
    fontFamily: FONT_FAMILIES.medium,
    fontSize: TYPE_SCALE.label,
    fontWeight: FONT_WEIGHT.medium,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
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
  celebrationShell: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
  },
  celebrationHalo: {
    position: 'absolute',
    width: 124,
    height: 124,
    borderRadius: 62,
    backgroundColor: withAlpha(COLORS.successFill, 0.4),
  },
  celebrationParticle: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.paperBurn,
  },
  celebrationParticleLeft: {
    left: '34%',
    top: 28,
  },
  celebrationParticleRight: {
    right: '34%',
    top: 34,
  },
  celebrationParticleCenter: {
    top: 16,
  },
  celebrationCore: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.successFill,
    borderWidth: 1,
    borderColor: withAlpha(COLORS.ink, 0.08),
  },
  celebrationCoreText: {
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.semibold,
    fontSize: TYPE_SCALE.section,
    fontWeight: FONT_WEIGHT.semibold,
    letterSpacing: 1.2,
  },
});
