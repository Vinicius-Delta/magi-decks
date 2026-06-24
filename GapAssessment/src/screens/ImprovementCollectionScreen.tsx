import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Animated, {
  cancelAnimation,
  Easing,
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import type { FocusLensPreviewScreenProps, FocusLensScreenProps } from '../navigation/types';
import { getFocusLensPreviewStateFromPath } from '../navigation/focusLensPreviewRoute';
import { useLocale } from '../i18n/LocaleContext';
import {
  GLOBAL_NAV_SCROLL_CLEARANCE,
  GlobalNavigationOverlay,
  useGlobalNavigationVisibility,
} from '../components/GlobalNavigation';
import { ReminderToastOverlay, useReminderToast } from '../components/ReminderToast';
import { ReviewFocusCard } from '../components/ReviewFocusCard';
import { AppButton, StackedPaperCard, StateCard } from '../components/ui';
import { getDecks } from '../data/decks';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { getDeckTheme } from '../theme/deckThemes';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE, ZERO_INSETS, withAlpha } from '../theme/tokens';
import { WEB_APP_FOREGROUND_FRAME, getScreenFrameStyle } from '../theme/layout';
import { triggerSonicFeedback } from '../utils/sonicFeedback';
import { loadDeckStates } from '../storage/deckStorage';
import { loadFocusLensStoredState } from '../storage/focusLensStorage';
import { useAnalytics } from '../analytics';
import type { DeckState } from '../types';
import {
  completeFocusLens,
  loadFocusLensSnapshot,
  revealFocusLens,
  scheduleFocusLensReminderForActiveLock,
  type FocusLensSnapshot,
  type FocusLensRenderableStatus,
} from './focusLensData';
import { getFocusLensPreviewData } from './focusLensPreview/focusLensPreviewData';
import { FocusLensPreviewShell } from './focusLensPreview/FocusLensPreviewShell';

const IS_WEB = Platform.OS === 'web';

const FOCUS_LENS_EASE = Easing.bezier(0.16, 1, 0.3, 1);
const FOCUS_LENS_EASE_SOFT = Easing.bezier(0.22, 1, 0.36, 1);
const FOCUS_LENS_FLIP_EASE = Easing.bezier(0.25, 1, 0.5, 1);
const FACEDOWN_CARD_WIDTH = 312;
const DAILY_LOCK_COUNTDOWN_REFRESH_MS = 1000;
const DAILY_LOCK_MIDNIGHT_MARKER_MS = 800;

function CompletionCheckDisc() {
  return (
    <View style={styles.completionCheckDisc}>
      <View style={styles.completionCheckDiscRing}>
        <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
          <Path
            d="M5 12.5 L9.5 16.8 L19 7.2"
            stroke={COLORS.inverseText}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </View>
    </View>
  );
}

type FocusLensDeckProgressSummary = {
  deckId: string;
  confirmed: number;
  total: number;
  progressRatio: number;
  isFullyConfirmed: boolean;
};

function AnimatedProgressSegment({
  item,
  startRatio,
  isReducedMotion,
  didAdvance,
  pulseDelay = FOCUS_LENS_MOTION.completionReveal.segmentPulseDelay,
}: {
  item: FocusLensDeckProgressSummary;
  startRatio: number;
  isReducedMotion: boolean;
  didAdvance: boolean;
  pulseDelay?: number;
}) {
  const usesCompletionAdvance = didAdvance && !isReducedMotion;
  const deckTheme = getDeckTheme(item.deckId);
  const progress = useSharedValue(
    isReducedMotion || !didAdvance ? item.progressRatio : startRatio,
  );
  const pulseProgress = useSharedValue(0);
  const glowProgress = useSharedValue(0);
  const liftProgress = useSharedValue(0);
  const surgeProgress = useSharedValue(0);

  useEffect(() => {
    if (isReducedMotion) {
      progress.value = item.progressRatio;
      return;
    }

    if (didAdvance) {
      progress.value = startRatio;
      progress.value = withTiming(item.progressRatio, {
        duration: FOCUS_LENS_MOTION.completionReveal.segmentFill,
        easing: FOCUS_LENS_EASE,
      });
      return;
    }

    progress.value = withTiming(item.progressRatio, {
      duration: 420,
      easing: FOCUS_LENS_EASE,
    });
  }, [didAdvance, isReducedMotion, item.progressRatio, progress, startRatio]);

  useEffect(() => {
    if (!usesCompletionAdvance) {
      pulseProgress.value = 0;
      glowProgress.value = 0;
      liftProgress.value = 0;
      surgeProgress.value = 0;
      return;
    }

    pulseProgress.value = withDelay(
      pulseDelay,
      withTiming(1, {
        duration: FOCUS_LENS_MOTION.completionReveal.segmentPulse,
        easing: FOCUS_LENS_EASE_SOFT,
      }),
    );
    glowProgress.value = withDelay(
      FOCUS_LENS_MOTION.completionReveal.segmentGlowDelay,
      withTiming(1, {
        duration: FOCUS_LENS_MOTION.completionReveal.segmentGlow,
        easing: FOCUS_LENS_EASE_SOFT,
      }),
    );
    liftProgress.value = withTiming(1, {
      duration: FOCUS_LENS_MOTION.completionReveal.segmentLift,
      easing: FOCUS_LENS_EASE,
    });
    surgeProgress.value = withTiming(1, {
      duration: FOCUS_LENS_MOTION.completionReveal.segmentFill,
      easing: FOCUS_LENS_EASE,
    });

    return () => {
      cancelAnimation(pulseProgress);
      cancelAnimation(glowProgress);
      cancelAnimation(liftProgress);
      cancelAnimation(surgeProgress);
    };
  }, [glowProgress, liftProgress, pulseDelay, pulseProgress, surgeProgress, usesCompletionAdvance]);

  const widthFillStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  const scaleFillStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: progress.value }],
  }));

  const fillSurgeStyle = useAnimatedStyle(() => ({
    opacity: usesCompletionAdvance
      ? interpolate(surgeProgress.value, [0, 0.45, 1], [1, 1.2, 1], Extrapolation.CLAMP)
      : 1,
  }));

  const segmentLiftStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scaleY: interpolate(liftProgress.value, [0, 0.45, 1], [1, 1.35, 1], Extrapolation.CLAMP),
      },
    ],
  }));

  const glowLayerStyle = useAnimatedStyle(() => {
    const glowPeak = interpolate(glowProgress.value, [0, 0.38, 0.74, 1], [0, 1, 0.35, 0], Extrapolation.CLAMP);
    const surgeBoost = interpolate(glowProgress.value, [0, 0.5, 1], [0, 0.08, 0.025], Extrapolation.CLAMP);
    const alpha = Math.min(0.46, glowPeak * 0.38 + surgeBoost);
    const haloRadius = interpolate(glowProgress.value, [0, 0.38, 1], [2, 11, 5], Extrapolation.CLAMP);

    return {
      transform: [{ scaleX: progress.value }],
      ...(IS_WEB
        ? {
            boxShadow: [
              `0 0 ${haloRadius * 0.45}px ${withAlpha(deckTheme.accent, alpha * 0.85)}`,
              `0 0 ${haloRadius}px ${withAlpha(deckTheme.accent, alpha * 0.32)}`,
              `0 0 ${haloRadius * 1.35}px ${withAlpha(deckTheme.accent, alpha * 0.1)}`,
            ].join(', '),
          }
        : {
            shadowColor: deckTheme.accent,
            shadowOpacity: Math.min(0.42, alpha * 0.8),
            shadowRadius: haloRadius,
            shadowOffset: { width: 0, height: 0 },
            elevation: interpolate(glowPeak, [0, 1], [0, 3], Extrapolation.CLAMP),
          }),
    };
  });

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: interpolate(pulseProgress.value, [0, 0.25, 1], [0, 0.85, 0], Extrapolation.CLAMP),
    transform: [
      {
        scaleX: interpolate(pulseProgress.value, [0, 1], [0.94, 1.08], Extrapolation.CLAMP),
      },
    ],
  }));

  const leadingEdgeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(surgeProgress.value, [0, 0.55, 1], [1, 0.45, 0], Extrapolation.CLAMP),
  }));

  const segmentFillStyle = item.isFullyConfirmed
    ? { backgroundColor: withAlpha(deckTheme.accent, 0.9) }
    : { backgroundColor: withAlpha(deckTheme.accent, 0.44) };

  return (
    <Animated.View
      style={[
        styles.progressHeaderSegmentShell,
        usesCompletionAdvance ? segmentLiftStyle : null,
      ]}
    >
      {usesCompletionAdvance ? (
        <Animated.View
          pointerEvents="none"
          testID={`focus-lens-progress-segment-glow-${item.deckId}`}
          style={[
            styles.progressHeaderSegmentGlow,
            styles.progressHeaderSegmentGlowScale,
            glowLayerStyle,
          ]}
        />
      ) : null}
      <View style={styles.progressHeaderSegmentTrack}>
      <Animated.View
        testID={`focus-lens-progress-segment-fill-${item.deckId}`}
        style={[
          styles.progressHeaderSegmentFill,
          usesCompletionAdvance ? styles.progressHeaderSegmentFillScale : null,
          segmentFillStyle,
          usesCompletionAdvance ? scaleFillStyle : widthFillStyle,
          usesCompletionAdvance ? fillSurgeStyle : null,
        ]}
      >
        {usesCompletionAdvance ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.progressHeaderSegmentLeadingEdge,
              { backgroundColor: withAlpha(deckTheme.accent, 0.95) },
              leadingEdgeStyle,
            ]}
          />
        ) : null}
      </Animated.View>
      {usesCompletionAdvance ? (
        <Animated.View
          pointerEvents="none"
          testID={`focus-lens-progress-segment-pulse-${item.deckId}`}
          style={[
            styles.progressHeaderSegmentPulse,
            { backgroundColor: withAlpha(deckTheme.accent, 0.55) },
            pulseStyle,
          ]}
        />
      ) : null}
      </View>
    </Animated.View>
  );
}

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

