import React, { useEffect, useRef } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { REDUCED_REVEAL_MS, easeOpen, easeTravel, mix, smooth, span } from '../../theme/motion';
import { RELIEF, RELIEF_STYLE } from '../../theme/relief';
import { ReliefTone } from '../ui';
import { FOCUS_CARD_BACK, FOCUS_CARD_HEIGHT, FOCUS_CARD_WIDTH } from './FocusLensArt';
import { LensBase, LensClip, LensRim, type LensGeometry } from './LensPiece';

export type Rect = { x: number; y: number; width: number; height: number };

const CARD_RADIUS = 16;
const LENS_RADIUS = 84;
/** Glass radius and place while it reads the title, in the units of the 318 x 484 card. */
const TITLE_RADIUS = 142;
const TITLE_SPOT = { x: 136, y: 118 } as const;
const OPEN_RADIUS = 300;
const ZOOM = 1.2;
/** Share of the glass that reads sharp; the words near the rim are still coming into focus. */
const SHARP_SHARE = 0.78;

function lerpRect(from: Rect, to: Rect, k: number): Rect {
  'worklet';
  return {
    x: mix(from.x, to.x, k),
    y: mix(from.y, to.y, k),
    width: mix(from.width, to.width, k),
    height: mix(from.height, to.height, k),
  };
}

type RevealOverlayProps = {
  /** Milliseconds into the reveal. */
  clock: SharedValue<number>;
  isReducedMotion: boolean;
  /** The facedown card, where it was tapped. */
  from: Rect;
  /** Where the open card sits on the screen that follows. */
  to: SharedValue<Rect>;
  width: number;
  height: number;
  /** The open card, drawn at the width it has on the next screen. */
  face: React.ReactNode;
  faceWidth: number;
  /** The screen that follows, without its card. */
  children: React.ReactNode;
  /** Called once the layers are on screen, so the clock does not run ahead of them. */
  onReady: () => void;
};

/**
 * The approved reveal, 950 ms: the lens travels to the title, reads it, opens over the whole card
 * and fades away, leaving the open card. With reduced motion it is a 200 ms crossfade.
 */
