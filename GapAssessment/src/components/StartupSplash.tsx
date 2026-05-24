import React, { useCallback, useEffect, useRef } from 'react';
import { Image, StyleSheet, View } from 'react-native';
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

const MIN_VISIBLE_MS = 1400;
const REDUCED_MOTION_MIN_MS = 300;
const FADE_OUT_MS = 300;
const REDUCED_MOTION_FADE_MS = 120;

const MARK_SIZE = 88;
const MARK_RADIUS = 22;
const SEGMENT_WIDTH = 32;
const SEGMENT_HEIGHT = 6;

type StartupSplashProps = {
  isBootstrapReady: boolean;
  onComplete: () => void;
};

export function StartupSplash({ isBootstrapReady, onComplete }: StartupSplashProps) {
  const { t } = useLocale();
  const isReducedMotion = useReducedMotionPreference() === true;

  const overlayOpacity = useSharedValue(1);
  const markOpacity = useSharedValue(isReducedMotion ? 1 : 0);
  const markScale = useSharedValue(isReducedMotion ? 1 : 0.94);
  const titleOpacity = useSharedValue(isReducedMotion ? 1 : 0);
  const titleTranslateY = useSharedValue(isReducedMotion ? 0 : 8);
  const subtitleOpacity = useSharedValue(isReducedMotion ? 1 : 0);
  const subtitleTranslateY = useSharedValue(isReducedMotion ? 0 : 8);
  const segment0Fill = useSharedValue(isReducedMotion ? 1 : 0);
  const segment1Fill = useSharedValue(isReducedMotion ? 1 : 0);
  const segment2Fill = useSharedValue(isReducedMotion ? 1 : 0);

  const mountedAtRef = useRef<number | null>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    mountedAtRef.current = Date.now();

    if (isReducedMotion) {
      return;
    }

    markOpacity.value = withTiming(1, { duration: 360, easing: BREATH_EASE });
    markScale.value = withTiming(1, { duration: 480, easing: BREATH_EASE });

    segment0Fill.value = withDelay(
      220,
      withTiming(1, { duration: 320, easing: BREATH_EASE })
    );
    segment1Fill.value = withDelay(
      380,
      withTiming(1, { duration: 320, easing: BREATH_EASE })
    );
    segment2Fill.value = withDelay(
      540,
      withTiming(1, { duration: 320, easing: BREATH_EASE })
    );

    titleOpacity.value = withDelay(
      360,
      withTiming(1, { duration: 380, easing: BREATH_EASE })
    );
    titleTranslateY.value = withDelay(
      360,
      withTiming(0, { duration: 380, easing: BREATH_EASE })
    );

    subtitleOpacity.value = withDelay(
      520,
      withTiming(1, { duration: 380, easing: BREATH_EASE })
    );
    subtitleTranslateY.value = withDelay(
      520,
      withTiming(0, { duration: 380, easing: BREATH_EASE })
    );
  }, [
    isReducedMotion,
    markOpacity,
    markScale,
    segment0Fill,
    segment1Fill,
    segment2Fill,
    subtitleOpacity,
    subtitleTranslateY,
    titleOpacity,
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

  const markStyle = useAnimatedStyle(() => ({
    opacity: markOpacity.value,
    transform: [{ scale: markScale.value }],
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleTranslateY.value }],
  }));

  const subtitleStyle = useAnimatedStyle(() => ({
    opacity: subtitleOpacity.value,
    transform: [{ translateY: subtitleTranslateY.value }],
  }));

  const segment0Style = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      segment0Fill.value,
      [0, 1],
      [COLORS.singed, COLORS.ember]
    ),
    opacity: 0.68 + segment0Fill.value * 0.32,
  }));

  const segment1Style = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      segment1Fill.value,
      [0, 1],
      [COLORS.singed, COLORS.ember]
    ),
    opacity: 0.68 + segment1Fill.value * 0.32,
  }));

  const segment2Style = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      segment2Fill.value,
      [0, 1],
      [COLORS.singed, COLORS.ember]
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
        <Animated.View style={[styles.markFrame, markStyle]}>
          <Image
            source={require('../../assets/icon.png')}
            style={styles.markImage}
            resizeMode="cover"
          />
        </Animated.View>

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

        <View style={styles.textBlock}>
          <Animated.Text style={[styles.title, titleStyle]}>
            {t('splash.title')}
          </Animated.Text>
          <Animated.Text style={[styles.subtitle, subtitleStyle]}>
            {t('splash.subtitle')}
          </Animated.Text>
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
    gap: SPACING.lg,
    paddingHorizontal: SPACING.xxl,
  },
  markFrame: {
    width: MARK_SIZE,
    height: MARK_SIZE,
    borderRadius: MARK_RADIUS,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: COLORS.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.borderSoft,
    boxShadow: '0 6px 24px rgba(42, 35, 30, 0.08)',
  },
  markImage: {
    width: '100%',
    height: '100%',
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
    gap: SPACING.xs,
    marginTop: SPACING.sm,
  },
  title: {
    fontSize: 44,
    lineHeight: 52,
    color: COLORS.ink,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
    letterSpacing: 2,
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