const FOCUS_LENS_MOTION = {
  routeEnter: {
    screen: 520,
    header: 460,
    content: 520,
    headerDelay: 90,
    contentDelay: 170,
    stampDelay: 40,
    cardDelay: 120,
    actionDelay: 250,
    auraDelay: 90,
  },
  stateSwap: {
    out: 210,
    in: 240,
  },
  actionHandoff: {
    crossfade: 220,
  },
  reveal: {
    flip: 800,
    flipExit: 150,
    handoffDelay: 260,
  },
  focusSettle: 460,
  reduced: 110,
  completeCommit: {
    out: 120,
  },
  completionReveal: {
    header: 200,
    check: 180,
    titleDelay: 60,
    title: 200,
    archiveDelay: 140,
    archive: 220,
    segmentPulseDelay: 200,
    segmentFill: 640,
    segmentPulse: 480,
    segmentGlowDelay: 120,
    segmentGlow: 920,
    segmentLift: 280,
  },
  completionDismiss: {
    dwell: 2000,
    exit: 220,
  },
} as const;

const COMPLETION_REVEAL_SETTLE_MS =
  FOCUS_LENS_MOTION.completionReveal.archiveDelay
  + FOCUS_LENS_MOTION.completionReveal.archive;

const ACTION_HANDOFF_EXIT_THRESHOLD = 0.85;

function animateSharedValueTo(
  progress: SharedValue<number>,
  toValue: number,
  duration: number,
  easing = FOCUS_LENS_EASE_SOFT,
): Promise<void> {
  return new Promise((resolve) => {
    cancelAnimation(progress);
    progress.value = withTiming(toValue, { duration, easing }, (finished) => {
      if (finished) {
        runOnJS(resolve)();
      }
    });
  });
}

async function runFocusLensActionTransition({
  exitProgress,
  exitDuration,
  enterProgress,
  enterDuration,
  apply,
  onExitThreshold,
  isReducedMotion,
}: {
  exitProgress: SharedValue<number>;
  exitDuration: number;
  enterProgress?: SharedValue<number>;
  enterDuration?: number;
  apply: () => void | Promise<void>;
  onExitThreshold?: () => void;
  isReducedMotion: boolean;
}): Promise<void> {
  if (isReducedMotion) {
    await Promise.resolve(apply());
    if (enterProgress) {
      enterProgress.value = 1;
    }
    return;
  }

  exitProgress.value = 0;
  let thresholdFired = false;
  const thresholdMs = exitDuration * ACTION_HANDOFF_EXIT_THRESHOLD;
  const thresholdTimer = setTimeout(() => {
    thresholdFired = true;
    onExitThreshold?.();
  }, thresholdMs);

  await animateSharedValueTo(exitProgress, 1, exitDuration);
  clearTimeout(thresholdTimer);
  if (!thresholdFired) {
    onExitThreshold?.();
  }

  await Promise.resolve(apply());

  if (enterProgress) {
    // Reset exit only when chaining into a separate enter animation.
    exitProgress.value = 0;
    enterProgress.value = 0;
    await animateSharedValueTo(
      enterProgress,
      1,
      enterDuration ?? FOCUS_LENS_MOTION.stateSwap.in,
    );
  }
}

type RitualCardStackVariant = 'full' | 'card';

function AnimatedRitualStateShell({
  children,
  isReducedMotion,
  testID,
  skipEntrance = false,
  style,
}: {
  children: React.ReactNode;
  isReducedMotion: boolean;
  testID?: string;
  skipEntrance?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const shellProgress = useSharedValue(isReducedMotion || skipEntrance ? 1 : 0);

  useEffect(() => {
    if (isReducedMotion || skipEntrance) {
      shellProgress.value = 1;
      return;
    }

    shellProgress.value = withDelay(
      FOCUS_LENS_MOTION.routeEnter.cardDelay,
      withTiming(1, {
        duration: 420,
        easing: FOCUS_LENS_EASE,
      })
    );
  }, [isReducedMotion, shellProgress, skipEntrance, testID]);

  const shellStyle = useAnimatedStyle(() => ({
    opacity: interpolate(shellProgress.value, [0, 1], [0.2, 1], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(shellProgress.value, [0, 1], [26, 0], Extrapolation.CLAMP) },
      { scale: interpolate(shellProgress.value, [0, 1], [0.96, 1], Extrapolation.CLAMP) },
    ],
  }));

  return (
    <Animated.View style={[shellStyle, style]} testID={testID}>
      {children}
    </Animated.View>
  );
}

function AnimatedStateCardContent({
  title,
  body,
  isReducedMotion,
  actions,
}: {
  title: string;
  body: string;
  isReducedMotion: boolean;
  actions?: React.ReactNode;
}) {
  const titleProgress = useSharedValue(isReducedMotion ? 1 : 0);
  const bodyProgress = useSharedValue(isReducedMotion ? 1 : 0);
  const actionsProgress = useSharedValue(isReducedMotion ? 1 : 0);

  useEffect(() => {
    if (isReducedMotion) {
      titleProgress.value = withTiming(1, { duration: FOCUS_LENS_MOTION.reduced });
      bodyProgress.value = withTiming(1, { duration: FOCUS_LENS_MOTION.reduced });
      actionsProgress.value = withTiming(1, { duration: FOCUS_LENS_MOTION.reduced });
      return;
    }

    titleProgress.value = withDelay(
      FOCUS_LENS_MOTION.routeEnter.cardDelay + 50,
      withTiming(1, {
        duration: 240,
        easing: FOCUS_LENS_EASE_SOFT,
      })
    );
    bodyProgress.value = withDelay(
      FOCUS_LENS_MOTION.routeEnter.actionDelay,
      withTiming(1, {
        duration: 260,
        easing: FOCUS_LENS_EASE_SOFT,
      })
    );
    actionsProgress.value = withDelay(
      FOCUS_LENS_MOTION.routeEnter.actionDelay + 90,
      withTiming(1, {
        duration: 260,
        easing: FOCUS_LENS_EASE_SOFT,
      })
    );
  }, [actionsProgress, bodyProgress, isReducedMotion, titleProgress]);

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleProgress.value,
    transform: [{ translateY: interpolate(titleProgress.value, [0, 1], [10, 0], Extrapolation.CLAMP) }],
  }));
  const bodyStyle = useAnimatedStyle(() => ({
    opacity: bodyProgress.value,
    transform: [{ translateY: interpolate(bodyProgress.value, [0, 1], [12, 0], Extrapolation.CLAMP) }],
  }));
  const actionsStyle = useAnimatedStyle(() => ({
    opacity: actionsProgress.value,
    transform: [{ translateY: interpolate(actionsProgress.value, [0, 1], [14, 0], Extrapolation.CLAMP) }],
  }));

  return (
    <>
      <Animated.Text style={[styles.stateTitle, titleStyle]}>{title}</Animated.Text>
      <Animated.Text style={[styles.stateBody, bodyStyle]}>{body}</Animated.Text>
      {actions ? <Animated.View style={actionsStyle}>{actions}</Animated.View> : null}
    </>
  );
}

function EmptyStateCard({
  title,
  body,
  testID,
  isReducedMotion,
  children,
}: {
  title: string;
  body: string;
  testID: string;
  isReducedMotion: boolean;
  children?: React.ReactNode;
}) {
  return (
    <AnimatedRitualStateShell
      isReducedMotion={isReducedMotion}
      style={styles.ritualStateShell}
      testID={testID}
    >
      <StateCard
        actions={null}
        body={
          <AnimatedStateCardContent
            actions={children}
            body={body}
            isReducedMotion={isReducedMotion}
            title={title}
          />
        }
        style={styles.stateCard}
        title={null}
      />
    </AnimatedRitualStateShell>
  );
}

function CompletionStateCard({
  title,
  archivedItemLabel,
  isReducedMotion,
  skipArchiveEntrance = false,
  skipShellEntrance = false,
  testID,
}: {
  title: string;
  archivedItemLabel: string;
  isReducedMotion: boolean;
  skipArchiveEntrance?: boolean;
  skipShellEntrance?: boolean;
  testID: string;
}) {
  const ease = { easing: FOCUS_LENS_EASE };
  const easeSoft = { easing: FOCUS_LENS_EASE_SOFT };
  const revealMotion = FOCUS_LENS_MOTION.completionReveal;

  const checkProgress = useSharedValue(isReducedMotion ? 1 : 0);
  const titleProgress = useSharedValue(isReducedMotion ? 1 : 0);
  const archiveProgress = useSharedValue(isReducedMotion || skipArchiveEntrance ? 1 : 0);

  useEffect(() => {
    if (isReducedMotion) {
      checkProgress.value = 1;
      titleProgress.value = 1;
      archiveProgress.value = 1;
      return;
    }

    checkProgress.value = withTiming(1, { duration: revealMotion.check, ...easeSoft });
    titleProgress.value = withDelay(
      revealMotion.titleDelay,
      withTiming(1, { duration: revealMotion.title, ...ease }),
    );
    if (!skipArchiveEntrance) {
      archiveProgress.value = withDelay(
        revealMotion.archiveDelay,
        withTiming(1, { duration: revealMotion.archive, ...ease }),
      );
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const checkDiscStyle = useAnimatedStyle(() => ({
    opacity: checkProgress.value,
    transform: [
      { scale: interpolate(checkProgress.value, [0, 1], [0.68, 1], Extrapolation.CLAMP) },
    ],
  }));
  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleProgress.value,
    transform: [{ translateY: interpolate(titleProgress.value, [0, 1], [10, 0], Extrapolation.CLAMP) }],
  }));
  const archiveRowStyle = useAnimatedStyle(() => ({
    opacity: archiveProgress.value,
    transform: [{ translateY: interpolate(archiveProgress.value, [0, 1], [8, 0], Extrapolation.CLAMP) }],
  }));

  return (
    <AnimatedRitualStateShell
      isReducedMotion={isReducedMotion}
      skipEntrance={skipShellEntrance}
      style={styles.ritualStateShell}
      testID={testID}
    >
      <View style={styles.completionCard}>
        <View style={styles.completionContinuationPanel}>
          <View style={styles.completionConfirmationMark}>
            <Animated.View style={checkDiscStyle}>
              <CompletionCheckDisc />
            </Animated.View>
            <Animated.Text style={[styles.completionTitle, titleStyle]}>{title}</Animated.Text>
            <Animated.View
              style={[styles.completionArchiveRow, archiveRowStyle]}
              testID="focus-lens-completion-archived-card"
            >
              <View style={styles.completionReceiptMarker} />
              <Text style={styles.completionArchiveLabel} numberOfLines={2}>
                {archivedItemLabel}
              </Text>
            </Animated.View>
          </View>
        </View>
      </View>
    </AnimatedRitualStateShell>
  );
}

