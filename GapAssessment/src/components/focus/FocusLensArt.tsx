import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { RELIEF, RELIEF_STYLE } from '../../theme/relief';
import { COLORS } from '../../theme/tokens';
import { ReliefTone } from '../ui';

/*
 * Pictures of the approved Focus Lens screens, exported from the mockup drawing code
 * (card back with the cipher pattern, the lens and the locked-state piece).
 */
const CARD_BACK = require('../../../assets/focus-lens/focus-card-back.png');
const LENS = require('../../../assets/focus-lens/focus-lens.png');
const LOCKED = require('../../../assets/focus-lens/focus-locked.png');

export const FOCUS_CARD_BACK = CARD_BACK;

/** Card and lens sizes as drawn on a 390 wide screen. */
export const FOCUS_CARD_WIDTH = 318;
export const FOCUS_CARD_HEIGHT = 484;
const LENS_BOX = 280;
/** Where the middle of the glass sits inside the lens picture. */
const LENS_CENTER = 120;
const CARD_RADIUS = 16;
const LOCKED_SIZE = 216;

/** The facedown card: three deck colors under a cipher pattern, with the lens resting on it. */
export function FocusLensCardBack({ width }: { width: number }) {
  const scale = width / FOCUS_CARD_WIDTH;
  const height = FOCUS_CARD_HEIGHT * scale;
  const inner = CARD_RADIUS - RELIEF.outline;

  return (
    <View style={[styles.card, { width, height }]}>
      <View style={[styles.face, { borderRadius: inner }]}>
        <Image resizeMode="cover" source={CARD_BACK} style={styles.fill} />
      </View>
      <ReliefTone color="transparent" radius={CARD_RADIUS} />
      <Image
        resizeMode="contain"
        source={LENS}
        style={{
          position: 'absolute',
          width: LENS_BOX * scale,
          height: LENS_BOX * scale,
          // Offsets count from inside the outline.
          left: width / 2 - RELIEF.outline - LENS_CENTER * scale,
          top: height / 2 - RELIEF.outline - LENS_CENTER * scale,
        }}
      />
    </View>
  );
}

export function FocusLensLockedArt() {
  return (
    <Image
      accessibilityElementsHidden
      importantForAccessibility="no"
      resizeMode="contain"
      source={LOCKED}
      style={styles.locked}
    />
  );
}

/** Cards out of focus behind the open one: what is left for another day. */
export function FocusLensGhostCards() {
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none" style={StyleSheet.absoluteFill}>
      {([styles.ghostTop, styles.ghostLeft, styles.ghostRight] as const).map((position, index) => (
        <View key={index} style={[styles.ghost, position]}>
          <View style={styles.ghostLine} />
          <View style={[styles.ghostLine, styles.ghostLineShort]} />
          <View style={[styles.ghostLine, styles.ghostLineShorter]} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    ...RELIEF_STYLE,
    borderRadius: CARD_RADIUS,
  },
  face: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  fill: {
    width: '100%',
    height: '100%',
  },
  locked: {
    width: LOCKED_SIZE,
    height: LOCKED_SIZE,
    alignSelf: 'center',
  },
  ghost: {
    position: 'absolute',
    borderRadius: 16,
    borderWidth: 3,
    borderColor: COLORS.paperCardShade,
    backgroundColor: COLORS.paperCard,
    paddingTop: 28,
    paddingHorizontal: 20,
    gap: 10,
    opacity: 0.8,
    filter: [{ blur: 6 }],
  },
  ghostTop: {
    top: -18,
    left: 30,
    width: 258,
    height: 130,
    transform: [{ rotate: '3deg' }],
  },
  ghostLeft: {
    top: 92,
    left: -128,
    width: 190,
    height: 200,
    transform: [{ rotate: '-9deg' }],
  },
  ghostRight: {
    top: 232,
    right: -128,
    width: 190,
    height: 200,
    alignItems: 'flex-end',
    transform: [{ rotate: '9deg' }],
  },
  ghostLine: {
    width: '100%',
    height: 8,
    borderRadius: 3,
    backgroundColor: COLORS.buttonFillShade,
    opacity: 0.6,
  },
  ghostLineShort: {
    width: '80%',
  },
  ghostLineShorter: {
    width: '60%',
  },
});
