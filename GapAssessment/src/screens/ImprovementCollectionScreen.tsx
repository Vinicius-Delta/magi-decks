import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Animated, {
  cancelAnimation,
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import type { EntryRitualScreenProps } from '../navigation/types';
import { useLocale } from '../i18n/LocaleContext';
import {
  GLOBAL_NAV_SCROLL_CLEARANCE,
  GlobalNavigationOverlay,
  useGlobalNavigationVisibility,
} from '../components/GlobalNavigation';
import { ReviewFocusCard } from '../components/ReviewFocusCard';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE, ZERO_INSETS, withAlpha } from '../theme/tokens';
import { WEB_APP_FOREGROUND_FRAME, getScreenFrameStyle } from '../theme/layout';
import { triggerSonicFeedback } from '../utils/sonicFeedback';
import {
  completeEntryRitualFocus,
  loadEntryRitualSnapshot,
  revealEntryRitualFocus,
  scheduleEntryRitualReminder,
  type EntryRitualSnapshot,
} from './entryRitualData';
const ENTRY_RITUAL_EASE = Easing.bezier(0.16, 1, 0.3, 1);
const ENTRY_RITUAL_EASE_SOFT = Easing.bezier(0.22, 1, 0.36, 1);
const ENTRY_RITUAL_FLIP_EASE = Easing.bezier(0.25, 1, 0.5, 1);
const FACEDOWN_CARD_WIDTH = 312;
const DAILY_LOCK_COUNTDOWN_REFRESH_MS = 1000;

function getRemainingDailyLockMs(nowMs: number): number {
  const nextDayBoundary = new Date(nowMs);
  nextDayBoundary.setHours(24, 0, 0, 0);
  return Math.max(0, nextDayBoundary.getTime() - nowMs);
}

