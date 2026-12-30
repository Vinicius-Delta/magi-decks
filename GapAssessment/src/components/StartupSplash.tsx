import React, { useCallback, useEffect, useRef } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { LensBase, LensClip, LensRim, type LensGeometry } from './focus/LensPiece';
import { ReliefTone } from './ui';
import { useLocale } from '../i18n/LocaleContext';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { getDeckTheme } from '../theme/deckThemes';
import { REDUCED_SPLASH_MS, SPLASH_MS, mix, outBack, outCubic, span } from '../theme/motion';
import { RELIEF_STYLE } from '../theme/relief';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT } from '../theme/tokens';

const FADE_EASE = Easing.bezier(0.16, 1, 0.3, 1);

/** The entrance takes 900 ms; the finished screen holds for a moment before leaving. */
const MIN_VISIBLE_MS = 1200;
const REDUCED_MOTION_MIN_MS = REDUCED_SPLASH_MS;
const FADE_OUT_MS = 240;
const REDUCED_MOTION_FADE_MS = 120;

/* Positions on the 390 x 844 screen of the approved frames. */
const STAGE_WIDTH = 390;
const STAGE_HEIGHT = 844;
const CARD = { width: 176, height: 226, centerX: 178, centerY: 320, radius: 18 } as const;
const LENS_RADIUS = 66;
const LENS_FROM = { x: 318, y: 470 } as const;
const LENS_TO = { x: 224, y: 356 } as const;
const LENS_ZOOM = 1.2;
const TITLE_TOP = 528;
const SUBTITLE_TOP = 610;

type StartupSplashProps = {
  isBootstrapReady: boolean;
  onComplete: () => void;
};

function SplashCard({ clock }: { clock: SharedValue<number> }) {
  const theme = getDeckTheme('curriculo');
  const style = useAnimatedStyle(() => {
    const rise = outCubic(span(clock.value, 0, 380));
    return {
      opacity: span(clock.value, 0, 220),
      transform: [{ translateY: mix(46, 0, rise) }, { rotate: `${mix(0, -6, rise)}deg` }],
    };
  });

  return (
    <Animated.View style={[styles.card, { backgroundColor: theme.surface }, style]}>
      <ReliefTone color={theme.surfaceMuted} radius={CARD.radius} />
      <View style={[styles.cardTitleLine, { backgroundColor: theme.onSurface }]} />
      {[0, 1, 2, 3, 4].map((line) => (
        <View
          key={line}
          style={[
            styles.cardLine,
            { backgroundColor: theme.onSurface, top: 64 + line * 26, width: 128 - (line % 3) * 30 },
          ]}
        />
      ))}
    </Animated.View>
  );
}

