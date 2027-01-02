import React, { useEffect } from 'react';
import { Image, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { COMPLETION_CONTACT_MS, COMPLETION_MS, outQuint, span } from '../../theme/motion';
import { getDeckTheme } from '../../theme/deckThemes';
import { RELIEF_STYLE } from '../../theme/relief';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE } from '../../theme/tokens';
import { triggerDiagnosticHaptic } from '../../utils/diagnosticHaptics';
import { AppButton, ReliefTone } from '../ui';

/*
 * "Foco concluído": the magnifier lands on the card as a stamp, the screen then waits for the
 * button. Sizes come from the approved mockup, drawn on a 390 wide screen.
 */

/** The lens and its check, centred on the glass (exported from the mockup drawing code). */
const STAMP = require('../../../assets/focus-lens/focus-done.png');
const STAMP_SIZE = 190.8;
/** The middle of the glass sits this far below the top edge of the card. */
const STAMP_DROP = 12;
/** Room above the card for the top half of the stamp and its rays. */
const TOP_ROOM = 72;
/** Half the side of the square that holds the stamp effects. */
const FIELD = 110;
const RING_RADIUS = 62;
const RAY_WIDTH = 4.5;
/** Angle (degrees, 0 points right) and length of each ray. */
const RAYS: ReadonlyArray<readonly [number, number]> = [
  [-147, 18],
  [-118, 11],
  [-90, 20],
  [-62, 11],
  [-33, 18],
];
const SHORT_SCREEN_HEIGHT = 740;

function Ray({ clock, angle, length, color }: { clock: SharedValue<number>; angle: number; length: number; color: string }) {
  const height = length + RAY_WIDTH;
  const radians = (angle * Math.PI) / 180;
  const directionX = Math.cos(radians);
  const directionY = Math.sin(radians);

  const style = useAnimatedStyle(() => {
    const progress = span(clock.value, COMPLETION_CONTACT_MS, COMPLETION_CONTACT_MS + 240);
    const eased = outQuint(progress);
    const inner = 62 + 12 * eased;
    const outer = 66 + (74 + length - 66) * eased;
    const middle = (inner + outer) / 2;
    const width = 6.5 - 2 * eased;

    return {
      opacity: progress > 0 ? 1 : 0,
      transform: [
        { translateX: directionX * middle },
        { translateY: directionY * middle },
        { rotate: `${angle + 90}deg` },
        { scaleX: width / RAY_WIDTH },
        { scaleY: (outer - inner + RAY_WIDTH) / height },
      ],
    };
  });

  return (
    <Animated.View
      style={[styles.ray, { height, left: FIELD - RAY_WIDTH / 2, top: FIELD - height / 2, backgroundColor: color }, style]}
    />
  );
}