function formatRemainingDailyLockTime(remainingMs: number): string {
  const totalMinutes = Math.max(1, Math.ceil(remainingMs / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const hoursPart = `${hours}h`;
  const minutesPart = `${minutes.toString().padStart(2, '0')}m`;
  return `${hoursPart} ${minutesPart}`;
}

function formatReminderTime(timestampMs: number, locale: string): string {
  return new Intl.DateTimeFormat(locale === 'pt-BR' ? 'pt-BR' : 'en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(timestampMs));
}

const ENTRY_RITUAL_MOTION = {
  routeEnter: {
    screen: 520,
    header: 460,
    content: 520,
    headerDelay: 90,
    contentDelay: 170,
  },
  stateSwap: {
    in: 280,
  },
  reveal: {
    flip: 800,
    flipExit: 150,
    handoffDelay: 260,
  },
  focusSettle: 460,
  reduced: 110,
} as const;

type EntryRitualRenderableStatus = EntryRitualSnapshot['status'] | 'loading' | 'error';
type RitualCardStackVariant = 'full' | 'card';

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

function LockedRitualState({
  kicker,
  body,
  ribbonLabel,
  children,
}: {
  kicker: string;
  body: string;
  ribbonLabel: string;
  children?: React.ReactNode;
}) {
  return (
    <View style={styles.lockedState} testID="entry-ritual-state-locked">
      <View style={styles.ritualStamp}>
        <View style={styles.ritualStampRule} />
        <Text style={styles.ritualStampText}>{kicker}</Text>
        <View style={styles.ritualStampRule} />
      </View>
      <View style={styles.lockedCardShell}>
        <RitualCardStack variant="card">
          <View style={styles.lockedCardFace}>
            <View style={styles.lockedRibbon} pointerEvents="none">
              <Text style={styles.lockedRibbonText}>{ribbonLabel}</Text>
            </View>
            <FacedownCardArtwork />
          </View>
        </RitualCardStack>
      </View>
      <View style={styles.lockedCopyBlock}>
        <Text style={styles.lockedBody}>{body}</Text>
        {children}
      </View>
    </View>
  );
}

const RITUAL_STACK_MIN_HEIGHT = 240;
const FACEDOWN_STACK_MIN_HEIGHT = 420;

function RitualCardStack({
  children,
  motionStyle,
  variant = 'full',
}: {
  children: React.ReactNode;
  motionStyle?: object;
  variant?: RitualCardStackVariant;
}) {
  const isCardVariant = variant === 'card';

  return (
    <Animated.View style={[styles.cardStackContainer, isCardVariant && styles.cardStackContainerCard, motionStyle]}>
      <View
        testID="entry-ritual-stack-back"
        style={[styles.decorativeCardBack, isCardVariant && styles.decorativeCardBackCard]}
      />
      <View
        testID="entry-ritual-stack-front"
        style={[styles.decorativeCardFront, isCardVariant && styles.decorativeCardFrontCard]}
      />
      <View style={styles.cardStackForeground}>{children}</View>
    </Animated.View>
  );
}

function FacedownCardArtwork() {
  return (
    <View style={styles.facedownArtwork} pointerEvents="none">
      <View style={[styles.facedownSpoke, { transform: [{ rotate: '0deg' }] }]} />
      <View style={[styles.facedownSpoke, { transform: [{ rotate: '22.5deg' }] }]} />
      <View style={[styles.facedownSpoke, { transform: [{ rotate: '45deg' }] }]} />
      <View style={[styles.facedownSpoke, { transform: [{ rotate: '67.5deg' }] }]} />
      <View style={[styles.facedownSpoke, { transform: [{ rotate: '90deg' }] }]} />
      <View style={[styles.facedownSpoke, { transform: [{ rotate: '112.5deg' }] }]} />
      <View style={[styles.facedownSpoke, { transform: [{ rotate: '135deg' }] }]} />
      <View style={[styles.facedownSpoke, { transform: [{ rotate: '157.5deg' }] }]} />
      <View style={styles.facedownSpokeRing} />
      <View style={styles.facedownSeal}>
        <View style={styles.facedownSealOuter}>
          <View style={styles.facedownSealInner}>
            <View style={styles.facedownSealGlyphLine1} />
            <View style={styles.facedownSealGlyphLine2} />
            <View style={styles.facedownSealGlyphLine3} />
          </View>
        </View>
      </View>
    </View>
  );
}

function FacedownRitualCard({
  kicker,
  tapHint,
  onPress,
  isReducedMotion,
  isFlipping,
  flipFrontStyle,
  flipBackStyle,
  flipRevealedItem,
  flipStageExitStyle,
}: {
  kicker: string;
  tapHint: string;
  onPress: () => void;
  isReducedMotion: boolean;
  isFlipping: boolean;
  flipFrontStyle: object;
  flipBackStyle: object;
  flipRevealedItem: EntryRitualSnapshot['selectedItem'] | null;
  flipStageExitStyle: object;
}) {
  const idleLift = useSharedValue(isReducedMotion ? 1 : 0);

  useEffect(() => {
    if (isReducedMotion) {
      idleLift.value = 1;
      return;
    }

    idleLift.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1400, easing: ENTRY_RITUAL_EASE }),
        withTiming(0, { duration: 1500, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      false
    );
  }, [idleLift, isReducedMotion]);

  const buttonExitProgress = useSharedValue(0);

  useEffect(() => {
    if (isFlipping) {
      cancelAnimation(idleLift);
      idleLift.value = withTiming(0, { duration: 200, easing: ENTRY_RITUAL_EASE });
      buttonExitProgress.value = withTiming(1, { duration: 220, easing: ENTRY_RITUAL_FLIP_EASE });
    }
  }, [isFlipping, idleLift, buttonExitProgress]);

  const buttonExitStyle = useAnimatedStyle(() => ({
    opacity: interpolate(buttonExitProgress.value, [0, 1], [1, 0], Extrapolation.CLAMP),
  }));

  const cardIdleStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -3 * idleLift.value }],
  }));

  return (
    <Animated.View style={[styles.facedownStage, flipStageExitStyle]}>
      <View style={styles.ritualStamp}>
        <View style={styles.ritualStampRule} />
        <Text style={styles.ritualStampText}>{kicker}</Text>
        <View style={styles.ritualStampRule} />
      </View>
      <Animated.View style={[styles.facedownCardMotionShell, cardIdleStyle]}>
        <View style={styles.facedownAura} pointerEvents="none">
          <View style={styles.facedownAuraPrimary} />
          <View style={styles.facedownAuraSecondary} />
        </View>
        <View style={styles.flipContainer}>
          <Animated.View style={[styles.flipFaceFront, flipFrontStyle]}>
            <RitualCardStack>
              <Pressable
                onPress={onPress}
                style={({ pressed }) => [styles.facedownCardPressable, pressed && styles.tilePressed]}
                accessibilityRole="button"
                accessibilityLabel={tapHint}
                testID="entry-ritual-pre-reveal"
              >
                <View style={styles.facedownCardFace}>
                  <FacedownCardArtwork />
                </View>
              </Pressable>
            </RitualCardStack>
          </Animated.View>
          {flipRevealedItem ? (
            <Animated.View style={[styles.flipFaceBack, flipBackStyle]}>
              <RitualCardStack>
                <ReviewFocusCard
                  deckId={flipRevealedItem.deckId}
                  tituloAcao={flipRevealedItem.tituloAcao}
                  dica={flipRevealedItem.dica}
                  passos={flipRevealedItem.passos}
                  testID="entry-ritual-flip-back"
                  variant="ritual"
                />
              </RitualCardStack>
            </Animated.View>
          ) : null}
        </View>
      </Animated.View>
      <Animated.View style={[styles.facedownCopyBlock, buttonExitStyle]}>
        <Pressable
          onPress={onPress}
          style={({ pressed }) => [styles.facedownRevealAction, pressed && styles.tilePressed]}
          accessibilityRole="button"
          accessibilityLabel={tapHint}
          testID="entry-ritual-pre-reveal-action"
        >
          <Text style={styles.facedownRevealActionText}>{tapHint}</Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

export function ImprovementCollectionScreen({ navigation }: EntryRitualScreenProps) {
  const { t, locale } = useLocale();
  const isReducedMotion = useReducedMotionPreference() === true;
  const insets = useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;
  const screenFrameStyle = useMemo(
    () => getScreenFrameStyle(insets, { bottom: SPACING.xl + GLOBAL_NAV_SCROLL_CLEARANCE }),
    [insets]
  );
  const focusScreenFrameStyle = useMemo(() => getScreenFrameStyle(insets, { bottom: 0 }), [insets]);
  const focusFooterInsetStyle = useMemo(
    () => ({ paddingBottom: insets.bottom + GLOBAL_NAV_SCROLL_CLEARANCE + SPACING.md }),
    [insets.bottom]
  );
  const {
    isVisible: isGlobalNavigationVisible,
    handleScroll: handleGlobalNavigationScroll,
  } = useGlobalNavigationVisibility();
  const [snapshot, setSnapshot] = useState<EntryRitualSnapshot | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [remainingDailyLockMs, setRemainingDailyLockMs] = useState<number | null>(null);
  const [reminderFailureToast, setReminderFailureToast] = useState<string | null>(null);
  const [isSchedulingReminder, setIsSchedulingReminder] = useState(false);
  const [isCinematicRevealActive, setIsCinematicRevealActive] = useState(false);
  const [flipRevealedItem, setFlipRevealedItem] = useState<EntryRitualSnapshot['selectedItem'] | null>(null);
  const revealTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wasCinematicRevealRef = useRef(false);
  const previousSnapshotStatusRef = useRef<EntryRitualSnapshot['status'] | null>(null);
  const screenEnterProgress = useSharedValue(isReducedMotion ? 1 : 0);
  const contentEnterProgress = useSharedValue(isReducedMotion ? 1 : 0);
  const stateSwapProgress = useSharedValue(1);
  const revealFlipProgress = useSharedValue(0);
  const focusSettleProgress = useSharedValue(0);
  const stageExitProgress = useSharedValue(0);
  const wasFlipRevealSharedValue = useSharedValue(0);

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

  useEffect(() => {
    return () => {
      if (revealTimerRef.current) {
        clearTimeout(revealTimerRef.current);
        revealTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (snapshot?.status !== 'focus') {
      setRemainingDailyLockMs(null);
      return;
    }

    const refreshRemaining = () => {
      const remaining = getRemainingDailyLockMs(Date.now());
      setRemainingDailyLockMs(remaining);
      if (remaining <= 0) {
        void reloadCollection();
      }
    };

    refreshRemaining();
    const intervalId = setInterval(refreshRemaining, DAILY_LOCK_COUNTDOWN_REFRESH_MS);
    return () => {
      clearInterval(intervalId);
    };
  }, [reloadCollection, snapshot?.status]);

  useEffect(() => {
    if (isLoading || !snapshot) {
      return;
    }

    if (snapshot.status === 'completion' && previousSnapshotStatusRef.current !== 'completion') {
      triggerSonicFeedback('focus-complete');
    }

    previousSnapshotStatusRef.current = snapshot.status;
  }, [isLoading, snapshot]);

  const handleRetryLoad = useCallback(() => {
    void reloadCollection();
  }, [reloadCollection]);

  useEffect(() => {
    if (snapshot?.status !== 'focus') {
      setReminderFailureToast(null);
      setIsSchedulingReminder(false);
    }
  }, [snapshot?.status]);

  useFocusEffect(
    useCallback(() => {
      if (revealTimerRef.current) {
        clearTimeout(revealTimerRef.current);
        revealTimerRef.current = null;
      }
      setIsCinematicRevealActive(false);
      setFlipRevealedItem(null);
      cancelAnimation(revealFlipProgress);
      revealFlipProgress.value = 0;
      focusSettleProgress.value = 0;

      screenEnterProgress.value = 0;
      contentEnterProgress.value = 0;

      if (isReducedMotion) {
        screenEnterProgress.value = withTiming(1, { duration: ENTRY_RITUAL_MOTION.reduced });
        contentEnterProgress.value = withTiming(1, { duration: ENTRY_RITUAL_MOTION.reduced });
      } else {
        screenEnterProgress.value = withTiming(1, {
          duration: ENTRY_RITUAL_MOTION.routeEnter.screen,
          easing: ENTRY_RITUAL_EASE,
        });
        contentEnterProgress.value = withDelay(
          ENTRY_RITUAL_MOTION.routeEnter.contentDelay,
          withTiming(1, {
            duration: ENTRY_RITUAL_MOTION.routeEnter.content,
            easing: ENTRY_RITUAL_EASE,
          })
        );
      }

      void reloadCollection();
    }, [
      contentEnterProgress,
      focusSettleProgress,
      isReducedMotion,
      reloadCollection,
      revealFlipProgress,
      screenEnterProgress,
    ])
  );

  const selectedItem = snapshot?.selectedItem ?? null;
  const renderableStatus: EntryRitualRenderableStatus = isLoading
    ? 'loading'
    : hasLoadError
      ? 'error'
      : (snapshot?.status ?? 'loading');
  const shouldShowLoadingCard = isLoading && !isCinematicRevealActive;
  const shouldRenderPreReveal = snapshot?.status === 'pre-reveal' && (!isLoading || isCinematicRevealActive);

  useEffect(() => {
    if (wasCinematicRevealRef.current) {
      stateSwapProgress.value = 1;
      return;
    }
    stateSwapProgress.value = 0;
    stateSwapProgress.value = withTiming(1, {
      duration: isReducedMotion ? ENTRY_RITUAL_MOTION.reduced : ENTRY_RITUAL_MOTION.stateSwap.in,
      easing: ENTRY_RITUAL_EASE_SOFT,
    });
  }, [isReducedMotion, renderableStatus, stateSwapProgress]);

  useEffect(() => {
    if (renderableStatus !== 'focus') {
      focusSettleProgress.value = 0;
      return;
    }

    if (renderableStatus !== 'focus') {
      focusSettleProgress.value = 0;
      wasFlipRevealSharedValue.value = 0;
      return;
    }
    focusSettleProgress.value = 0;
    if (wasCinematicRevealRef.current) {
      wasCinematicRevealRef.current = false;
      wasFlipRevealSharedValue.value = 1;
      focusSettleProgress.value = withTiming(1, {
        duration: ENTRY_RITUAL_MOTION.reveal.flipExit,
        easing: ENTRY_RITUAL_FLIP_EASE,
      });
      return;
    }
    wasFlipRevealSharedValue.value = 0;
    focusSettleProgress.value = withDelay(
      isReducedMotion ? 0 : 36,
      withTiming(1, {
        duration: isReducedMotion ? ENTRY_RITUAL_MOTION.reduced : ENTRY_RITUAL_MOTION.focusSettle,
        easing: ENTRY_RITUAL_EASE,
      })
    );
  }, [focusSettleProgress, isReducedMotion, renderableStatus, wasFlipRevealSharedValue]);

  const handleReveal = useCallback(async () => {
    setIsLoading(true);

    try {
      const nextSnapshot = await revealEntryRitualFocus(locale);
      setSnapshot(nextSnapshot);
      setHasLoadError(false);
    } catch {
      setSnapshot(null);
      setHasLoadError(true);
    } finally {
      setIsLoading(false);
      setIsCinematicRevealActive(false);
    }
  }, [locale]);

  const handleRevealPress = useCallback(() => {
    if (isCinematicRevealActive) {
      return;
    }

    triggerSonicFeedback('ritual-reveal');

    if (isReducedMotion) {
      void handleReveal();
      return;
    }

    setIsCinematicRevealActive(true);
    revealFlipProgress.value = 0;
    revealFlipProgress.value = withTiming(1, {
      duration: ENTRY_RITUAL_MOTION.reveal.flip,
      easing: ENTRY_RITUAL_FLIP_EASE,
    });

    const minDelay = new Promise<void>((resolve) => {
      revealTimerRef.current = setTimeout(() => {
        revealTimerRef.current = null;
        resolve();
      }, ENTRY_RITUAL_MOTION.reveal.flip);
    });

    void (async () => {
      try {
        const [nextSnapshot] = await Promise.all([
          revealEntryRitualFocus(locale).then((snap) => {
            setFlipRevealedItem(snap.selectedItem ?? null);
            return snap;
          }),
          minDelay,
        ]);
        // Flip done — fade the pre-reveal stage out before swapping
        stageExitProgress.value = withTiming(1, {
          duration: ENTRY_RITUAL_MOTION.reveal.flipExit,
          easing: Easing.in(Easing.quad),
        });
        await new Promise<void>((resolve) => setTimeout(resolve, ENTRY_RITUAL_MOTION.reveal.flipExit));
        // Stage fully transparent — now mount the focus surface
        wasCinematicRevealRef.current = true;
        setSnapshot(nextSnapshot);
        setHasLoadError(false);
      } catch {
        stageExitProgress.value = 0;
        setSnapshot(null);
        setHasLoadError(true);
      } finally {
        setIsLoading(false);
        setIsCinematicRevealActive(false);
        setFlipRevealedItem(null);
        stageExitProgress.value = 0;
      }
    })();
  }, [handleReveal, isCinematicRevealActive, isReducedMotion, locale, revealFlipProgress, stageExitProgress]);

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

  const handleCompletePress = useCallback(() => {
    void handleComplete();
  }, [handleComplete]);

  const handleRemindLaterPress = useCallback(() => {
    if (!selectedItem || isSchedulingReminder) {
      return;
    }

    setReminderFailureToast(null);
    setIsSchedulingReminder(true);

    void (async () => {
      try {
        const result = await scheduleEntryRitualReminder(locale);

        if (result.status === 'scheduled') {
          navigation.replace('Home', {
            reminderToast: {
              message: t('entryRitual.reminder.successToast', {
                time: result.localTimeLabel,
              }),
            },
          });
          return;
        }

        if (result.status === 'denied') {
          setReminderFailureToast(t('entryRitual.reminder.failure.denied'));
          return;
        }

        if (result.status === 'unsupported') {
          setReminderFailureToast(t('entryRitual.reminder.failure.unsupported'));
          return;
        }

        setReminderFailureToast(t('entryRitual.reminder.failure.noTimeLeft'));
      } catch {
        setReminderFailureToast(t('entryRitual.error.body'));
      } finally {
        setIsSchedulingReminder(false);
      }
    })();
  }, [isSchedulingReminder, locale, navigation, selectedItem, t]);

  const screenEntryStyle = useAnimatedStyle(() => ({
    opacity: screenEnterProgress.value,
    transform: [{ translateY: interpolate(screenEnterProgress.value, [0, 1], [16, 0], Extrapolation.CLAMP) }],
  }));
  const contentEntryStyle = useAnimatedStyle(() => ({
    opacity: contentEnterProgress.value,
    transform: [{ translateY: interpolate(contentEnterProgress.value, [0, 1], [18, 0], Extrapolation.CLAMP) }],
  }));
  const stateSurfaceStyle = useAnimatedStyle(() => ({
    opacity: interpolate(stateSwapProgress.value, [0, 1], [0.16, 1], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(stateSwapProgress.value, [0, 1], [12, 0], Extrapolation.CLAMP) },
      { scale: interpolate(stateSwapProgress.value, [0, 1], [0.988, 1], Extrapolation.CLAMP) },
    ],
  }));
  const flipFrontStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 1200 },
      { rotateY: `${interpolate(revealFlipProgress.value, [0, 1], [0, -180], Extrapolation.CLAMP)}deg` },
    ],
  }));
  const flipBackStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 1200 },
      { rotateY: `${interpolate(revealFlipProgress.value, [0, 1], [180, 0], Extrapolation.CLAMP)}deg` },
    ],
  }));
  const flipStageExitStyle = useAnimatedStyle(() => ({
    opacity: interpolate(stageExitProgress.value, [0, 1], [1, 0], Extrapolation.CLAMP),
  }));
  const focusSurfaceStyle = useAnimatedStyle(() => ({
    opacity: focusSettleProgress.value,
    transform: [
      { translateY: interpolate(focusSettleProgress.value, [0, 1], [16 * (1 - wasFlipRevealSharedValue.value), 0], Extrapolation.CLAMP) },
      { scale: interpolate(focusSettleProgress.value, [0, 1], [1 - 0.018 * (1 - wasFlipRevealSharedValue.value), 1], Extrapolation.CLAMP) },
    ],
  }));
  const isFocusActive = !isLoading && snapshot?.status === 'focus' && selectedItem !== null;

  const ritualFocusActions = selectedItem ? (
    <View style={styles.ritualFocusActions}>
      <Pressable
        onPress={handleRemindLaterPress}
        style={({ pressed }) => [
          styles.ritualFocusButton,
          styles.ritualFocusButtonLater,
          pressed && styles.pressed,
        ]}
        disabled={isSchedulingReminder}
        accessibilityRole="button"
        accessibilityLabel={t('entryRitual.remindLater')}
        testID="entry-ritual-remind-later"
      >
        <Text style={styles.ritualFocusButtonText}>{t('entryRitual.remindLater')}</Text>
      </Pressable>
      <Pressable
        onPress={handleCompletePress}
        style={({ pressed }) => [
          styles.ritualFocusButton,
          styles.ritualFocusButtonCompleted,
          pressed && styles.pressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel={t('entryRitual.completed')}
        testID="entry-ritual-completed"
      >
        <Text style={styles.ritualFocusButtonText}>{t('entryRitual.completed')}</Text>
      </Pressable>
    </View>
  ) : null;

  return (
    <Animated.View style={[styles.screen, screenEntryStyle]} testID="entry-ritual-screen">
      {isFocusActive ? (
        <Animated.View
          style={[styles.focusScreen, WEB_APP_FOREGROUND_FRAME, focusScreenFrameStyle, contentEntryStyle]}
        >
          {remainingDailyLockMs !== null ? (
            <View style={styles.focusHeader} testID="entry-ritual-daily-lock-countdown">
              <View style={styles.dailyLockCountdownBanner}>
                <Text style={styles.dailyLockCountdownText}>
                  {t('entryRitual.dailyLock.countdown', {
                    remaining: formatRemainingDailyLockTime(remainingDailyLockMs),
                  })}
                </Text>
              </View>
              {snapshot?.activeReminder ? (
                <View style={styles.focusReminderHint} testID="entry-ritual-focus-reminder-hint">
                  <Text style={styles.focusReminderHintText}>
                    {t('entryRitual.reminder.hint', {
                      time: formatReminderTime(snapshot.activeReminder.scheduledFor, locale),
                    })}
                  </Text>
                </View>
              ) : null}
            </View>
          ) : null}
          <ScrollView
            style={styles.focusScroll}
            contentContainerStyle={styles.focusScrollContent}
            showsVerticalScrollIndicator={false}
            onScroll={handleGlobalNavigationScroll}
            scrollEventThrottle={16}
            testID="entry-ritual-scroll-view"
          >
            <Animated.View
              style={[styles.focusCardSection, focusSurfaceStyle, stateSurfaceStyle]}
              testID="entry-ritual-focus-surface"
            >
              <RitualCardStack>
                <ReviewFocusCard
                  deckId={selectedItem.deckId}
                  tituloAcao={selectedItem.tituloAcao}
                  dica={selectedItem.dica}
                  passos={selectedItem.passos}
                  testID={`entry-ritual-focus-${selectedItem.cardId}`}
                  variant="ritual"
                />
              </RitualCardStack>
            </Animated.View>
          </ScrollView>
          <View style={[styles.focusFooter, focusFooterInsetStyle]}>
            {reminderFailureToast ? (
              <View style={styles.focusReminderFailureToast} testID="entry-ritual-reminder-failure-toast">
                <Text style={styles.focusReminderFailureToastText}>{reminderFailureToast}</Text>
              </View>
            ) : null}
            {ritualFocusActions}
          </View>
        </Animated.View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[styles.content, WEB_APP_FOREGROUND_FRAME, screenFrameStyle]}
          showsVerticalScrollIndicator={false}
          onScroll={handleGlobalNavigationScroll}
          scrollEventThrottle={16}
          testID="entry-ritual-scroll-view"
        >
          <Animated.View style={[styles.stateMotionSurface, contentEntryStyle, stateSurfaceStyle]}>
          {shouldShowLoadingCard ? <View style={styles.loadingCard} testID="entry-ritual-loading" /> : null}

          {!isLoading && hasLoadError ? (
            <View style={styles.stateCard} testID="entry-ritual-state-error">
              <Text style={styles.stateTitle}>{t('entryRitual.error.title')}</Text>
              <Text style={styles.stateBody}>{t('entryRitual.error.body')}</Text>
              <View style={styles.stateActions}>
                <Pressable
                  onPress={handleRetryLoad}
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
            <LockedRitualState
              kicker={t('entryRitual.locked.kicker')}
              body={t('entryRitual.locked.body')}
              ribbonLabel={t('entryRitual.locked.ribbon')}
            >
              <View style={styles.lockedActionRow}>
                <Pressable
                  onPress={handleOpenDeckCatalog}
                  style={({ pressed }) => [styles.secondaryAction, pressed && styles.tilePressed]}
                  accessibilityRole="button"
                  accessibilityLabel={t('common.back')}
                >
                  <Text style={styles.secondaryActionText}>{t('entryRitual.continue')}</Text>
                </Pressable>
              </View>
            </LockedRitualState>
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

          {shouldRenderPreReveal ? (
            <View style={styles.ritualSection}>
              <FacedownRitualCard
                kicker={t('entryRitual.preReveal.kicker')}
                tapHint={t('entryRitual.preReveal.tapHint')}
                onPress={handleRevealPress}
                isReducedMotion={isReducedMotion}
                isFlipping={isCinematicRevealActive}
                flipFrontStyle={flipFrontStyle}
                flipBackStyle={flipBackStyle}
                flipRevealedItem={flipRevealedItem}
                flipStageExitStyle={flipStageExitStyle}
              />
            </View>
          ) : null}

        </Animated.View>
        </ScrollView>
      )}
      <GlobalNavigationOverlay
        activeRoute="EntryRitual"
        onPressDeckCatalog={handleOpenDeckCatalog}
        onPressEntryRitual={undefined}
        bottomInset={insets.bottom}
        visible={isGlobalNavigationVisible}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  scrollView: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xl,
    gap: SPACING.block,
  },
  stateMotionSurface: {
    flex: 1,
    justifyContent: 'center',
    gap: SPACING.lg,
  },
  focusScreen: {
    flex: 1,
    width: '100%',
    gap: SPACING.md,
  },
  focusHeader: {
    alignItems: 'center',
    paddingBottom: SPACING.xs,
    gap: SPACING.xs,
  },
  dailyLockCountdownBanner: {
    maxWidth: '100%',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.pill,
    backgroundColor: withAlpha(COLORS.surface, 0.92),
    borderWidth: 1,
    borderColor: withAlpha(COLORS.hairline, 0.85),
  },
  focusReminderHint: {
    maxWidth: '100%',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADII.pill,
    backgroundColor: withAlpha(COLORS.emberGlow, 0.88),
    borderWidth: 1,
    borderColor: withAlpha(COLORS.ember, 0.24),
  },
  focusReminderHintText: {
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.medium,
    fontSize: TYPE_SCALE.sm,
    fontWeight: FONT_WEIGHT.medium,
    textAlign: 'center',
  },
  focusScroll: {
    flex: 1,
    minHeight: 0,
  },
  focusScrollContent: {
    flexGrow: 1,
    paddingBottom: SPACING.lg,
  },
  focusCardSection: {
    alignSelf: 'stretch',
    width: '100%',
  },
  focusFooter: {
    minHeight: 160,
    paddingTop: SPACING.md,
    gap: SPACING.sm,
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
    color: COLORS.ink,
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
    gap: SPACING.md,
    alignSelf: 'stretch',
    width: '100%',
  },
  cardStackContainer: {
    position: 'relative',
    justifyContent: 'flex-start',
    width: '100%',
    minHeight: RITUAL_STACK_MIN_HEIGHT,
  },
  cardStackContainerCard: {
    alignItems: 'center',
    minHeight: FACEDOWN_STACK_MIN_HEIGHT,
  },
  decorativeCardBack: {
    position: 'absolute',
    top: 0,
    right: SPACING.sm,
    left: SPACING.sm,
    bottom: SPACING.sm,
    backgroundColor: COLORS.paperBurn,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    opacity: 0.68,
    transform: [{ translateY: -2 }],
    pointerEvents: 'none',
    zIndex: 1,
  },
  decorativeCardBackCard: {
    right: 0,
    left: 0,
    bottom: 16,
    borderRadius: RADII.softCard,
    transform: [{ translateY: -6 }, { rotate: '-4deg' }],
    opacity: 0.7,
  },
  decorativeCardFront: {
    position: 'absolute',
    top: 0,
    right: SPACING.xxs,
    left: SPACING.xxs,
    bottom: SPACING.xxs,
    backgroundColor: COLORS.ritualPause,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    opacity: 0.84,
    transform: [{ translateY: -1 }],
    pointerEvents: 'none',
    zIndex: 2,
  },
  decorativeCardFrontCard: {
    right: 0,
    left: 0,
    bottom: 8,
    borderRadius: RADII.softCard,
    transform: [{ translateY: -2 }, { rotate: '2deg' }],
    opacity: 0.9,
  },
  cardStackForeground: {
    zIndex: 3,
    width: '100%',
  },
  facedownStage: {
    alignItems: 'center',
    gap: SPACING.block,
  },
  facedownCardMotionShell: {
    width: '100%',
    alignItems: 'center',
    position: 'relative',
  },
  facedownAura: {
    position: 'absolute',
    top: 24,
    width: '100%',
    height: FACEDOWN_STACK_MIN_HEIGHT + 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  facedownAuraPrimary: {
    position: 'absolute',
    width: 340,
    height: 340,
    borderRadius: 999,
    backgroundColor: withAlpha(COLORS.ashCool, 0.1),
  },
  facedownAuraSecondary: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 999,
    backgroundColor: withAlpha(COLORS.paperBurn, 0.46),
  },
  ritualStamp: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingHorizontal: SPACING.xl,
  },
  ritualStampRule: {
    width: 28,
    height: 1,
    backgroundColor: withAlpha(COLORS.textSecondary, 0.28),
  },
  ritualStampText: {
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.medium,
    fontSize: TYPE_SCALE.label,
    fontWeight: FONT_WEIGHT.medium,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  flipContainer: {
    width: '100%',
    position: 'relative',
  },
  flipFaceFront: {
    backfaceVisibility: 'hidden',
    width: '100%',
  },
  flipFaceBack: {
    backfaceVisibility: 'hidden',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  facedownCardPressable: {
    width: '100%',
    borderRadius: RADII.softCard,
    alignSelf: 'center',
  },
  facedownCardFace: {
    minHeight: 380,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.softCard,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  lockedState: {
    alignItems: 'center',
    gap: SPACING.block,
    paddingVertical: SPACING.xl,
  },
  lockedCardShell: {
    width: '100%',
    alignItems: 'center',
  },
  lockedCardFace: {
    minHeight: 380,
    width: '100%',
    position: 'relative',
    backgroundColor: COLORS.surface,
    borderRadius: RADII.softCard,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  lockedRibbon: {
    position: 'absolute',
    top: 18,
    left: 300,
    width: 177,
    height: 34,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: withAlpha(COLORS.paperBurn, 0.94),
    borderWidth: 1,
    borderColor: withAlpha(COLORS.textSecondary, 0.2),
    transform: [{ rotate: '32deg' }],
    zIndex: 5,
  },
  lockedRibbonText: {
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.semibold,
    fontSize: TYPE_SCALE.xs,
    fontWeight: FONT_WEIGHT.semibold,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginLeft: -8,
  },
  lockedCopyBlock: {
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    gap: SPACING.md,
    paddingHorizontal: SPACING.md,
  },
  lockedActionRow: {
    width: '100%',
    alignItems: 'center',
    paddingTop: SPACING.xs,
  },
  lockedBody: {
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.regular,
    fontSize: TYPE_SCALE.body,
    lineHeight: 24,
    textAlign: 'center',
  },
  facedownArtwork: {
    position: 'absolute',
    inset: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  facedownSpoke: {
    position: 'absolute',
    width: '175%',
    height: 2,
    borderRadius: 999,
    backgroundColor: withAlpha(COLORS.bodySlate, 0.28),
  },
  facedownSpokeRing: {
    position: 'absolute',
    width: '75%',
    aspectRatio: 1,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: withAlpha(COLORS.bodySlate, 0.18),
    backgroundColor: 'transparent',
  },
  facedownSeal: {
    width: 104,
    height: 104,
    borderRadius: 999,
    backgroundColor: COLORS.darkSurface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: withAlpha(COLORS.inverseText, 0.10),
  },
  facedownSealOuter: {
    width: 76,
    height: 76,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: withAlpha(COLORS.inverseText, 0.68),
    alignItems: 'center',
    justifyContent: 'center',
  },
  facedownSealInner: {
    width: 44,
    height: 44,
    borderRadius: 999,
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingLeft: 4,
    gap: 7,
  },
  facedownSealGlyphLine1: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.inverseText,
  },
  facedownSealGlyphLine2: {
    width: 28,
    height: 4,
    borderRadius: 2,
    backgroundColor: withAlpha(COLORS.inverseText, 0.70),
  },
  facedownSealGlyphLine3: {
    width: 20,
    height: 4,
    borderRadius: 2,
    backgroundColor: withAlpha(COLORS.inverseText, 0.45),
  },
  facedownCopyBlock: {
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    gap: SPACING.lg,
    paddingHorizontal: SPACING.md,
  },
  facedownRevealAction: {
    minHeight: 48,
    minWidth: 176,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: withAlpha(COLORS.paperBurn, 0.94),
    borderWidth: 1,
    borderColor: withAlpha(COLORS.textSecondary, 0.08),
  },
  facedownRevealActionText: {
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.medium,
    fontSize: TYPE_SCALE.label,
    fontWeight: FONT_WEIGHT.medium,
    letterSpacing: 0.4,
    textAlign: 'center',
  },
  stateActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    paddingTop: SPACING.sm,
  },
  ritualFocusActions: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    justifyContent: 'flex-start',
    alignItems: 'stretch',
    alignSelf: 'stretch',
    width: '100%',
    gap: SPACING.md,
  },
  focusReminderFailureToast: {
    alignSelf: 'stretch',
    borderRadius: RADII.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: withAlpha(COLORS.warningSurface, 0.9),
    borderWidth: 1,
    borderColor: withAlpha(COLORS.ember, 0.3),
  },
  focusReminderFailureToastText: {
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.medium,
    fontSize: TYPE_SCALE.label,
    fontWeight: FONT_WEIGHT.medium,
    textAlign: 'center',
  },
  dailyLockCountdownText: {
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.medium,
    fontSize: TYPE_SCALE.label,
    fontWeight: FONT_WEIGHT.medium,
    textAlign: 'center',
  },
  ritualFocusButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  ritualFocusButtonLater: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.hairline,
  },
  ritualFocusButtonCompleted: {
    backgroundColor: COLORS.successSurface,
    borderColor: COLORS.ember,
  },
  ritualFocusButtonText: {
    fontSize: 15,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.semibold,
    flexShrink: 1,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.88,
  },
  primaryAction: {
    minHeight: 44,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.lg,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.ember,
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

