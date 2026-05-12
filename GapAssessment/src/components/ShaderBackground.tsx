import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { COLORS } from '../theme/tokens';

const DEFAULT_SCALE = 1.04;
const SCALE_ANIMATION_DURATION_MS = 420;

type ShaderBackgroundProps = {
  targetScale?: number;
  isReducedMotion?: boolean;
};

function withAlpha(hex: string, alpha: number) {
  const normalized = hex.replace('#', '');
  const value = normalized.length === 3
    ? normalized.split('').map((char) => `${char}${char}`).join('')
    : normalized;
  const red = Number.parseInt(value.slice(0, 2), 16);
  const green = Number.parseInt(value.slice(2, 4), 16);
  const blue = Number.parseInt(value.slice(4, 6), 16);

  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

export function ShaderBackground({
  targetScale = DEFAULT_SCALE,
  isReducedMotion = false,
}: ShaderBackgroundProps) {
  const globalScale = useSharedValue(targetScale);
  const northDrift = useSharedValue(0);
  const middleDrift = useSharedValue(0);

  useEffect(() => {
    globalScale.value = withTiming(targetScale, {
      duration: isReducedMotion ? 0 : SCALE_ANIMATION_DURATION_MS,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    });
  }, [globalScale, isReducedMotion, targetScale]);

  useEffect(() => {
    if (isReducedMotion) {
      cancelAnimation(northDrift);
      cancelAnimation(middleDrift);
      northDrift.value = 0.42;
      middleDrift.value = 0.56;
      return undefined;
    }

    northDrift.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 18000, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 18000, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      false
    );
    middleDrift.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 22000, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 22000, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      false
    );

    return () => {
      cancelAnimation(northDrift);
      cancelAnimation(middleDrift);
    };
  }, [isReducedMotion, middleDrift, northDrift]);

  const northFieldStyle = useAnimatedStyle(() => ({
    opacity: 0.88 - northDrift.value * 0.08,
    transform: [
      { translateX: -14 + northDrift.value * 26 },
      { translateY: -64 + northDrift.value * 18 },
      { scale: globalScale.value * (1.02 + northDrift.value * 0.04) },
    ],
  }));

  const middleFieldStyle = useAnimatedStyle(() => ({
    opacity: 0.52 - middleDrift.value * 0.06,
    transform: [
      { translateX: 10 - middleDrift.value * 20 },
      { translateY: -48 + middleDrift.value * 20 },
      { scale: globalScale.value * (1 + middleDrift.value * 0.04) },
    ],
  }));

  return (
    <View pointerEvents="none" style={styles.container}>
      <View style={styles.paperWash} />
      <LinearGradient
        colors={[
          withAlpha(COLORS.paperBurn, 0.96),
          withAlpha(COLORS.canvas, 0.9),
          withAlpha(COLORS.ritualPause, 0.82),
        ]}
        locations={[0, 0.46, 1]}
        start={{ x: 0.08, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={styles.atmosphereVeil}
      />
      <LinearGradient
        colors={[
          withAlpha(COLORS.ink, 0.08),
          withAlpha(COLORS.ash, 0.03),
          'transparent',
        ]}
        locations={[0, 0.38, 1]}
        start={{ x: 0.12, y: 0 }}
        end={{ x: 0.88, y: 0.72 }}
        style={styles.structureVeil}
      />
      <View style={styles.focusBand}>
        <Animated.View style={[styles.field, styles.northField, northFieldStyle]}>
          <LinearGradient
            colors={[
              withAlpha(COLORS.emberSoft, 0.28),
              withAlpha(COLORS.ember, 0.14),
              withAlpha(COLORS.paperBurn, 0),
            ]}
            locations={[0, 0.56, 1]}
            start={{ x: 0.08, y: 0.14 }}
            end={{ x: 0.92, y: 0.86 }}
            style={styles.fieldFill}
          />
        </Animated.View>

        <Animated.View style={[styles.field, styles.middleField, middleFieldStyle]}>
          <LinearGradient
            colors={[
              withAlpha(COLORS.paperSinged, 0.28),
              withAlpha(COLORS.ashCool, 0.12),
              withAlpha(COLORS.paperBurn, 0),
            ]}
            locations={[0.04, 0.54, 1]}
            start={{ x: 0.18, y: 0.1 }}
            end={{ x: 0.84, y: 0.92 }}
            style={styles.fieldFill}
          />
        </Animated.View>
      </View>
      <LinearGradient
        colors={[
          'transparent',
          withAlpha(COLORS.canvas, 0.58),
          withAlpha(COLORS.canvas, 0.9),
          COLORS.canvas,
        ]}
        locations={[0.24, 0.5, 0.68, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.falloffVeil}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
  },
  paperWash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: withAlpha(COLORS.ash, 0.035),
  },
  atmosphereVeil: {
    ...StyleSheet.absoluteFillObject,
  },
  structureVeil: {
    ...StyleSheet.absoluteFillObject,
  },
  focusBand: {
    position: 'absolute',
    top: '-4%',
    left: 0,
    right: 0,
    height: '42%',
    overflow: 'hidden',
  },
  falloffVeil: {
    ...StyleSheet.absoluteFillObject,
  },
  field: {
    position: 'absolute',
    overflow: 'hidden',
  },
  fieldFill: {
    ...StyleSheet.absoluteFillObject,
  },
  northField: {
    top: '-30%',
    left: '-20%',
    width: '126%',
    height: '44%',
    borderRadius: 999,
  },
  middleField: {
    top: '-2%',
    right: '-12%',
    width: '96%',
    height: '26%',
    borderRadius: 999,
  },
});
