import React, { useCallback, useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolateColor,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { ShaderBackground } from './ShaderBackground';
import { useLocale } from '../i18n/LocaleContext';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import {
  COLORS,
  FONT_FAMILIES,
  FONT_WEIGHT,
  RADII,
  SPACING,
} from '../theme/tokens';

const BREATH_EASE = Easing.bezier(0.16, 1, 0.3, 1);

const MIN_VISIBLE_MS = 900;
const REDUCED_MOTION_MIN_MS = 180;
const FADE_OUT_MS = 240;
const REDUCED_MOTION_FADE_MS = 120;
const SEGMENT_STAGGER_MS = 120;
const SEGMENT_FILL_MS = 280;
const TITLE_REVEAL_DELAY_MS = 300;
const SUBTITLE_REVEAL_DELAY_MS = 420;
const COPY_REVEAL_MS = 320;
const TITLE_SCALE_IN_MS = 420;

const SEGMENT_WIDTH = 44;
const SEGMENT_HEIGHT = 8;
const SPLASH_MAX_WIDTH = 360;

type StartupSplashProps = {
  isBootstrapReady: boolean;
  onComplete: () => void;
};

export function StartupSplash({ isBootstrapReady, onComplete }: StartupSplashProps) {
  const { t } = useLocale();
  const isReducedMotion = useReducedMotionPreference() === true;

  const overlayOpacity = useSharedValue(1);
  const titleOpacity = useSharedValue(isReducedMotion ? 1 : 0);
  const titleTranslateY = useSharedValue(isReducedMotion ? 0 : 8);
  const titleScale = useSharedValue(isReducedMotion ? 1 : 0.96);
  const subtitleOpacity = useSharedValue(isReducedMotion ? 1 : 0);
  const subtitleTranslateY = useSharedValue(isReducedMotion ? 0 : 8);
  const segment0Fill = useSharedValue(isReducedMotion ? 1 : 0);
  const segment1Fill = useSharedValue(isReducedMotion ? 1 : 0);
  const segment2Fill = useSharedValue(isReducedMotion ? 1 : 0);

  const mountedAtRef = useRef<number | null>(null);
  const completedRef = useRef(false);
  const wasReadyOnMountRef = useRef(isBootstrapReady);

  useEffect(() => {
    mountedAtRef.current = Date.now();

    if (isReducedMotion) {
      return;
    }

    segment0Fill.value = withDelay(
      SEGMENT_STAGGER_MS,
      withTiming(1, { duration: SEGMENT_FILL_MS, easing: BREATH_EASE })
    );
    segment1Fill.value = withDelay(
      SEGMENT_STAGGER_MS * 2,
      withTiming(1, { duration: SEGMENT_FILL_MS, easing: BREATH_EASE })
    );
    segment2Fill.value = withDelay(
      SEGMENT_STAGGER_MS * 3,
      withTiming(1, { duration: SEGMENT_FILL_MS, easing: BREATH_EASE })
    );

    titleOpacity.value = withDelay(
      TITLE_REVEAL_DELAY_MS,
      withTiming(1, { duration: COPY_REVEAL_MS, easing: BREATH_EASE })
    );
    titleTranslateY.value = withDelay(
      TITLE_REVEAL_DELAY_MS,
      withTiming(0, { duration: COPY_REVEAL_MS, easing: BREATH_EASE })
    );
    titleScale.value = withDelay(
      TITLE_REVEAL_DELAY_MS,
      withTiming(1, { duration: TITLE_SCALE_IN_MS, easing: BREATH_EASE })
    );

    subtitleOpacity.value = withDelay(
      SUBTITLE_REVEAL_DELAY_MS,
      withTiming(1, { duration: COPY_REVEAL_MS, easing: BREATH_EASE })
    );
    subtitleTranslateY.value = withDelay(
      SUBTITLE_REVEAL_DELAY_MS,
      withTiming(0, { duration: COPY_REVEAL_MS, easing: BREATH_EASE })
    );
  }, [
    isReducedMotion,
    segment0Fill,
    segment1Fill,
    segment2Fill,
    subtitleOpacity,
    subtitleTranslateY,
    titleOpacity,
    titleScale,
    titleTranslateY,
  ]);

  const finalize = useCallback(() => {
    if (completedRef.current) {
      return;
    }
    completedRef.current = true;

    const fadeDuration = isReducedMotion ? REDUCED_MOTION_FADE_MS : FADE_OUT_MS;

    overlayOpacity.value = withTiming(
      0,
      { duration: fadeDuration, easing: BREATH_EASE },
      (finished) => {
        if (finished) {
          runOnJS(onComplete)();
        }
      }
    );
  }, [isReducedMotion, onComplete, overlayOpacity]);

  useEffect(() => {
    if (!isBootstrapReady || completedRef.current) {
      return;
    }

    if (wasReadyOnMountRef.current) {
      finalize();
      return;
    }

    const minMs = isReducedMotion ? REDUCED_MOTION_MIN_MS : MIN_VISIBLE_MS;
    const elapsed =
      mountedAtRef.current === null ? 0 : Date.now() - mountedAtRef.current;
    const wait = Math.max(0, minMs - elapsed);

    if (wait === 0) {
      finalize();
      return;
    }

    const handle = setTimeout(finalize, wait);
    return () => clearTimeout(handle);
  }, [finalize, isBootstrapReady, isReducedMotion]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleTranslateY.value }, { scale: titleScale.value }],
  }));

  const subtitleStyle = useAnimatedStyle(() => ({
    opacity: subtitleOpacity.value,
    transform: [{ translateY: subtitleTranslateY.value }],
  }));

  const segment0Style = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      segment0Fill.value,
      [0, 1],
      [COLORS.singed, COLORS.curriculoAccent]
    ),
    opacity: 0.68 + segment0Fill.value * 0.32,
  }));

  const segment1Style = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      segment1Fill.value,
      [0, 1],
      [COLORS.singed, COLORS.portfolioAccent]
    ),
    opacity: 0.68 + segment1Fill.value * 0.32,
  }));

  const segment2Style = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      segment2Fill.value,
      [0, 1],
      [COLORS.singed, COLORS.linkedinAccent]
    ),
    opacity: 0.68 + segment2Fill.value * 0.32,
  }));

  const accessibilityLabel = `${t('splash.title')}. ${t('splash.subtitle')}`;

  return (
    <Animated.View
      pointerEvents="none"
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={[styles.root, overlayStyle]}
    >
      <ShaderBackground />
      <View style={styles.center}>
        <View style={styles.textBlock}>
          <Animated.Text style={[styles.title, titleStyle]}>
            {t('splash.title')}
          </Animated.Text>
          <Animated.Text style={[styles.subtitle, subtitleStyle]}>
            {t('splash.subtitle')}
          </Animated.Text>
        </View>

        <View style={styles.segments}>
          <Animated.View
            testID="startup-splash-segment"
            style={[styles.segment, segment0Style]}
          />
          <Animated.View
            testID="startup-splash-segment"
            style={[styles.segment, segment1Style]}
          />
          <Animated.View
            testID="startup-splash-segment"
            style={[styles.segment, segment2Style]}
          />
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.canvas,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    maxWidth: SPLASH_MAX_WIDTH,
    gap: SPACING.xxl,
    paddingHorizontal: SPACING.xxl,
  },
  segments: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginTop: SPACING.xs,
  },
  segment: {
    width: SEGMENT_WIDTH,
    height: SEGMENT_HEIGHT,
    borderRadius: RADII.pill,
  },
  textBlock: {
    alignItems: 'center',
    width: '100%',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  title: {
    fontSize: 50,
    lineHeight: 58,
    color: COLORS.ink,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
    letterSpacing: 2.8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.textSecondary,
    fontWeight: FONT_WEIGHT.medium,
    fontFamily: FONT_FAMILIES.medium,
    letterSpacing: -0.2,
    textAlign: 'center',
  },
});