export function StartupSplash({ isBootstrapReady, onComplete }: StartupSplashProps) {
  const { t } = useLocale();
  const window = useWindowDimensions();
  const isReducedMotion = useReducedMotionPreference() === true;
  const scale = Math.min(1, window.width / STAGE_WIDTH, window.height / 560);

  const overlayOpacity = useSharedValue(1);
  /** Milliseconds into the entrance. */
  const clock = useSharedValue(0);
  const stageOpacity = useSharedValue(1);

  const mountedAtRef = useRef<number | null>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    mountedAtRef.current = Date.now();

    if (isReducedMotion) {
      clock.value = SPLASH_MS;
      stageOpacity.value = 0;
      stageOpacity.value = withTiming(1, { duration: REDUCED_SPLASH_MS, easing: Easing.inOut(Easing.cubic) });
      return;
    }

    clock.value = withTiming(SPLASH_MS, { duration: SPLASH_MS, easing: Easing.linear });
  }, [clock, isReducedMotion, stageOpacity]);

  const finalize = useCallback(() => {
    if (completedRef.current) {
      return;
    }
    completedRef.current = true;

    const fadeDuration = isReducedMotion ? REDUCED_MOTION_FADE_MS : FADE_OUT_MS;

    overlayOpacity.value = withTiming(
      0,
      { duration: fadeDuration, easing: FADE_EASE },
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

  const lens = useDerivedValue<LensGeometry>(() => {
    const travel = clock.value > 220 ? outBack(span(clock.value, 220, 700)) : 0;
    return {
      cx: mix(LENS_FROM.x, LENS_TO.x, travel),
      cy: mix(LENS_FROM.y, LENS_TO.y, travel),
      r: LENS_RADIUS,
      unit: 1,
      ring: span(clock.value, 220, 380),
      shine: 0.6,
    };
  });
  const glassOpacity = useDerivedValue(() => span(clock.value, 220, 380));

  const stageStyle = useAnimatedStyle(() => ({ opacity: stageOpacity.value }));
  const magnifyStyle = useAnimatedStyle(() => {
    const dx = lens.value.cx - STAGE_WIDTH / 2;
    const dy = lens.value.cy - STAGE_HEIGHT / 2;
    return {
      transform: [
        { translateX: dx },
        { translateY: dy },
        { scale: LENS_ZOOM },
        { translateX: -dx },
        { translateY: -dy },
      ],
    };
  });
  const titleStyle = useAnimatedStyle(() => {
    const k = outCubic(span(clock.value, 480, 780));
    return { opacity: k, transform: [{ translateY: mix(14, 0, k) }] };
  });
  const subtitleStyle = useAnimatedStyle(() => {
    const k = outCubic(span(clock.value, 580, 900));
    return { opacity: k, transform: [{ translateY: mix(10, 0, k) }] };
  });

  const accessibilityLabel = `${t('splash.title')}. ${t('splash.subtitle')}`;

  return (
    <Animated.View
      pointerEvents="none"
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={[styles.root, overlayStyle]}
    >
      <Animated.View style={[styles.stage, { transform: [{ scale }] }]}>
        <Animated.View style={[styles.fill, stageStyle]}>
          <View style={styles.fill} testID="startup-splash-card">
            <SplashCard clock={clock} />
          </View>
          <View style={styles.fill} testID="startup-splash-lens">
            <LensBase geometry={lens} width={STAGE_WIDTH} height={STAGE_HEIGHT} />
            <LensClip geometry={lens} width={STAGE_WIDTH} height={STAGE_HEIGHT} opacity={glassOpacity}>
              <View style={styles.glassPaper} />
              <Animated.View style={[styles.fill, magnifyStyle]}>
                <SplashCard clock={clock} />
              </Animated.View>
            </LensClip>
            <LensRim geometry={lens} width={STAGE_WIDTH} height={STAGE_HEIGHT} />
          </View>
          <Animated.Text testID="startup-splash-title" style={[styles.title, titleStyle]}>
            {t('splash.title')}
          </Animated.Text>
          <Animated.Text testID="startup-splash-subtitle" style={[styles.subtitle, subtitleStyle]}>
            {t('splash.subtitle')}
          </Animated.Text>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.canvas,
    overflow: 'hidden',
  },
  stage: {
    width: STAGE_WIDTH,
    height: STAGE_HEIGHT,
  },
  fill: {
    ...StyleSheet.absoluteFillObject,
  },
  glassPaper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.canvas,
  },
  card: {
    ...RELIEF_STYLE,
    position: 'absolute',
    left: CARD.centerX - CARD.width / 2,
    top: CARD.centerY - CARD.height / 2,
    width: CARD.width,
    height: CARD.height,
    borderRadius: CARD.radius,
  },
  cardTitleLine: {
    position: 'absolute',
    left: 22,
    top: 28,
    width: 100,
    height: 11,
    borderRadius: 5.5,
  },
  cardLine: {
    position: 'absolute',
    left: 22,
    height: 8,
    borderRadius: 4,
    opacity: 0.5,
  },
  title: {
    position: 'absolute',
    top: TITLE_TOP,
    left: 0,
    right: 0,
    color: COLORS.ink,
    fontSize: 72,
    lineHeight: 80,
    letterSpacing: -2,
    fontFamily: FONT_FAMILIES.bold,
    fontWeight: FONT_WEIGHT.bold,
    textAlign: 'center',
  },
  subtitle: {
    position: 'absolute',
    top: SUBTITLE_TOP,
    left: 0,
    right: 0,
    color: COLORS.textSecondary,
    fontSize: 18,
    lineHeight: 24,
    fontFamily: FONT_FAMILIES.medium,
    fontWeight: FONT_WEIGHT.medium,
    textAlign: 'center',
  },
});