const RITUAL_STACK_MIN_HEIGHT = 240;
const FACEDOWN_STACK_MIN_HEIGHT = 420;
const LOCKED_CARD_MAX_WIDTH = 336;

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
    <Animated.View style={motionStyle}>
      <StackedPaperCard
        backPrimaryStyle={isCardVariant ? styles.decorativeCardFrontCard : undefined}
        backSecondaryStyle={isCardVariant ? styles.decorativeCardBackCard : undefined}
        containerStyle={[styles.cardStackContainer, isCardVariant && styles.cardStackContainerCard]}
        testIDs={{
          backSecondary: 'focus-lens-stack-back',
          backPrimary: 'focus-lens-stack-front',
        }}
        renderForeground={(stackedSurfaceStyle) => (
          <View style={[styles.cardStackForeground, stackedSurfaceStyle]}>{children}</View>
        )}
      />
    </Animated.View>
  );
}

function FacedownCardSeal({ size = 'default' }: { size?: 'default' | 'compact' }) {
  const isCompact = size === 'compact';
  return (
    <View style={isCompact ? styles.facedownSealCompact : styles.facedownSeal}>
      <View style={isCompact ? styles.facedownSealOuterCompact : styles.facedownSealOuter}>
        <View style={isCompact ? styles.facedownSealInnerCompact : styles.facedownSealInner}>
          <View style={isCompact ? styles.facedownSealGlyphLine1Compact : styles.facedownSealGlyphLine1} />
          <View style={isCompact ? styles.facedownSealGlyphLine2Compact : styles.facedownSealGlyphLine2} />
          <View style={isCompact ? styles.facedownSealGlyphLine3Compact : styles.facedownSealGlyphLine3} />
        </View>
      </View>
    </View>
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
      <FacedownCardSeal />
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
  skipEntrance = false,
}: {
  kicker: string;
  tapHint: string;
  onPress: () => void;
  isReducedMotion: boolean;
  isFlipping: boolean;
  flipFrontStyle: object;
  flipBackStyle: object;
  flipRevealedItem: FocusLensSnapshot['selectedItem'] | null;
  flipStageExitStyle: object;
  skipEntrance?: boolean;
}) {
  const idleLift = useSharedValue(isReducedMotion || skipEntrance ? 1 : 0);
  const stampEnterProgress = useSharedValue(isReducedMotion || skipEntrance ? 1 : 0);
  const cardEnterProgress = useSharedValue(isReducedMotion || skipEntrance ? 1 : 0);
  const actionEnterProgress = useSharedValue(isReducedMotion || skipEntrance ? 1 : 0);
  const auraEnterProgress = useSharedValue(isReducedMotion || skipEntrance ? 1 : 0);
  const entranceAppliedRef = useRef(isReducedMotion || skipEntrance);

  useEffect(() => {
    if (isReducedMotion) {
      idleLift.value = 1;
      return;
    }

    if (isFlipping) {
      cancelAnimation(idleLift);
      idleLift.value = withTiming(0, { duration: 200, easing: FOCUS_LENS_EASE });
      return;
    }

    cancelAnimation(idleLift);
    idleLift.value = 0;
    idleLift.value = withRepeat(
      withTiming(1, {
        duration: 1400,
        easing: Easing.inOut(Easing.sin),
      }),
      -1,
      true
    );
  }, [idleLift, isFlipping, isReducedMotion]);

  useEffect(() => {
    if (entranceAppliedRef.current) {
      return;
    }
    entranceAppliedRef.current = true;

    if (isReducedMotion || skipEntrance) {
      stampEnterProgress.value = 1;
      cardEnterProgress.value = 1;
      actionEnterProgress.value = 1;
      auraEnterProgress.value = 1;
      return;
    }

    stampEnterProgress.value = withDelay(
      FOCUS_LENS_MOTION.routeEnter.stampDelay,
      withTiming(1, {
        duration: 280,
        easing: FOCUS_LENS_EASE_SOFT,
      })
    );
    auraEnterProgress.value = withDelay(
      FOCUS_LENS_MOTION.routeEnter.auraDelay,
      withTiming(1, {
        duration: 520,
        easing: FOCUS_LENS_EASE,
      })
    );
    cardEnterProgress.value = withDelay(
      FOCUS_LENS_MOTION.routeEnter.cardDelay,
      withTiming(1, {
        duration: 560,
        easing: FOCUS_LENS_EASE,
      })
    );
    actionEnterProgress.value = withDelay(
      FOCUS_LENS_MOTION.routeEnter.actionDelay,
      withTiming(1, {
        duration: 320,
        easing: FOCUS_LENS_EASE_SOFT,
      })
    );
  }, [actionEnterProgress, auraEnterProgress, cardEnterProgress, isReducedMotion, skipEntrance, stampEnterProgress]);

  const buttonExitProgress = useSharedValue(0);

  useEffect(() => {
    if (isFlipping) {
      buttonExitProgress.value = withTiming(1, { duration: 220, easing: FOCUS_LENS_FLIP_EASE });
    }
  }, [isFlipping, buttonExitProgress]);

  const buttonExitStyle = useAnimatedStyle(() => ({
    opacity: interpolate(buttonExitProgress.value, [0, 1], [1, 0], Extrapolation.CLAMP),
  }));

  const stampEnterStyle = useAnimatedStyle(() => ({
    opacity: stampEnterProgress.value,
    transform: [
      { translateY: interpolate(stampEnterProgress.value, [0, 1], [10, 0], Extrapolation.CLAMP) },
      { scale: interpolate(stampEnterProgress.value, [0, 1], [0.96, 1], Extrapolation.CLAMP) },
    ],
  }));
  const auraEnterStyle = useAnimatedStyle(() => ({
    opacity: interpolate(auraEnterProgress.value, [0, 1], [0, 1], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(auraEnterProgress.value, [0, 1], [28, 0], Extrapolation.CLAMP) },
      { scale: interpolate(auraEnterProgress.value, [0, 1], [0.78, 1], Extrapolation.CLAMP) },
    ],
  }));
  const cardIdleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(cardEnterProgress.value, [0, 1], [0.14, 1], Extrapolation.CLAMP),
    transform: [
      {
        translateY:
          interpolate(cardEnterProgress.value, [0, 1], [34, 0], Extrapolation.CLAMP)
          - 3 * idleLift.value,
      },
      { rotateZ: `${interpolate(cardEnterProgress.value, [0, 1], [-6, 0], Extrapolation.CLAMP)}deg` },
      { scale: interpolate(cardEnterProgress.value, [0, 1], [0.92, 1], Extrapolation.CLAMP) },
    ],
  }));
  const actionEnterStyle = useAnimatedStyle(() => ({
    opacity: interpolate(actionEnterProgress.value, [0, 1], [0, 1], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(actionEnterProgress.value, [0, 1], [16, 0], Extrapolation.CLAMP) }],
  }));

  return (
    <Animated.View style={[styles.facedownStage, flipStageExitStyle]}>
      <Animated.View style={[styles.ritualStamp, stampEnterStyle]}>
        <View style={styles.ritualStampRule} />
        <Text style={styles.ritualStampText}>{kicker}</Text>
        <View style={styles.ritualStampRule} />
      </Animated.View>
      <Animated.View style={[styles.facedownCardMotionShell, cardIdleStyle]}>
        <Animated.View style={[styles.facedownAura, auraEnterStyle]} pointerEvents="none">
          <View style={styles.facedownAuraSecondary} />
        </Animated.View>
        <View style={styles.flipContainer}>
          <Animated.View style={[styles.flipFaceFront, flipFrontStyle]}>
            <RitualCardStack variant="card">
              <Pressable
                onPress={onPress}
                style={({ pressed }) => [styles.facedownCardPressable, pressed && styles.tilePressed]}
                accessibilityRole="button"
                accessibilityLabel={tapHint}
                testID="focus-lens-pre-reveal"
              >
                <View style={[styles.lockedCardFace, styles.facedownCardFace]}>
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
                  testID="focus-lens-flip-back"
                  variant="ritual"
                />
              </RitualCardStack>
            </Animated.View>
          ) : null}
        </View>
      </Animated.View>
      <Animated.View style={[styles.facedownCopyBlock, actionEnterStyle, buttonExitStyle]}>
        <Pressable
          onPress={onPress}
          style={({ pressed }) => [styles.facedownRevealAction, pressed && styles.tilePressed]}
          accessibilityRole="button"
          accessibilityLabel={tapHint}
          testID="focus-lens-pre-reveal-action"
        >
          <Text style={styles.facedownRevealActionText}>{tapHint}</Text>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

