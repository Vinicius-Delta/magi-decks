import React from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedProps, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { COLORS } from '../../theme/tokens';

/*
 * The approved lens drawn live, so it can travel and open: the rim and handle keep their
 * thickness while the glass grows. Same shapes as the exported lens picture.
 */

export type LensGeometry = {
  /** Center and glass radius, in the parent's coordinates. */
  cx: number;
  cy: number;
  r: number;
  /** Size of one mockup unit: 1 when the card is drawn at its full width. */
  unit: number;
  /** Rim and handle opacity. */
  ring: number;
  /** Light on the glass. */
  shine: number;
};

const RIM_SHADE = '#CFC0A0';
const RIM_LIGHT = '#FFFDF8';
const GRIP = '#3A332A';
const GRIP_LIGHT = '#8F8168';
const HANDLE_BOX = 260;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);

function arcPath(cx: number, cy: number, r: number, from: number, to: number): string {
  'worklet';
  const x0 = cx + r * Math.cos((from * Math.PI) / 180);
  const y0 = cy + r * Math.sin((from * Math.PI) / 180);
  const x1 = cx + r * Math.cos((to * Math.PI) / 180);
  const y1 = cy + r * Math.sin((to * Math.PI) / 180);
  const large = to - from > 180 ? 1 : 0;
  return `M${x0} ${y0} A${r} ${r} 0 ${large} 1 ${x1} ${y1}`;
}

/** Clips its content to the glass. The content keeps the parent's coordinates. */
export function LensClip({
  geometry,
  inset,
  width,
  height,
  opacity,
  children,
}: {
  geometry: SharedValue<LensGeometry>;
  /** Share of the glass radius that is shown. */
  inset?: SharedValue<number>;
  width: number;
  height: number;
  opacity?: SharedValue<number>;
  children: React.ReactNode;
}) {
  const clipStyle = useAnimatedStyle(() => {
    const { cx, cy, r } = geometry.value;
    const radius = r * (inset ? inset.value : 1);
    return {
      left: cx - radius,
      top: cy - radius,
      width: radius * 2,
      height: radius * 2,
      borderRadius: radius,
      opacity: opacity ? opacity.value : 1,
    };
  });
  const contentStyle = useAnimatedStyle(() => {
    const { cx, cy, r } = geometry.value;
    const radius = r * (inset ? inset.value : 1);
    return { left: radius - cx, top: radius - cy };
  });

  return (
    <Animated.View pointerEvents="none" style={[styles.clip, clipStyle]}>
      <Animated.View style={[styles.content, { width, height }, contentStyle]}>{children}</Animated.View>
    </Animated.View>
  );
}

/** The shadow and the thickness of the piece. Sits below the glass content. */
export function LensBase({
  geometry,
  width,
  height,
}: {
  geometry: SharedValue<LensGeometry>;
  width: number;
  height: number;
}) {
  const shadowProps = useAnimatedProps(() => {
    const { cx, cy, r, unit, ring } = geometry.value;
    return {
      cx: cx + 9 * unit,
      cy: cy + 14 * unit,
      r: r + 9 * unit,
      strokeWidth: 26 * unit,
      opacity: ring >= 0.999 ? 0.22 : 0,
    };
  });
  const baseProps = useAnimatedProps(() => {
    const { cx, cy, r, unit, ring } = geometry.value;
    return {
      cx,
      cy: cy + 6 * unit,
      r: r + 9 * unit,
      strokeWidth: 26 * unit,
      opacity: ring >= 0.999 ? 1 : 0,
    };
  });
  return (
    <Svg pointerEvents="none" width={width} height={height} style={styles.layer}>
      <AnimatedCircle animatedProps={shadowProps} fill="none" stroke={COLORS.ink} />
      <AnimatedCircle animatedProps={baseProps} fill="none" stroke={COLORS.ink} />
    </Svg>
  );
}

