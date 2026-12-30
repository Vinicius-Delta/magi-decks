import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { easeEntrance, mix, span } from '../../theme/motion';
import { COLORS } from '../../theme/tokens';

/*
 * The approved Review entrance, 750 ms: the flagged pile spreads out and the card in front comes
 * to the center, turning from gray to the deck color as it comes into focus.
 */

/* Offsets from the middle of the resting card, taken from the approved frames (390 wide). */
type Pose = { x: number; y: number; width: number; height: number; rotate: number };

const PILE: { from: Pose; to: Pose; blur: number; fade: [number, number] }[] = [
  {
    from: { x: -91, y: 146, width: 190, height: 190, rotate: 7 },
    to: { x: 0, y: -4, width: 300, height: 420, rotate: 0 },
    blur: 6,
    fade: [125, 275],
  },
  {
    from: { x: -119, y: -74, width: 180, height: 180, rotate: -9 },
    to: { x: -277, y: 0, width: 236, height: 340, rotate: -3 },
    blur: 4,
    fade: [500, 750],
  },
  {
    from: { x: 89, y: 166, width: 190, height: 190, rotate: -7 },
    to: { x: 0, y: 16, width: 200, height: 300, rotate: 0 },
    blur: 8,
    fade: [0, 450],
  },
];

function GrayLines() {
  return (
    <>
      <View style={styles.line} />
      <View style={[styles.line, styles.lineShort]} />
      <View style={[styles.line, styles.lineShorter]} />
    </>
  );
}

function PileCard({ clock, pose }: { clock: SharedValue<number>; pose: (typeof PILE)[number] }) {
  const style = useAnimatedStyle(() => {
    const k = easeEntrance(span(clock.value, 0, 650));
    const width = mix(pose.from.width, pose.to.width, k);
    const height = mix(pose.from.height, pose.to.height, k);
    return {
      width,
      height,
      marginLeft: mix(pose.from.x, pose.to.x, k) - width / 2,
      marginTop: mix(pose.from.y, pose.to.y, k) - height / 2,
      opacity: 1 - span(clock.value, pose.fade[0], pose.fade[1]),
      transform: [{ rotate: `${mix(pose.from.rotate, pose.to.rotate, k)}deg` }],
    };
  });

  return (
    <Animated.View style={[styles.pileCard, { filter: [{ blur: pose.blur }] }, style]}>
      <GrayLines />
    </Animated.View>
  );
}

/** The cards left of the pile, behind the carousel. Gone when the entrance ends. */
export function ReviewEntrancePile({ clock }: { clock: SharedValue<number> }) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
    >
      {PILE.map((pose, index) => (
        <PileCard key={index} clock={clock} pose={pose} />
      ))}
    </View>
  );
}

/**
 * The card in front. `renderCard` draws it once sharp; `renderCopy` draws the same card for the
 * out of focus layers, which give way to the sharp one.
 */
export function ReviewFrontEntrance({
  clock,
  cardWidth,
  cardHeight,
  isSettled,
  renderCard,
  renderCopy,
}: {
  clock: SharedValue<number>;
  cardWidth: number;
  cardHeight: number;
  /** After the entrance the out of focus layers are taken away. */
  isSettled: boolean;
  renderCard: React.ReactNode;
  renderCopy: React.ReactNode;
}) {
  const move = useAnimatedStyle(() => {
    const k = easeEntrance(span(clock.value, 0, 650));
    return {
      transform: [
        { translateX: -83 * (1 - k) },
        { translateY: 16 * (1 - k) },
        { rotate: `${-9 * (1 - k)}deg` },
        { scale: mix(0.6, 1, k) },
      ],
    };
  });
  const sharp = useAnimatedStyle(() => ({
    opacity: span(easeEntrance(span(clock.value, 100, 625)), 0.4, 1),
  }));
  const softLayer = useAnimatedStyle(() => ({ opacity: clock.value >= 625 ? 0 : 1 }));
  const softestLayer = useAnimatedStyle(() => ({
    opacity: clock.value >= 625 ? 0 : 1 - span(easeEntrance(span(clock.value, 100, 625)), 0.2, 0.7),
  }));
  const gray = useAnimatedStyle(() => {
    const left = 1 - span(clock.value, 75, 262.5);
    return { opacity: left * left * left };
  });

  return (
    <Animated.View style={move}>
      {isSettled ? null : (
        <>
          <Animated.View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, styles.blur4, softLayer]}
          >
            {renderCopy}
          </Animated.View>
          <Animated.View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, styles.blur9, softestLayer]}
          >
            {renderCopy}
          </Animated.View>
        </>
      )}
      <Animated.View style={sharp}>{renderCard}</Animated.View>
      {isSettled ? null : (
        <Animated.View
          pointerEvents="none"
          style={[styles.gray, { width: cardWidth, height: cardHeight }, styles.blur4, gray]}
        >
          <GrayLines />
        </Animated.View>
      )}
    </Animated.View>
  );
}

/** The next card, coming out of the pile to its place at the side. */
export function ReviewSideEntrance({
  clock,
  children,
}: {
  clock: SharedValue<number>;
  children: React.ReactNode;
}) {
  const style = useAnimatedStyle(() => {
    const k = easeEntrance(span(clock.value, 0, 650));
    return {
      transform: [
        { translateX: -170 * (1 - k) },
        { translateY: -24 * (1 - k) },
        { rotate: `${5 * (1 - k)}deg` },
        { scale: mix(0.8, 1, k) },
      ],
    };
  });

  return <Animated.View style={style}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  pileCard: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    borderRadius: 16,
    borderWidth: 3,
    borderColor: COLORS.paperCardShade,
    backgroundColor: COLORS.neutralFill,
    paddingTop: 28,
    paddingHorizontal: 20,
    gap: 11,
  },
  gray: {
    position: 'absolute',
    left: 0,
    top: 0,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: COLORS.paperCardShade,
    backgroundColor: COLORS.neutralFill,
    paddingTop: 32,
    paddingHorizontal: 22,
    gap: 16,
  },
  line: {
    height: 9,
    width: '100%',
    borderRadius: 4,
    backgroundColor: COLORS.neutralLine,
    opacity: 0.6,
  },
  lineShort: {
    width: '84%',
  },
  lineShorter: {
    width: '68%',
  },
  blur4: {
    filter: [{ blur: 4 }],
  },
  blur9: {
    filter: [{ blur: 9 }],
  },
});