export function ImprovementCollectionScreen({ navigation, route }: FocusLensScreenProps | FocusLensPreviewScreenProps) {
  const { t, locale } = useLocale();
  const { track } = useAnalytics();
  const isPreview = route.name === 'FocusLensPreview';
  const previewState = isPreview && route.params && 'state' in route.params
    ? route.params.state
    : isPreview
      ? getFocusLensPreviewStateFromPath()
      : undefined;
  const decks = useMemo(() => getDecks(locale), [locale]);
  const emptyDeckProgress = useMemo<FocusLensDeckProgressSummary[]>(
    () =>
      decks.map((deck) => ({
        deckId: deck.id,
        confirmed: 0,
        total: deck.cards.length,
        progressRatio: 0,
        isFullyConfirmed: false,
      })),
    [decks]
  );
  const isReducedMotion = useReducedMotionPreference() === true;
  const insets = useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;
  const screenFrameStyle = useMemo(
    () => getScreenFrameStyle(insets, { bottom: SPACING.xl + GLOBAL_NAV_SCROLL_CLEARANCE }),
    [insets]
  );
  const focusScreenFrameStyle = useMemo(
    () => getScreenFrameStyle(insets, { bottom: 0, top: SPACING.section }),
    [insets]
  );
  const focusFooterInsetStyle = useMemo(
    () => ({ paddingBottom: insets.bottom + GLOBAL_NAV_SCROLL_CLEARANCE + SPACING.md }),
    [insets.bottom]
  );
  const {
    isVisible: isGlobalNavigationVisible,
    handleScroll: handleGlobalNavigationScroll,
  } = useGlobalNavigationVisibility();
  const [snapshot, setSnapshot] = useState<FocusLensSnapshot | null>(null);
  const [headerDeckProgress, setHeaderDeckProgress] = useState<FocusLensDeckProgressSummary[]>(emptyDeckProgress);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [remainingDailyLockMs, setRemainingDailyLockMs] = useState<number | null>(null);
  const [midnightTransitionPhase, setMidnightTransitionPhase] = useState<'idle' | 'marker' | 'exiting'>('idle');
  const [reminderFailureToast, setReminderFailureToast] = useState<string | null>(null);
  const {
    displayMessage: reminderFailureToastMessage,
    animatedStyle: reminderFailureToastAnimatedStyle,
  } = useReminderToast(reminderFailureToast, isReducedMotion);
  const [isSchedulingReminder, setIsSchedulingReminder] = useState(false);
  const [isActionPending, setIsActionPending] = useState(false);
  const [actionHandoff, setActionHandoff] = useState<'none' | 'focus-to-ritual'>('none');
  const [isCinematicRevealActive, setIsCinematicRevealActive] = useState(false);
  const [flipRevealedItem, setFlipRevealedItem] = useState<FocusLensSnapshot['selectedItem'] | null>(null);
  const revealTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const midnightTransitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const completionDismissTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const completionDismissPhaseRef = useRef<'idle' | 'scheduled' | 'exiting'>('idle');
  const wasCinematicRevealRef = useRef(false);
  const previousSnapshotStatusRef = useRef<FocusLensSnapshot['status'] | null>(null);
  const previousRenderableStatusRef = useRef<FocusLensRenderableStatus | null>(null);
  const previousRemainingDailyLockMsRef = useRef<number | null>(null);
  const snapshotRef = useRef(snapshot);
  snapshotRef.current = snapshot;
  const screenEnterProgress = useSharedValue(isReducedMotion ? 1 : 0);
  const contentEnterProgress = useSharedValue(isReducedMotion ? 1 : 0);
  const stateSwapProgress = useSharedValue(1);
  const midnightExitProgress = useSharedValue(0);
  const actionHandoffProgress = useSharedValue(0);
  const isHandoffCrossfade = useSharedValue(0);
  const errorExitProgress = useSharedValue(0);
  const revealFlipProgress = useSharedValue(0);
  const focusSettleProgress = useSharedValue(0);
  const stageExitProgress = useSharedValue(0);
  const wasFlipRevealSharedValue = useSharedValue(0);
  const completeCommitProgress = useSharedValue(0);
  const completionHeaderProgress = useSharedValue(0);
  const completionExitProgress = useSharedValue(0);

  const sonicFiredOnPressRef = useRef(false);
  const headerDeckProgressRef = useRef(headerDeckProgress);
  const completionProgressStartRef = useRef<FocusLensDeckProgressSummary[] | null>(null);

  const beginCompletionReveal = useCallback(() => {
    if (isReducedMotion) {
      completionHeaderProgress.value = 1;
      return;
    }

    cancelAnimation(completionHeaderProgress);
    completionHeaderProgress.value = 0;
    completionHeaderProgress.value = withTiming(1, {
      duration: FOCUS_LENS_MOTION.completionReveal.header,
      easing: FOCUS_LENS_EASE_SOFT,
    });
  }, [completionHeaderProgress, isReducedMotion]);

  const buildHeaderDeckProgress = useCallback(
    (deckStates: Record<string, DeckState>) =>
      decks.map((deck) => {
        const answers = Object.values(deckStates[deck.id]?.answers ?? {});
        const confirmed = answers.filter((answer) => answer.response === 'ja-fiz').length;
        const total = deck.cards.length;
        const progressRatio = total > 0 ? Math.max(0, Math.min(1, confirmed / total)) : 0;

        return {
          deckId: deck.id,
          confirmed,
          total,
          progressRatio,
          isFullyConfirmed: total > 0 && confirmed >= total,
        };
      }),
    [decks]
  );

  useEffect(() => {
    setHeaderDeckProgress(emptyDeckProgress);
  }, [emptyDeckProgress]);

  useEffect(() => {
    headerDeckProgressRef.current = headerDeckProgress;
  }, [headerDeckProgress]);

  useEffect(() => {
    isHandoffCrossfade.value = actionHandoff === 'focus-to-ritual' ? 1 : 0;
  }, [actionHandoff, isHandoffCrossfade]);

  // Preview mode: inject mock data immediately
  useEffect(() => {
    if (!isPreview || !previewState) {
      return;
    }

    const mockData = getFocusLensPreviewData(previewState, locale);

    if (previewState === 'loading') {
      setIsLoading(true);
      setHasLoadError(false);
      setSnapshot(mockData.snapshot);
      setHeaderDeckProgress(mockData.headerDeckProgress);
    } else if (previewState === 'error') {
      setIsLoading(false);
      setHasLoadError(true);
      setSnapshot(null);
      setHeaderDeckProgress(mockData.headerDeckProgress);
    } else {
      setIsLoading(false);
      setHasLoadError(false);
      setSnapshot(mockData.snapshot);
      setHeaderDeckProgress(mockData.headerDeckProgress);
      if (previewState === 'focus') {
        setRemainingDailyLockMs(getRemainingDailyLockMs(Date.now()));
      }
    }
  }, [isPreview, locale, previewState]);

  const handleOpenDeckCatalog = useCallback(() => {
    navigation.replace('Home');
  }, [navigation]);

  const reloadCollection = useCallback(async (options?: { keepPreviousContent?: boolean }) => {
    const keepPreviousContent = options?.keepPreviousContent ?? false;
    if (!keepPreviousContent) {
      setIsLoading(true);
    }

    try {
      const previousStoredState = isPreview ? null : await loadFocusLensStoredState();
      const [nextSnapshot, deckStates] = await Promise.all([
        loadFocusLensSnapshot(locale),
        loadDeckStates(decks.map((deck) => deck.id)),
      ]);

      if (!isPreview && previousStoredState && !previousStoredState.unlockedAt && nextSnapshot.hasUnlocked) {
        track('focus_lens_unlocked', { eligible_count: nextSnapshot.eligibleCount });
      }

      if (!isPreview) {
        const entry =
          route.name === 'FocusLens' && route.params && 'entry' in route.params
            ? route.params.entry
            : undefined;

        track('focus_lens_viewed', {
          status: nextSnapshot.status,
          eligible_count: nextSnapshot.eligibleCount,
          ...(entry ? { entry } : {}),
        });
      }

      setSnapshot(nextSnapshot);
      setHeaderDeckProgress(buildHeaderDeckProgress(deckStates));
      setHasLoadError(false);
    } catch {
      setSnapshot(null);
      setHeaderDeckProgress(emptyDeckProgress);
      setHasLoadError(true);
    } finally {
      setIsLoading(false);
    }
  }, [buildHeaderDeckProgress, decks, emptyDeckProgress, isPreview, locale, route.name, route.params, track]);

  const clearMidnightTransitionTimer = useCallback(() => {
    if (midnightTransitionTimerRef.current) {
      clearTimeout(midnightTransitionTimerRef.current);
      midnightTransitionTimerRef.current = null;
    }
  }, []);

  const clearCompletionDismissTimer = useCallback(() => {
    if (completionDismissTimerRef.current) {
      clearTimeout(completionDismissTimerRef.current);
      completionDismissTimerRef.current = null;
    }
  }, []);

  const startCompletionDismiss = useCallback(() => {
    if (isPreview || completionDismissPhaseRef.current === 'exiting') {
      return;
    }

    completionDismissPhaseRef.current = 'exiting';
    setIsActionPending(true);
    setFlipRevealedItem(null);
    cancelAnimation(completionExitProgress);
    cancelAnimation(revealFlipProgress);
    completionExitProgress.value = 0;
    revealFlipProgress.value = 0;
    stageExitProgress.value = 0;

    const exitDuration = isReducedMotion
      ? FOCUS_LENS_MOTION.reduced
      : FOCUS_LENS_MOTION.completionDismiss.exit;

    void (async () => {
      try {
        if (!isReducedMotion) {
          await animateSharedValueTo(completionExitProgress, 1, exitDuration);
        }

        await reloadCollection({ keepPreviousContent: true });
        stateSwapProgress.value = 1;
      } finally {
        stageExitProgress.value = 0;
        setIsActionPending(false);
        if (
          snapshotRef.current?.status === 'pre-reveal'
          || snapshotRef.current?.status === 'no-focus'
        ) {
          completionDismissPhaseRef.current = 'idle';
        }
      }
    })();
  }, [completionExitProgress, isPreview, isReducedMotion, reloadCollection, revealFlipProgress, stageExitProgress, stateSwapProgress]);

  const finishMidnightTransitionReload = useCallback(async () => {
    await reloadCollection({ keepPreviousContent: true });
  }, [reloadCollection]);

  const startMidnightTransitionExit = useCallback(() => {
    setMidnightTransitionPhase('exiting');
    setActionHandoff('focus-to-ritual');
    cancelAnimation(midnightExitProgress);
    cancelAnimation(actionHandoffProgress);
    midnightExitProgress.value = 0;
    actionHandoffProgress.value = 0;

    const exitDuration = isReducedMotion ? FOCUS_LENS_MOTION.reduced : FOCUS_LENS_MOTION.actionHandoff.crossfade;

    void runFocusLensActionTransition({
      exitProgress: actionHandoffProgress,
      exitDuration,
      apply: finishMidnightTransitionReload,
      isReducedMotion,
    }).finally(() => {
      stateSwapProgress.value = 1;
      isHandoffCrossfade.value = 0;
      setActionHandoff('none');
      actionHandoffProgress.value = 0;
      midnightExitProgress.value = 0;
      setMidnightTransitionPhase('idle');
    });
  }, [actionHandoffProgress, finishMidnightTransitionReload, isReducedMotion, midnightExitProgress, stateSwapProgress]);

  const beginMidnightTransition = useCallback(() => {
    if (midnightTransitionPhase !== 'idle') {
      return;
    }

    clearMidnightTransitionTimer();
    setRemainingDailyLockMs(0);
    setMidnightTransitionPhase('marker');
    midnightTransitionTimerRef.current = setTimeout(() => {
      midnightTransitionTimerRef.current = null;
      startMidnightTransitionExit();
    }, DAILY_LOCK_MIDNIGHT_MARKER_MS);
  }, [clearMidnightTransitionTimer, midnightTransitionPhase, startMidnightTransitionExit]);

  useEffect(() => {
    return () => {
      if (revealTimerRef.current) {
        clearTimeout(revealTimerRef.current);
        revealTimerRef.current = null;
      }

      clearMidnightTransitionTimer();
    };
  }, [clearMidnightTransitionTimer]);

  useEffect(() => {
    if (snapshot?.status === 'focus') {
      return;
    }

    clearMidnightTransitionTimer();
    if (midnightTransitionPhase !== 'idle') {
      setMidnightTransitionPhase('idle');
    }
    cancelAnimation(midnightExitProgress);
    midnightExitProgress.value = 0;
    previousRemainingDailyLockMsRef.current = null;
    setRemainingDailyLockMs(null);
  }, [clearMidnightTransitionTimer, midnightExitProgress, midnightTransitionPhase, snapshot?.status]);

  useEffect(() => {
    if (snapshot?.status !== 'focus') {
      return;
    }

    if (midnightTransitionPhase !== 'idle') {
      return;
    }

    const refreshRemaining = () => {
      const remaining = getRemainingDailyLockMs(Date.now());
      const previousRemaining = previousRemainingDailyLockMsRef.current;
      previousRemainingDailyLockMsRef.current = remaining;
      setRemainingDailyLockMs(remaining);
      const crossedMidnight = previousRemaining !== null && remaining > previousRemaining;
      if (remaining <= 0 || crossedMidnight) {
        beginMidnightTransition();
      }
    };

    refreshRemaining();
    const intervalId = setInterval(refreshRemaining, DAILY_LOCK_COUNTDOWN_REFRESH_MS);
    return () => {
      clearInterval(intervalId);
    };
  }, [beginMidnightTransition, midnightTransitionPhase, snapshot?.status]);

  useEffect(() => {
    if (isLoading || !snapshot) {
      return;
    }

    if (snapshot.status === 'completion' && previousSnapshotStatusRef.current !== 'completion') {
      if (!sonicFiredOnPressRef.current) {
        triggerSonicFeedback('focus-complete');
      }
      sonicFiredOnPressRef.current = false;
    }

    previousSnapshotStatusRef.current = snapshot.status;
  }, [isLoading, snapshot]);

  const handleRetryLoad = useCallback(() => {
    if (isReducedMotion) {
      void reloadCollection({ keepPreviousContent: true });
      return;
    }

    setIsActionPending(true);
    cancelAnimation(errorExitProgress);
    errorExitProgress.value = 0;

    void runFocusLensActionTransition({
      exitProgress: errorExitProgress,
      exitDuration: FOCUS_LENS_MOTION.stateSwap.out,
      enterProgress: stateSwapProgress,
      enterDuration: FOCUS_LENS_MOTION.stateSwap.in,
      apply: () => reloadCollection({ keepPreviousContent: true }),
      isReducedMotion: false,
    }).finally(() => {
      setIsActionPending(false);
      errorExitProgress.value = 0;
    });
  }, [errorExitProgress, isReducedMotion, reloadCollection, stateSwapProgress]);

  useEffect(() => {
    if (snapshot?.status !== 'focus') {
      setReminderFailureToast(null);
      setIsSchedulingReminder(false);
    }
    if (snapshot?.status !== 'completion') {
      completionProgressStartRef.current = null;
      clearCompletionDismissTimer();
      cancelAnimation(completionExitProgress);
      completionExitProgress.value = 0;
      completionDismissPhaseRef.current = 'idle';
    }
  }, [clearCompletionDismissTimer, completionExitProgress, snapshot?.status]);

  useFocusEffect(
    useCallback(() => {
      const isCompletionDismissActive =
        snapshotRef.current?.status === 'completion'
        && (
          completionDismissPhaseRef.current === 'scheduled'
          || completionDismissPhaseRef.current === 'exiting'
        );

      previousRenderableStatusRef.current = null;
      if (revealTimerRef.current) {
        clearTimeout(revealTimerRef.current);
        revealTimerRef.current = null;
      }
      clearMidnightTransitionTimer();
      if (!isCompletionDismissActive) {
        clearCompletionDismissTimer();
      }
      setIsCinematicRevealActive(false);
      setFlipRevealedItem(null);
      setMidnightTransitionPhase('idle');
      if (!isPreview) {
        previousRemainingDailyLockMsRef.current = null;
        setRemainingDailyLockMs(null);
      }
      cancelAnimation(revealFlipProgress);
      revealFlipProgress.value = 0;
      cancelAnimation(midnightExitProgress);
      midnightExitProgress.value = 0;
      cancelAnimation(actionHandoffProgress);
      actionHandoffProgress.value = 0;
      cancelAnimation(completeCommitProgress);
      completeCommitProgress.value = 0;
      cancelAnimation(completionHeaderProgress);
      completionHeaderProgress.value = 0;
      if (!isCompletionDismissActive) {
        cancelAnimation(completionExitProgress);
        completionExitProgress.value = 0;
        completionDismissPhaseRef.current = 'idle';
      }
      cancelAnimation(errorExitProgress);
      errorExitProgress.value = 0;
      if (!isCompletionDismissActive) {
        setIsActionPending(false);
      }
      setActionHandoff('none');
      focusSettleProgress.value = 0;
      sonicFiredOnPressRef.current = false;
      completionProgressStartRef.current = null;

      screenEnterProgress.value = 0;
      contentEnterProgress.value = 0;

      if (isReducedMotion) {
        screenEnterProgress.value = withTiming(1, { duration: FOCUS_LENS_MOTION.reduced });
        contentEnterProgress.value = withTiming(1, { duration: FOCUS_LENS_MOTION.reduced });
      } else {
        screenEnterProgress.value = withTiming(1, {
          duration: FOCUS_LENS_MOTION.routeEnter.screen,
          easing: FOCUS_LENS_EASE,
        });
        contentEnterProgress.value = withDelay(
          FOCUS_LENS_MOTION.routeEnter.contentDelay,
          withTiming(1, {
            duration: FOCUS_LENS_MOTION.routeEnter.content,
            easing: FOCUS_LENS_EASE,
          })
        );
      }

      if (!isPreview) {
        void reloadCollection({ keepPreviousContent: snapshotRef.current != null });
      } else if (previewState === 'focus') {
        setRemainingDailyLockMs(getRemainingDailyLockMs(Date.now()));
      }
    }, [
      actionHandoffProgress,
      clearMidnightTransitionTimer,
      clearCompletionDismissTimer,
      completeCommitProgress,
      completionExitProgress,
      completionHeaderProgress,
      contentEnterProgress,
      errorExitProgress,
      focusSettleProgress,
      isReducedMotion,
      isPreview,
      midnightExitProgress,
      previewState,
      reloadCollection,
      revealFlipProgress,
      screenEnterProgress,
    ])
  );

  const selectedItem = snapshot?.selectedItem ?? null;
  const renderedDeckProgress = headerDeckProgress.length > 0 ? headerDeckProgress : emptyDeckProgress;
  const renderableStatus: FocusLensRenderableStatus = isLoading && !isActionPending
    ? 'loading'
    : hasLoadError
      ? 'error'
      : (snapshot?.status ?? 'loading');
  const shouldRenderPreReveal = snapshot?.status === 'pre-reveal'
    && ((!isLoading || isActionPending) || isCinematicRevealActive);

  useEffect(() => {
    const previousStatus = previousRenderableStatusRef.current;
    previousRenderableStatusRef.current = renderableStatus;

    if (wasCinematicRevealRef.current) {
      stateSwapProgress.value = 1;
    } else if (isActionPending) {
      // Action transition owns stateSwapProgress until pending clears.
    } else if (renderableStatus === 'loading' || renderableStatus === 'error') {
      // Route-enter already fades content; loading/error are too brief to dim again.
      stateSwapProgress.value = 1;
    } else if (previousStatus === 'completion' && renderableStatus === 'pre-reveal') {
      // Completion exit already faded out; FacedownRitualCard owns pre-reveal entrance.
      stateSwapProgress.value = 1;
    } else if (previousStatus === null || previousStatus === 'loading' || previousStatus === 'error') {
      // First paint or error recovery — route-enter already owns the fade.
      stateSwapProgress.value = 1;
    } else if (previousStatus === renderableStatus) {
      stateSwapProgress.value = 1;
    } else {
      stateSwapProgress.value = 0;
      stateSwapProgress.value = withTiming(1, {
        duration: isReducedMotion ? FOCUS_LENS_MOTION.reduced : FOCUS_LENS_MOTION.stateSwap.in,
        easing: FOCUS_LENS_EASE_SOFT,
      });
    }
  }, [actionHandoff, isActionPending, isReducedMotion, renderableStatus, stateSwapProgress]);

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
        duration: FOCUS_LENS_MOTION.reveal.flipExit,
        easing: FOCUS_LENS_FLIP_EASE,
      });
      return;
    }
    wasFlipRevealSharedValue.value = 0;
    focusSettleProgress.value = withDelay(
      isReducedMotion ? 0 : 36,
      withTiming(1, {
        duration: isReducedMotion ? FOCUS_LENS_MOTION.reduced : FOCUS_LENS_MOTION.focusSettle,
        easing: FOCUS_LENS_EASE,
      })
    );
  }, [focusSettleProgress, isReducedMotion, renderableStatus, wasFlipRevealSharedValue]);

  const handleReveal = useCallback(async () => {
    setIsActionPending(true);

    try {
      const nextSnapshot = await revealFocusLens(locale);
      if (nextSnapshot.selectedItem) {
        track('focus_lens_revealed', {
          deck_id: nextSnapshot.selectedItem.deckId,
          card_id: nextSnapshot.selectedItem.cardId,
        });
      }
      setSnapshot(nextSnapshot);
      setHasLoadError(false);
    } catch {
      setSnapshot(null);
      setHasLoadError(true);
    } finally {
      setIsActionPending(false);
      setIsCinematicRevealActive(false);
    }
  }, [locale, track]);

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
      duration: FOCUS_LENS_MOTION.reveal.flip,
      easing: FOCUS_LENS_FLIP_EASE,
    });

    const minDelay = new Promise<void>((resolve) => {
      revealTimerRef.current = setTimeout(() => {
        revealTimerRef.current = null;
        resolve();
      }, FOCUS_LENS_MOTION.reveal.flip);
    });

    void (async () => {
      setIsActionPending(true);
      try {
        const [nextSnapshot] = await Promise.all([
          revealFocusLens(locale).then((snap) => {
            setFlipRevealedItem(snap.selectedItem ?? null);
            return snap;
          }),
          minDelay,
        ]);
        // Flip done — fade the pre-reveal stage out before swapping
        stageExitProgress.value = withTiming(1, {
          duration: FOCUS_LENS_MOTION.reveal.flipExit,
          easing: Easing.in(Easing.quad),
        });
        await new Promise<void>((resolve) => setTimeout(resolve, FOCUS_LENS_MOTION.reveal.flipExit));
        // Stage fully transparent — now mount the focus surface
        wasCinematicRevealRef.current = true;
        if (nextSnapshot.selectedItem) {
          track('focus_lens_revealed', {
            deck_id: nextSnapshot.selectedItem.deckId,
            card_id: nextSnapshot.selectedItem.cardId,
          });
        }
        setSnapshot(nextSnapshot);
        setHasLoadError(false);
      } catch {
        stageExitProgress.value = 0;
        setSnapshot(null);
        setHasLoadError(true);
      } finally {
        setIsActionPending(false);
        setIsCinematicRevealActive(false);
        setFlipRevealedItem(null);
        stageExitProgress.value = 0;
      }
    })();
  }, [handleReveal, isCinematicRevealActive, isReducedMotion, locale, revealFlipProgress, stageExitProgress, track]);

  const handleComplete = useCallback(async () => {
    if (!selectedItem) {
      return;
    }

    setIsActionPending(true);

    try {
      const nextSnapshot = await completeFocusLens(selectedItem, locale);
      track('focus_lens_completed', {
        deck_id: selectedItem.deckId,
        card_id: selectedItem.cardId,
      });
      const deckStates = await loadDeckStates(decks.map((deck) => deck.id));
      let completionSnapshotApplied = false;
      const applyCompletionSnapshot = () => {
        if (completionSnapshotApplied) {
          return;
        }
        completionSnapshotApplied = true;
        completionProgressStartRef.current = headerDeckProgressRef.current;
        setSnapshot(nextSnapshot);
        setHeaderDeckProgress(buildHeaderDeckProgress(deckStates));
        setHasLoadError(false);
        beginCompletionReveal();
      };

      if (nextSnapshot.status === 'completion') {
        setActionHandoff('focus-to-ritual');
        await runFocusLensActionTransition({
          exitProgress: actionHandoffProgress,
          exitDuration: isReducedMotion ? FOCUS_LENS_MOTION.reduced : FOCUS_LENS_MOTION.actionHandoff.crossfade,
          onExitThreshold: isReducedMotion ? undefined : applyCompletionSnapshot,
          apply: applyCompletionSnapshot,
          isReducedMotion,
        });
      } else {
        applyCompletionSnapshot();
      }
    } catch {
      setSnapshot(null);
      setHeaderDeckProgress(emptyDeckProgress);
      setHasLoadError(true);
    } finally {
      setIsActionPending(false);
      isHandoffCrossfade.value = 0;
      setActionHandoff('none');
      cancelAnimation(completeCommitProgress);
      completeCommitProgress.value = 0;
    }
  }, [
    actionHandoffProgress,
    beginCompletionReveal,
    buildHeaderDeckProgress,
    completeCommitProgress,
    decks,
    emptyDeckProgress,
    isReducedMotion,
    locale,
    selectedItem,
    track,
  ]);

  const handleCompletePress = useCallback(() => {
    if (!isReducedMotion) {
      sonicFiredOnPressRef.current = true;
      triggerSonicFeedback('focus-complete');
      cancelAnimation(completeCommitProgress);
      completeCommitProgress.value = 0;
      completeCommitProgress.value = withTiming(1, {
        duration: FOCUS_LENS_MOTION.completeCommit.out,
        easing: FOCUS_LENS_EASE_SOFT,
      });
    }
    void handleComplete();
  }, [completeCommitProgress, handleComplete, isReducedMotion]);

  const handleRemindLaterPress = useCallback(() => {
    if (!selectedItem || isSchedulingReminder) {
      return;
    }

    setReminderFailureToast(null);
    setIsSchedulingReminder(true);

    void (async () => {
      try {
        const result = await scheduleFocusLensReminderForActiveLock(locale);

        if (result.status === 'scheduled') {
          track('focus_lens_reminder_scheduled', {
            deck_id: selectedItem.deckId,
            card_id: selectedItem.cardId,
            replaced_existing: result.replacedExisting,
          });
          navigation.replace('Home', {
            reminderToast: {
              message: t('focusLens.reminder.successToast', {
                time: result.localTimeLabel,
              }),
            },
          });
          return;
        }

        if (result.status === 'denied') {
          setReminderFailureToast(t('focusLens.reminder.failure.denied'));
          return;
        }

        if (result.status === 'unsupported') {
          setReminderFailureToast(t('focusLens.reminder.failure.unsupported'));
          return;
        }

        setReminderFailureToast(t('focusLens.reminder.failure.noTimeLeft'));
      } catch {
        setReminderFailureToast(t('focusLens.error.body'));
      } finally {
        setIsSchedulingReminder(false);
      }
    })();
  }, [isSchedulingReminder, locale, navigation, selectedItem, t, track]);

  const screenEntryStyle = useAnimatedStyle(() => ({
    opacity: interpolate(screenEnterProgress.value, [0, 1], [0.82, 1], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(screenEnterProgress.value, [0, 1], [22, 0], Extrapolation.CLAMP) },
      { scale: interpolate(screenEnterProgress.value, [0, 1], [0.985, 1], Extrapolation.CLAMP) },
    ],
  }));
  const contentEntryStyle = useAnimatedStyle(() => ({
    opacity: interpolate(contentEnterProgress.value, [0, 1], [0.28, 1], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(contentEnterProgress.value, [0, 1], [30, 0], Extrapolation.CLAMP) },
      { scale: interpolate(contentEnterProgress.value, [0, 1], [0.972, 1], Extrapolation.CLAMP) },
    ],
  }));
  const stateSurfaceStyle = useAnimatedStyle(() => ({
    opacity: interpolate(stateSwapProgress.value, [0, 1], [0.16, 1], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(stateSwapProgress.value, [0, 1], [14, 0], Extrapolation.CLAMP) },
      { scale: interpolate(stateSwapProgress.value, [0, 1], [0.984, 1], Extrapolation.CLAMP) },
    ],
  }));
  const progressHeaderEnterStyle = useAnimatedStyle(() => ({
    opacity: interpolate(contentEnterProgress.value, [0, 1], [0, 1], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(contentEnterProgress.value, [0, 1], [12, 0], Extrapolation.CLAMP) },
      { scaleX: interpolate(contentEnterProgress.value, [0, 1], [0.86, 1], Extrapolation.CLAMP) },
    ],
  }));
  const completionHeaderEnterStyle = useAnimatedStyle(() => ({
    opacity: interpolate(completionHeaderProgress.value, [0, 1], [0, 1], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(completionHeaderProgress.value, [0, 1], [12, 0], Extrapolation.CLAMP) },
      { scaleX: interpolate(completionHeaderProgress.value, [0, 1], [0.86, 1], Extrapolation.CLAMP) },
    ],
  }));
  const completionExitStyle = useAnimatedStyle(() => ({
    opacity: interpolate(completionExitProgress.value, [0, 1], [1, 0], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(completionExitProgress.value, [0, 1], [0, 12], Extrapolation.CLAMP) },
      { scale: interpolate(completionExitProgress.value, [0, 1], [1, 0.984], Extrapolation.CLAMP) },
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
  const focusHeaderStyle = useAnimatedStyle(() => ({
    opacity: focusSettleProgress.value,
    transform: [
      { translateY: interpolate(focusSettleProgress.value, [0, 1], [12, 0], Extrapolation.CLAMP) },
      { scale: interpolate(focusSettleProgress.value, [0, 1], [0.985, 1], Extrapolation.CLAMP) },
    ],
  }));
  const completeCommitCardStyle = useAnimatedStyle(() => {
    if (isHandoffCrossfade.value > 0) {
      return {};
    }

    const commit = completeCommitProgress.value;
    return {
      opacity: interpolate(commit, [0, 1], [1, 0.92], Extrapolation.CLAMP),
      transform: [
        { scale: interpolate(commit, [0, 1], [1, 0.985], Extrapolation.CLAMP) },
      ],
    };
  });
  const completeCommitFooterStyle = useAnimatedStyle(() => {
    const commit = completeCommitProgress.value;
    const settle = focusSettleProgress.value;
    return {
      opacity: settle * interpolate(commit, [0, 1], [1, 0], Extrapolation.CLAMP),
      transform: [
        {
          translateY:
            interpolate(settle, [0, 1], [18, 0], Extrapolation.CLAMP)
            + interpolate(commit, [0, 1], [0, 8], Extrapolation.CLAMP),
        },
      ],
    };
  });
  const midnightFocusExitStyle = useAnimatedStyle(() => ({
    opacity: interpolate(midnightExitProgress.value, [0, 1], [1, 0], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(midnightExitProgress.value, [0, 1], [0, 16], Extrapolation.CLAMP) },
      { scale: interpolate(midnightExitProgress.value, [0, 1], [1, 0.984], Extrapolation.CLAMP) },
    ],
  }));
  const focusHandoffExitStyle = useAnimatedStyle(() => {
    if (isHandoffCrossfade.value === 0) {
      return {};
    }

    const handoff = actionHandoffProgress.value;
    const commit = completeCommitProgress.value;
    const commitOpacity = interpolate(commit, [0, 1], [1, 0.92], Extrapolation.CLAMP);
    const commitScale = interpolate(commit, [0, 1], [1, 0.985], Extrapolation.CLAMP);

    return {
      opacity: commitOpacity * interpolate(handoff, [0, 1], [1, 0], Extrapolation.CLAMP),
      transform: [
        { translateY: interpolate(handoff, [0, 1], [0, 16], Extrapolation.CLAMP) },
        {
          scale:
            commitScale * interpolate(handoff, [0, 1], [1, 0.984], Extrapolation.CLAMP),
        },
      ],
    };
  });
  const ritualHandoffEnterStyle = useAnimatedStyle(() => {
    if (isHandoffCrossfade.value === 0) {
      return {};
    }

    return {
      opacity: interpolate(actionHandoffProgress.value, [0, 1], [0.4, 1], Extrapolation.CLAMP),
      transform: [
        { translateY: interpolate(actionHandoffProgress.value, [0, 1], [14, 0], Extrapolation.CLAMP) },
        { scale: interpolate(actionHandoffProgress.value, [0, 1], [0.984, 1], Extrapolation.CLAMP) },
      ],
    };
  });
  const errorShellExitStyle = useAnimatedStyle(() => ({
    opacity: interpolate(errorExitProgress.value, [0, 1], [1, 0], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(errorExitProgress.value, [0, 1], [0, 12], Extrapolation.CLAMP) },
      { scale: interpolate(errorExitProgress.value, [0, 1], [1, 0.984], Extrapolation.CLAMP) },
    ],
  }));
  const snapshotFocusActive = !hasLoadError && snapshot?.status === 'focus' && selectedItem !== null;
  const isFocusHandoffActive = actionHandoff === 'focus-to-ritual';
  const showFocusShell = snapshotFocusActive || isFocusHandoffActive;
  const showRitualShell =
    !snapshotFocusActive || (isFocusHandoffActive && snapshot?.status !== 'focus');

  useEffect(() => {
    if (snapshot?.status !== 'completion' || isFocusHandoffActive || isActionPending) {
      return;
    }

    beginCompletionReveal();
  }, [beginCompletionReveal, isActionPending, isFocusHandoffActive, snapshot?.status]);

  useEffect(() => {
    if (isPreview) {
      return undefined;
    }

    if (snapshot?.status !== 'completion') {
      return undefined;
    }

    if (isFocusHandoffActive || isActionPending) {
      return undefined;
    }

    if (completionDismissPhaseRef.current !== 'idle') {
      return undefined;
    }

    completionDismissPhaseRef.current = 'scheduled';
    const delayMs = COMPLETION_REVEAL_SETTLE_MS + FOCUS_LENS_MOTION.completionDismiss.dwell;
    completionDismissTimerRef.current = setTimeout(() => {
      completionDismissTimerRef.current = null;
      startCompletionDismiss();
    }, delayMs);

    return () => {
      clearCompletionDismissTimer();
      if (completionDismissPhaseRef.current === 'scheduled') {
        completionDismissPhaseRef.current = 'idle';
      }
    };
  }, [
    clearCompletionDismissTimer,
    isActionPending,
    isFocusHandoffActive,
    isPreview,
    snapshot?.status,
    startCompletionDismiss,
  ]);

  const shouldShowProgressHeader =
    (!isLoading || isActionPending)
    && !hasLoadError
    && (snapshot?.status === 'completion' || snapshot?.status === 'no-focus');

  const shouldShowRitualStateError = (!isLoading || isActionPending) && hasLoadError;

  const shouldExpandRitualStateSurface =
    shouldShowRitualStateError
    || snapshot?.status === 'completion'
    || snapshot?.status === 'no-focus'
    || snapshot?.status === 'locked'
    || shouldRenderPreReveal;

  const completionProgressStartByDeckId = new Map(
    snapshot?.status === 'completion' && completionProgressStartRef.current
      ? completionProgressStartRef.current.map((item) => [item.deckId, item.progressRatio])
      : []
  );

  const ritualFocusActions = selectedItem ? (
    <View style={styles.ritualFocusActions}>
      <AppButton
        onPress={handleRemindLaterPress}
        disabled={isSchedulingReminder}
        accessibilityLabel={t('focusLens.remindLater')}
        label={t('focusLens.remindLater')}
        style={styles.ritualFocusButton}
        testID="focus-lens-remind-later"
        variant="secondary"
      />
      <AppButton
        onPress={handleCompletePress}
        accessibilityLabel={t('focusLens.completed')}
        label={t('focusLens.completed')}
        style={styles.ritualFocusButton}
        testID="focus-lens-completed"
        variant="primary"
      />
    </View>
  ) : null;

  const progressHeader = (
    <Animated.View
      style={[
        styles.progressHeader,
        styles.progressHeaderPinnedTop,
        snapshot?.status === 'completion' ? completionHeaderEnterStyle : progressHeaderEnterStyle,
        snapshot?.status === 'completion' ? completionExitStyle : null,
      ]}
      testID="focus-lens-progress-header"
    >
      <View style={styles.progressHeaderTopRow}>
        <View style={styles.progressHeaderRailCenter} pointerEvents="none">
          <View style={styles.progressHeaderRail} accessible={false}>
            {renderedDeckProgress.map((item) => {
              const startRatio = completionProgressStartByDeckId.get(item.deckId) ?? item.progressRatio;
              const didAdvance = startRatio < item.progressRatio;
              return (
                <AnimatedProgressSegment
                  key={item.deckId}
                  item={item}
                  startRatio={startRatio}
                  isReducedMotion={isReducedMotion}
                  didAdvance={didAdvance}
                  pulseDelay={
                    snapshot?.status === 'completion' && didAdvance
                      ? FOCUS_LENS_MOTION.completionReveal.segmentPulseDelay
                      : undefined
                  }
                />
              );
            })}
          </View>
        </View>
      </View>
    </Animated.View>
  );

  const ritualContent = (
    <Animated.View style={[styles.screen, screenEntryStyle]} testID="focus-lens-screen">
      <View style={styles.shellContainer}>
        {showRitualShell ? (
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={[styles.content, WEB_APP_FOREGROUND_FRAME, screenFrameStyle]}
            showsVerticalScrollIndicator={false}
            onScroll={handleGlobalNavigationScroll}
            scrollEventThrottle={16}
            testID={showFocusShell ? undefined : 'focus-lens-scroll-view'}
          >
            <Animated.View
              style={[
                styles.stateMotionSurface,
                shouldExpandRitualStateSurface
                  ? styles.stateMotionSurfaceCompletion
                  : styles.stateMotionSurfaceFitContent,
                contentEntryStyle,
                isFocusHandoffActive ? ritualHandoffEnterStyle : stateSurfaceStyle,
              ]}
            >
          {shouldShowProgressHeader ? progressHeader : null}

          {shouldShowRitualStateError ? (
            <View style={styles.ritualStateShellSlot}>
              <Animated.View style={errorShellExitStyle}>
                <AnimatedRitualStateShell
                  isReducedMotion={isReducedMotion}
                  style={styles.ritualStateShell}
                  testID="focus-lens-state-error"
                >
                  <StateCard
                    actions={null}
                    body={
                      <AnimatedStateCardContent
                        title={t('focusLens.error.title')}
                        body={t('focusLens.error.body')}
                        isReducedMotion={isReducedMotion}
                        actions={(
                          <View style={styles.stateActions}>
                            <AppButton
                              accessibilityLabel={t('common.tryAgain')}
                              label={t('common.tryAgain')}
                              onPress={handleRetryLoad}
                              variant="primary"
                            />
                            <AppButton
                              accessibilityLabel={t('common.back')}
                              label={t('common.back')}
                              onPress={handleOpenDeckCatalog}
                              variant="secondary"
                            />
                          </View>
                        )}
                      />
                    }
                    style={styles.stateCard}
                    title={null}
                  />
                </AnimatedRitualStateShell>
              </Animated.View>
            </View>
          ) : null}

          {(!isLoading || isActionPending) && snapshot?.status === 'locked' ? (
            <View style={styles.ritualStateShellSlot}>
              <EmptyStateCard
                title={t('focusLens.locked.title')}
                body={t('focusLens.locked.body')}
                isReducedMotion={isReducedMotion}
                testID="focus-lens-state-locked"
              >
                <View style={styles.stateActions}>
                  <AppButton
                    onPress={handleOpenDeckCatalog}
                    accessibilityLabel={t('common.back')}
                    label={t('common.back')}
                    style={styles.stateActionButton}
                    variant="secondary"
                  />
                </View>
              </EmptyStateCard>
            </View>
          ) : null}

          {(!isLoading || isActionPending) && snapshot?.status === 'no-focus' ? (
            <View style={styles.ritualStateShellSlot}>
              <EmptyStateCard
                title={t('focusLens.noFocus.title')}
                body={t('focusLens.noFocus.body')}
                isReducedMotion={isReducedMotion}
                testID="focus-lens-state-no-focus"
              >
                <View style={styles.stateActions}>
                  <AppButton
                    onPress={handleOpenDeckCatalog}
                    accessibilityLabel={t('common.back')}
                    label={t('common.back')}
                    style={styles.stateActionButton}
                    variant="secondary"
                  />
                </View>
              </EmptyStateCard>
            </View>
          ) : null}

          {(!isLoading || isActionPending) && snapshot?.status === 'completion' && selectedItem ? (
            <View style={styles.ritualStateShellSlot}>
              <Animated.View style={completionExitStyle}>
                <CompletionStateCard
                  title={t('focusLens.completion.title')}
                  archivedItemLabel={selectedItem.tituloAcao}
                  isReducedMotion={isReducedMotion}
                  skipShellEntrance={isFocusHandoffActive}
                  testID="focus-lens-state-completion"
                />
              </Animated.View>
            </View>
          ) : null}

          {shouldRenderPreReveal ? (
            <View style={styles.ritualStateShellSlot}>
              <View style={[styles.ritualSection, isCinematicRevealActive ? styles.ritualSectionRevealActive : null]}>
                <FacedownRitualCard
                  kicker={t('focusLens.preReveal.kicker')}
                  tapHint={t('focusLens.preReveal.tapHint')}
                  onPress={handleRevealPress}
                  isReducedMotion={isReducedMotion}
                  isFlipping={isCinematicRevealActive}
                  flipFrontStyle={flipFrontStyle}
                  flipBackStyle={flipBackStyle}
                  flipRevealedItem={flipRevealedItem}
                  flipStageExitStyle={flipStageExitStyle}
                />
              </View>
            </View>
          ) : null}

        </Animated.View>
          </ScrollView>
        ) : null}

        {showFocusShell && selectedItem ? (
          <Animated.View
            pointerEvents={isFocusHandoffActive ? 'none' : 'auto'}
            style={[
              styles.focusScreen,
              WEB_APP_FOREGROUND_FRAME,
              contentEntryStyle,
              isFocusHandoffActive ? styles.focusShellHandoff : null,
            ]}
          >
            <Animated.View
              style={[
                styles.focusContainer,
                midnightFocusExitStyle,
                isFocusHandoffActive ? focusHandoffExitStyle : undefined,
              ]}
            >
              <ScrollView
                style={styles.focusScroll}
                contentContainerStyle={[styles.focusScrollContent, focusScreenFrameStyle, focusFooterInsetStyle]}
                showsVerticalScrollIndicator={false}
                onScroll={handleGlobalNavigationScroll}
                scrollEventThrottle={16}
                testID="focus-lens-scroll-view"
              >
                {remainingDailyLockMs !== null ? (
                  <Animated.View style={[styles.focusHeader, focusHeaderStyle]} testID="focus-lens-daily-lock-countdown">
                    <View style={styles.dailyLockCountdownBanner}>
                      <Text style={styles.dailyLockCountdownText}>
                        {t('focusLens.dailyLock.countdown', {
                          remaining: midnightTransitionPhase === 'idle'
                            ? formatRemainingDailyLockTime(remainingDailyLockMs)
                            : '—',
                        })}
                      </Text>
                    </View>
                    {snapshot?.activeReminder ? (
                      <View style={styles.focusReminderHint} testID="focus-lens-focus-reminder-hint">
                        <Text style={styles.focusReminderHintText}>
                          {t('focusLens.reminder.hint', {
                            time: formatReminderTime(snapshot.activeReminder.scheduledFor, locale),
                          })}
                        </Text>
                      </View>
                    ) : null}
                  </Animated.View>
                ) : null}
                <Animated.View
                  style={[
                    styles.focusCardSection,
                    focusSurfaceStyle,
                    stateSurfaceStyle,
                    completeCommitCardStyle,
                  ]}
                  testID="focus-lens-focus-surface"
                >
                  <RitualCardStack>
                    <ReviewFocusCard
                      deckId={selectedItem.deckId}
                      tituloAcao={selectedItem.tituloAcao}
                      dica={selectedItem.dica}
                      passos={selectedItem.passos}
                      testID={`focus-lens-focus-${selectedItem.cardId}`}
                      variant="ritual"
                    />
                  </RitualCardStack>
                </Animated.View>
                <Animated.View style={[styles.focusFooter, completeCommitFooterStyle]}>
                  {ritualFocusActions}
                </Animated.View>
              </ScrollView>
            </Animated.View>
          </Animated.View>
        ) : null}
      </View>
      {reminderFailureToastMessage ? (
        <ReminderToastOverlay
          message={reminderFailureToastMessage}
          bottomInset={insets.bottom}
          animatedStyle={reminderFailureToastAnimatedStyle}
          testID="focus-lens-reminder-failure-toast"
        />
      ) : null}
      <GlobalNavigationOverlay
        activeRoute="FocusLens"
        onPressDeckCatalog={handleOpenDeckCatalog}
        onPressFocusLens={undefined}
        bottomInset={insets.bottom}
        visible={isGlobalNavigationVisible}
      />
    </Animated.View>
  );

  if (isPreview && previewState) {
    return (
      <FocusLensPreviewShell
        activeState={previewState}
        onSelectState={(nextState) =>
          navigation.replace('FocusLensPreview', { state: nextState })
        }
      >
        {ritualContent}
      </FocusLensPreviewShell>
    );
  }

  return ritualContent;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  shellContainer: {
    flex: 1,
    position: 'relative',
  },
  focusShellHandoff: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 2,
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
  progressHeader: {
    position: 'relative',
    zIndex: 30,
    overflow: 'visible',
    width: '100%',
    marginBottom: 0,
    gap: SPACING.xs,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  progressHeaderPinnedTop: {
    alignSelf: 'stretch',
    marginBottom: SPACING.lg,
  },
  progressHeaderTopRow: {
    position: 'relative',
    zIndex: 20,
    minHeight: 44,
    width: '100%',
    maxWidth: 300,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressHeaderRailCenter: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 0,
  },
  progressHeaderRail: {
    flexDirection: 'row',
    gap: SPACING.xs,
    width: '100%',
  },
  progressHeaderSegmentShell: {
    flex: 1,
    position: 'relative',
    overflow: 'visible',
    justifyContent: 'center',
    minHeight: 18,
  },
  progressHeaderSegmentTrack: {
    height: 6,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.paperSinged,
    overflow: 'hidden',
    zIndex: 1,
  },
  progressHeaderSegmentGlow: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%',
    marginTop: -9,
    height: 18,
    borderRadius: RADII.pill,
    zIndex: 0,
  },
  progressHeaderSegmentGlowScale: {
    width: '100%',
    transformOrigin: 'left',
  },
  progressHeaderSegmentFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: RADII.pill,
    zIndex: 1,
  },
  progressHeaderSegmentFillScale: {
    width: '100%',
    transformOrigin: 'left',
  },
  stateMotionSurface: {
    flexGrow: 1,
    width: '100%',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    gap: SPACING.lg,
  },
  stateMotionSurfaceFitContent: {
    height: 'fit-content' as DimensionValue,
  },
  stateMotionSurfaceCompletion: {
    flex: 1,
  },
  ritualStateShellSlot: {
    flexGrow: 1,
    width: '100%',
    justifyContent: 'center',
  },
  ritualStateShell: {
    width: '100%',
  },
  focusScreen: {
    flex: 1,
    width: '100%',
    gap: SPACING.md,
  },
  focusContainer: {
    flex: 1,
  },
  focusHeader: {
    alignItems: 'center',
    paddingBottom: SPACING.xl,
    gap: SPACING.xs,
  },
  dailyLockCountdownBanner: {
    maxWidth: '100%',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.pill,
    backgroundColor: withAlpha(COLORS.canvas, 0.92),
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
    gap: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  focusCardSection: {
    alignSelf: 'stretch',
    width: '100%',
  },
  focusFooter: {
    paddingTop: SPACING.md,
    gap: SPACING.sm,
  },
  stateCard: {
    width: '100%',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.section,
    paddingBottom: SPACING.section,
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
    textAlign: 'center',
  },
  stateBody: {
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.regular,
    fontSize: TYPE_SCALE.body,
    lineHeight: 24,
    textAlign: 'center',
  },
  ritualSection: {
    gap: SPACING.md,
    alignSelf: 'stretch',
    width: '100%',
    height: 'fit-content' as DimensionValue,
  },
  ritualSectionRevealActive: {
    position: 'relative',
    zIndex: 40,
    elevation: 40,
  },
  cardStackContainer: {
    position: 'relative',
    justifyContent: 'flex-start',
    width: '100%',
    minHeight: RITUAL_STACK_MIN_HEIGHT,
  },
  cardStackContainerCard: {
    alignItems: 'center',
    alignSelf: 'center',
    width: '100%',
    maxWidth: LOCKED_CARD_MAX_WIDTH,
    minHeight: 0,
    paddingBottom: SPACING.xl,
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
    bottom: SPACING.xl,
    borderRadius: RADII.softCard,
    transform: [{ translateY: -5 }, { rotate: '-3deg' }],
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
    bottom: SPACING.md,
    borderRadius: RADII.softCard,
    transform: [{ translateY: -2 }, { rotate: '1.6deg' }],
    opacity: 0.9,
  },
  cardStackForeground: {
    zIndex: 3,
    width: '100%',
  },
  facedownStage: {
    width: '100%',
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: SPACING.md,
  },
  facedownCardMotionShell: {
    width: '100%',
    alignSelf: 'stretch',
    alignItems: 'center',
    position: 'relative',
    marginTop: SPACING.md,
  },
  facedownAura: {
    position: 'absolute',
    top: 24,
    width: '100%',
    height: FACEDOWN_STACK_MIN_HEIGHT + 56,
    alignItems: 'center',
    justifyContent: 'center',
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
  },
  lockedCardFace: {
    aspectRatio: 0.86,
    minHeight: 0,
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
    backgroundColor: COLORS.bodySlate,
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
  facedownSealCompact: {
    width: 64,
    height: 64,
    borderRadius: 999,
    backgroundColor: COLORS.bodySlate,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: withAlpha(COLORS.inverseText, 0.10),
  },
  facedownSealOuterCompact: {
    width: 47,
    height: 47,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: withAlpha(COLORS.inverseText, 0.68),
    alignItems: 'center',
    justifyContent: 'center',
  },
  facedownSealInnerCompact: {
    width: 27,
    height: 27,
    borderRadius: 999,
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingLeft: 2,
    gap: 4,
  },
  facedownSealGlyphLine1Compact: {
    width: 22,
    height: 2,
    borderRadius: 1,
    backgroundColor: COLORS.inverseText,
  },
  facedownSealGlyphLine2Compact: {
    width: 17,
    height: 2,
    borderRadius: 1,
    backgroundColor: withAlpha(COLORS.inverseText, 0.70),
  },
  facedownSealGlyphLine3Compact: {
    width: 12,
    height: 2,
    borderRadius: 1,
    backgroundColor: withAlpha(COLORS.inverseText, 0.45),
  },
  facedownCopyBlock: {
    width: '100%',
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
    color: withAlpha(COLORS.textSecondary, 1),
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
    paddingTop: SPACING.xl,
  },
  stateActionButton: {
    marginTop: SPACING.sm,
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
  dailyLockCountdownText: {
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.medium,
    fontSize: TYPE_SCALE.label,
    fontWeight: FONT_WEIGHT.medium,
    textAlign: 'center',
  },
  ritualFocusButton: {
    flex: 1,
  },
  pressed: {
    opacity: 0.88,
  },
  tilePressed: {
    opacity: 0.88,
  },
  completionCard: {
    alignItems: 'center',
    width: '100%',
  },
  completionCheckDisc: {
    width: 88,
    height: 88,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.ember,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: withAlpha(COLORS.inverseText, 0.1),
  },
  completionCheckDiscRing: {
    width: 64,
    height: 64,
    borderRadius: RADII.pill,
    borderWidth: 2,
    borderColor: COLORS.successSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completionConfirmationMark: {
    width: '100%',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: SPACING.lg,
    marginBottom: SPACING.md,
    zIndex: 2,
  },
  completionArchiveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginTop: SPACING.sm,
    marginBottom: SPACING.sm,
    paddingVertical: SPACING.compact,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: withAlpha(COLORS.canvas, 0.78),
  },
  completionReceiptMarker: {
    width: 7,
    height: 7,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.ember,
    flexShrink: 0,
  },
  completionArchiveLabel: {
    flex: 1,
    color: COLORS.bodySlate,
    fontFamily: FONT_FAMILIES.regular,
    fontSize: TYPE_SCALE.body,
    fontWeight: FONT_WEIGHT.regular,
    lineHeight: 20,
  },
  completionTitle: {
    alignSelf: 'center',
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.semibold,
    fontSize: TYPE_SCALE.title,
    fontWeight: FONT_WEIGHT.semibold,
    textAlign: 'center',
  },
  completionContinuationPanel: {
    alignSelf: 'stretch',
    gap: SPACING.lg,
    paddingTop: 52,
    paddingHorizontal: SPACING.lg,
    paddingBottom: 52,
    borderRadius: RADII.xl,
    backgroundColor: withAlpha(COLORS.successSurface, 0.38),
    borderWidth: 1,
    borderColor: withAlpha(COLORS.ember, 0.32),
  },
  progressHeaderSegmentPulse: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: RADII.pill,
    zIndex: 2,
  },
  progressHeaderSegmentLeadingEdge: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: 2,
    borderRadius: RADII.pill,
  },
});