export function RevealOverlay({
  clock,
  isReducedMotion,
  from,
  to,
  width,
  height,
  face,
  faceWidth,
  children,
  onReady,
}: RevealOverlayProps) {
  const onReadyRef = useRef(onReady);

  useEffect(() => {
    const frameId = requestAnimationFrame(() => onReadyRef.current());
    return () => cancelAnimationFrame(frameId);
  }, []);

  const frame = useDerivedValue(() =>
    lerpRect(from, to.value, isReducedMotion ? 0 : easeTravel(span(clock.value, 60, 500))),
  );
  const fade = useDerivedValue(() => smooth(span(clock.value, 0, REDUCED_REVEAL_MS)));

  const lens = useDerivedValue<LensGeometry>(() => {
    const card = frame.value;
    const unit = from.width / FOCUS_CARD_WIDTH;
    const middleX = card.x + card.width / 2;
    const middleY = card.y + card.height / 2;

    if (isReducedMotion) {
      return { cx: middleX, cy: middleY, r: LENS_RADIUS * unit, unit, ring: 1 - fade.value, shine: 1 - fade.value };
    }

    const travel = easeTravel(span(clock.value, 60, 500));
    const open = easeOpen(span(clock.value, 560, 950));
    // Opens far enough to uncover the corners of the card, whatever its height.
    const fullRadius = Math.max(
      OPEN_RADIUS * unit,
      Math.sqrt(to.value.width * to.value.width + to.value.height * to.value.height) / 2 + 16,
    );
    const readX = mix(middleX, card.x + TITLE_SPOT.x * unit, travel);
    const readY = mix(middleY, card.y + TITLE_SPOT.y * unit, travel);
    const readRadius = mix(LENS_RADIUS, TITLE_RADIUS, travel) * unit;

    return {
      cx: mix(readX, middleX, open),
      cy: mix(readY, middleY, open),
      r: mix(readRadius, fullRadius, open),
      unit,
      ring: 1 - smooth(span(clock.value, 620, 900)),
      shine: mix(1, 0.4, travel) * (1 - open),
    };
  });

  const decodedOpacity = useDerivedValue(() => span(clock.value, 60, 260));
  // The pattern under the glass goes once the words have replaced it; left on, the
  // opened lens would show it around the card.
  const patternOpacity = useDerivedValue<number>(() => (clock.value < 260 ? 1 : 0));
  const sharpInset = useDerivedValue(() => mix(SHARP_SHARE, 1, easeOpen(span(clock.value, 560, 950))));

  const nextScreenStyle = useAnimatedStyle(() => ({
    opacity: isReducedMotion
      ? span(clock.value, 90, REDUCED_REVEAL_MS)
      : smooth(span(clock.value, 700, 950)),
  }));
  const backStyle = useAnimatedStyle(() => ({
    left: frame.value.x,
    top: frame.value.y,
    width: frame.value.width,
    height: frame.value.height,
    opacity: isReducedMotion ? 1 - fade.value : 1,
  }));
  const magnifiedStyle = useAnimatedStyle(() => {
    const card = frame.value;
    const { cx, cy } = lens.value;
    return {
      left: cx - (cx - card.x) * ZOOM,
      top: cy - (cy - card.y) * ZOOM,
      width: card.width * ZOOM,
      height: card.height * ZOOM,
    };
  });
  const faceStyle = useAnimatedStyle(() => ({
    left: frame.value.x + (frame.value.width - faceWidth) / 2,
    top: frame.value.y,
    opacity: isReducedMotion ? fade.value : 1,
  }));

  const openFace = (
    <Animated.View style={[styles.face, { width: faceWidth }, faceStyle]}>{face}</Animated.View>
  );

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={styles.root}
      testID="focus-lens-reveal"
    >
      <Animated.View style={[styles.root, nextScreenStyle]}>{children}</Animated.View>
      <Animated.View style={[styles.back, backStyle]}>
        <View style={styles.backFace}>
          <Image resizeMode="cover" source={FOCUS_CARD_BACK} style={styles.fill} />
        </View>
        <ReliefTone color="transparent" radius={CARD_RADIUS} />
      </Animated.View>
      {isReducedMotion ? (
        openFace
      ) : (
        <>
          <LensBase geometry={lens} width={width} height={height} />
          <LensClip geometry={lens} width={width} height={height} opacity={patternOpacity}>
            <Animated.View style={[styles.face, magnifiedStyle]}>
              <Image resizeMode="stretch" source={FOCUS_CARD_BACK} style={styles.fill} />
            </Animated.View>
          </LensClip>
          <LensClip geometry={lens} width={width} height={height} opacity={decodedOpacity}>
            <View style={styles.blurred}>{openFace}</View>
          </LensClip>
          <LensClip geometry={lens} inset={sharpInset} width={width} height={height} opacity={decodedOpacity}>
            {openFace}
          </LensClip>
        </>
      )}
      <LensRim geometry={lens} width={width} height={height} />
    </View>
  );
}

/** Where the facedown card is expected before it has been measured. */
export function estimateCardRect(screenWidth: number, cardWidth: number): Rect {
  return {
    x: (screenWidth - cardWidth) / 2,
    y: 180,
    width: cardWidth,
    height: (cardWidth * FOCUS_CARD_HEIGHT) / FOCUS_CARD_WIDTH,
  };
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
  },
  back: {
    position: 'absolute',
    ...RELIEF_STYLE,
    borderRadius: CARD_RADIUS,
  },
  backFace: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: CARD_RADIUS - RELIEF.outline,
    overflow: 'hidden',
  },
  fill: {
    width: '100%',
    height: '100%',
  },
  face: {
    position: 'absolute',
  },
  blurred: {
    ...StyleSheet.absoluteFillObject,
    filter: [{ blur: 3 }],
  },
});