/** Rim, light and handle. Sits above the glass content. */
export function LensRim({
  geometry,
  width,
  height,
}: {
  geometry: SharedValue<LensGeometry>;
  width: number;
  height: number;
}) {
  const outlineProps = useAnimatedProps(() => {
    const { cx, cy, r, unit, ring } = geometry.value;
    return { cx, cy, r: r + 9 * unit, strokeWidth: 26 * unit, opacity: ring };
  });
  const faceProps = useAnimatedProps(() => {
    const { cx, cy, r, unit, ring } = geometry.value;
    return { cx, cy, r: r + 9 * unit, strokeWidth: 18 * unit, opacity: ring };
  });
  const shadeProps = useAnimatedProps(() => {
    const { cx, cy, r, unit, ring } = geometry.value;
    return { d: arcPath(cx, cy, r + 9 * unit, -12, 128), strokeWidth: 18 * unit, opacity: ring };
  });
  const lightProps = useAnimatedProps(() => {
    const { cx, cy, r, unit, ring } = geometry.value;
    return { d: arcPath(cx, cy, r + 13 * unit, 196, 262), strokeWidth: 4 * unit, opacity: ring };
  });
  const sheenProps = useAnimatedProps(() => {
    const { cx, cy, r, unit, shine } = geometry.value;
    return { d: arcPath(cx, cy, r - 11 * unit, 196, 262), strokeWidth: 6 * unit, opacity: 0.7 * shine * shine };
  });
  const bounceProps = useAnimatedProps(() => {
    const { cx, cy, r, unit, shine } = geometry.value;
    return { d: arcPath(cx, cy, r - 10 * unit, 18, 68), strokeWidth: 4 * unit, opacity: 0.45 * shine };
  });
  const domeProps = useAnimatedProps(() => {
    const { cx, cy, r, shine } = geometry.value;
    return { cx, cy, r, opacity: shine };
  });
  const glintProps = useAnimatedProps(() => {
    const { cx, cy, r, unit, shine } = geometry.value;
    return { cx: cx + r * 0.02, cy: cy - r * 0.66, r: 3.5 * unit, opacity: shine >= 0.999 ? 1 : 0 };
  });

  return (
    <>
      <Svg pointerEvents="none" width={width} height={height} style={styles.layer}>
        <Defs>
          <RadialGradient id="lens-dome" cx="0.37" cy="0.35" r="0.72">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.2" />
            <Stop offset="0.55" stopColor="#FFFFFF" stopOpacity="0.02" />
            <Stop offset="0.8" stopColor={COLORS.ink} stopOpacity="0.06" />
            <Stop offset="1" stopColor={COLORS.ink} stopOpacity="0.34" />
          </RadialGradient>
        </Defs>
        <AnimatedCircle animatedProps={domeProps} fill="url(#lens-dome)" />
        <AnimatedPath animatedProps={sheenProps} fill="none" stroke="#FFFFFF" strokeLinecap="round" />
        <AnimatedPath animatedProps={bounceProps} fill="none" stroke="#FFFFFF" strokeLinecap="round" />
        <AnimatedCircle animatedProps={glintProps} fill="#FFFFFF" />
        <AnimatedCircle animatedProps={outlineProps} fill="none" stroke={COLORS.ink} />
        <AnimatedCircle animatedProps={faceProps} fill="none" stroke={COLORS.paperCard} />
        <AnimatedPath animatedProps={shadeProps} fill="none" stroke={RIM_SHADE} />
        <AnimatedPath animatedProps={lightProps} fill="none" stroke={RIM_LIGHT} strokeLinecap="round" />
      </Svg>
      <LensHandle geometry={geometry} />
    </>
  );
}

/** The handle, drawn lying to the right of the glass and turned 45 degrees about its center. */
function LensHandle({ geometry }: { geometry: SharedValue<LensGeometry> }) {
  const style = useAnimatedStyle(() => {
    const { cx, cy, r, unit, ring } = geometry.value;
    const reach = (r + 18 * unit) * Math.SQRT1_2;
    return {
      opacity: ring,
      transform: [
        { translateX: cx + reach - HANDLE_BOX / 2 },
        { translateY: cy + reach - HANDLE_BOX / 2 },
        { rotate: '45deg' },
        { scale: unit },
      ],
    };
  });
  const middle = HANDLE_BOX / 2;

  return (
    <Animated.View pointerEvents="none" style={[styles.handle, style]}>
      <Svg width={HANDLE_BOX} height={HANDLE_BOX}>
        {/* Shadow and thickness: offsets of (9, 14) and (0, 6) on screen, in the handle's turned axes. */}
        {[{ dx: 16.3, dy: 3.5, opacity: 0.22 }, { dx: 4.2, dy: 4.2, opacity: 1 }].map(({ dx, dy, opacity }) => (
          <React.Fragment key={dx}>
            <Rect x={middle - 4 + dx} y={middle - 16 + dy} width={26} height={32} rx={6} fill={COLORS.ink} opacity={opacity} />
            <Rect x={middle + 16 + dx} y={middle - 19 + dy} width={66} height={38} rx={17} fill={COLORS.ink} opacity={opacity} />
          </React.Fragment>
        ))}
        <Rect x={middle - 4} y={middle - 16} width={26} height={32} rx={6} fill={COLORS.ink} />
        <Rect x={middle} y={middle - 12} width={18} height={24} rx={3} fill={COLORS.paperCard} />
        <Rect x={middle} y={middle + 1} width={18} height={11} fill={RIM_SHADE} />
        <Rect x={middle + 16} y={middle - 19} width={66} height={38} rx={17} fill={COLORS.ink} />
        <Rect x={middle + 21} y={middle - 14} width={56} height={28} rx={13} fill={GRIP} />
        <Rect x={middle + 27} y={middle - 10} width={42} height={7} rx={3.5} fill={GRIP_LIGHT} />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  clip: {
    position: 'absolute',
    overflow: 'hidden',
  },
  content: {
    position: 'absolute',
  },
  layer: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  handle: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: HANDLE_BOX,
    height: HANDLE_BOX,
  },
});