export function FocusCompletion({
  title,
  deckId,
  fixTitle,
  phrase,
  actionLabel,
  isLastFocus,
  onAction,
  isReducedMotion,
  silent = false,
}: {
  title: string;
  deckId: string;
  fixTitle: string;
  phrase: string;
  actionLabel: string;
  isLastFocus: boolean;
  onAction: () => void;
  isReducedMotion: boolean;
  /** Preview routes draw the screen without vibrating. */
  silent?: boolean;
}) {
  const { height: windowHeight } = useWindowDimensions();
  const deckTheme = getDeckTheme(deckId);
  /** Milliseconds since the screen appeared. */
  const clock = useSharedValue(isReducedMotion ? COMPLETION_MS : 0);

  useEffect(() => {
    clock.value = isReducedMotion
      ? COMPLETION_MS
      : withTiming(COMPLETION_MS, { duration: COMPLETION_MS, easing: Easing.linear });
  }, [clock, isReducedMotion]);

  useEffect(() => {
    if (silent) {
      return undefined;
    }

    // A light tap when the lens touches the card.
    const timer = setTimeout(() => {
      void triggerDiagnosticHaptic('completion-stamp');
    }, isReducedMotion ? 0 : COMPLETION_CONTACT_MS);

    return () => clearTimeout(timer);
    // Once per appearance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** The card sinks under the stamp and comes back. */
  const dipStyle = useAnimatedStyle(() => {
    const down = span(clock.value, COMPLETION_CONTACT_MS, COMPLETION_CONTACT_MS + 60);
    const back = outQuint(span(clock.value, COMPLETION_CONTACT_MS + 60, COMPLETION_CONTACT_MS + 260));
    return { transform: [{ translateY: 3 * (down - back) }] };
  });
  const titleStyle = useAnimatedStyle(() => {
    const eased = outQuint(span(clock.value, 120, 400));
    return { opacity: eased, transform: [{ translateY: 10 * (1 - eased) }] };
  });
  const stampStyle = useAnimatedStyle(() => {
    const progress = span(clock.value, COMPLETION_CONTACT_MS - 220, COMPLETION_CONTACT_MS);
    // 1 while the stamp is in the air, 0 when it touches the card.
    const lift = 1 - progress * progress * progress;
    return {
      opacity: Math.min(1, progress * 3),
      transform: [{ translateY: -10 * lift }, { scale: 1 + 0.65 * lift }, { rotate: `${-16 * lift}deg` }],
    };
  });
  const ringStyle = useAnimatedStyle(() => {
    const progress = span(clock.value, COMPLETION_CONTACT_MS, COMPLETION_CONTACT_MS + 400);
    return {
      opacity: progress > 0 ? 1 - progress : 0,
      transform: [{ scale: 1 + (40 / RING_RADIUS) * outQuint(progress) }],
    };
  });
  const phraseStyle = useAnimatedStyle(() => {
    const eased = outQuint(span(clock.value, 950, 1230));
    return { opacity: eased, transform: [{ translateY: 8 * (1 - eased) }] };
  });
  const actionStyle = useAnimatedStyle(() => {
    const eased = outQuint(span(clock.value, 1100, COMPLETION_MS));
    return { opacity: eased, transform: [{ translateY: 12 * (1 - eased) }] };
  });

  return (
    <View style={styles.root}>
      <Animated.View style={[styles.cardSlot, dipStyle]}>
        <View style={[styles.card, { backgroundColor: deckTheme.surface }]}>
          <ReliefTone
            color={deckTheme.surfaceMuted}
            highlightColor={deckId === 'linkedin' ? COLORS.highlightOnBlue : undefined}
            radius={RADII.prompt}
          />
          <Animated.View style={[styles.block, titleStyle]}>
            <Text style={[styles.title, { color: deckTheme.title }]}>{title}</Text>
            <View testID="focus-lens-completion-archived-card">
              <Text numberOfLines={3} style={[styles.fixTitle, { color: deckTheme.title }]}>{fixTitle}</Text>
            </View>
          </Animated.View>
          <Animated.View style={[styles.block, phraseStyle]}>
            <View style={[styles.divider, { backgroundColor: deckTheme.border }]} />
            <Text style={[styles.phrase, { color: deckTheme.title }]} testID="focus-lens-completion-phrase">
              {phrase}
            </Text>
          </Animated.View>
        </View>
      </Animated.View>

      <Animated.View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        style={[styles.field, dipStyle]}
      >
        <Animated.View style={[styles.ring, ringStyle]} />
        {RAYS.map(([angle, length]) => (
          <Ray key={angle} angle={angle} clock={clock} color={deckTheme.surfaceMuted} length={length} />
        ))}
        <Animated.View style={[styles.stamp, stampStyle]}>
          <Image fadeDuration={0} resizeMode="contain" source={STAMP} style={styles.fill} />
        </Animated.View>
      </Animated.View>

      <Animated.View style={[{ marginTop: windowHeight < SHORT_SCREEN_HEIGHT ? SPACING.xxxl : 64 }, actionStyle]}>
        <AppButton
          accessibilityLabel={actionLabel}
          label={actionLabel}
          onPress={onAction}
          style={styles.action}
          testID="focus-lens-completion-action"
          variant={isLastFocus ? 'secondary' : 'primary'}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    paddingTop: TOP_ROOM,
  },
  cardSlot: {
    paddingHorizontal: SPACING.md,
  },
  card: {
    ...RELIEF_STYLE,
    borderRadius: RADII.prompt,
    minHeight: 300,
    paddingTop: 121,
    paddingBottom: 18,
    paddingHorizontal: SPACING.xl,
  },
  block: {
    alignSelf: 'stretch',
  },
  title: {
    fontFamily: FONT_FAMILIES.semibold,
    fontSize: TYPE_SCALE.heroTitle,
    fontWeight: FONT_WEIGHT.semibold,
    letterSpacing: -0.6,
    lineHeight: 38,
    textAlign: 'center',
  },
  fixTitle: {
    fontFamily: FONT_FAMILIES.regular,
    fontSize: 16,
    lineHeight: 23,
    marginTop: SPACING.inset,
    textAlign: 'center',
  },
  divider: {
    height: 1,
    marginTop: SPACING.xl,
  },
  phrase: {
    fontFamily: FONT_FAMILIES.medium,
    fontSize: TYPE_SCALE.label,
    lineHeight: 18,
    marginTop: SPACING.dense,
    textAlign: 'center',
  },
  field: {
    position: 'absolute',
    left: '50%',
    top: TOP_ROOM + STAMP_DROP - FIELD,
    marginLeft: -FIELD,
    width: FIELD * 2,
    height: FIELD * 2,
  },
  ring: {
    position: 'absolute',
    left: FIELD - RING_RADIUS,
    top: FIELD - RING_RADIUS,
    width: RING_RADIUS * 2,
    height: RING_RADIUS * 2,
    borderRadius: RING_RADIUS,
    borderWidth: 9,
    borderColor: COLORS.surface,
  },
  ray: {
    position: 'absolute',
    width: RAY_WIDTH,
    borderRadius: RAY_WIDTH / 2,
  },
  stamp: {
    position: 'absolute',
    left: FIELD - STAMP_SIZE / 2,
    top: FIELD - STAMP_SIZE / 2,
    width: STAMP_SIZE,
    height: STAMP_SIZE,
  },
  fill: {
    width: '100%',
    height: '100%',
  },
  action: {
    minHeight: 52,
  },
});
