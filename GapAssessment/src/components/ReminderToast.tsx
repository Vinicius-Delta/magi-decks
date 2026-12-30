import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { GLOBAL_NAV_SCROLL_CLEARANCE } from './GlobalNavigation';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE, withAlpha } from '../theme/tokens';

export const REMINDER_TOAST_VISIBLE_MS = 2800;
export const REMINDER_TOAST_ENTER_MS = 240;
export const REMINDER_TOAST_EXIT_MS = 180;
const REMINDER_TOAST_EASE = Easing.bezier(0.16, 1, 0.3, 1);

export function getReminderToastBottom(bottomInset: number): number {
  return bottomInset + GLOBAL_NAV_SCROLL_CLEARANCE + SPACING.lg;
}

type UseReminderToastOptions = {
  onDismiss?: () => void;
};

export function useReminderToast(
  message: string | null,
  isReducedMotion: boolean,
  options?: UseReminderToastOptions
) {
  const { onDismiss } = options ?? {};
  const [displayMessage, setDisplayMessage] = useState<string | null>(null);
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progress = useSharedValue(0);
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  useEffect(() => {
    return () => {
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
        hideTimeoutRef.current = null;
      }

      if (clearTimeoutRef.current) {
        clearTimeout(clearTimeoutRef.current);
        clearTimeoutRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!message) {
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
        hideTimeoutRef.current = null;
      }

      if (clearTimeoutRef.current) {
        clearTimeout(clearTimeoutRef.current);
        clearTimeoutRef.current = null;
      }

      cancelAnimation(progress);
      progress.value = 0;
      setDisplayMessage(null);
      return;
    }

    setDisplayMessage(message);
    cancelAnimation(progress);
    progress.value = withTiming(1, {
      duration: isReducedMotion ? 0 : REMINDER_TOAST_ENTER_MS,
      easing: REMINDER_TOAST_EASE,
    });

    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }

    if (clearTimeoutRef.current) {
      clearTimeout(clearTimeoutRef.current);
      clearTimeoutRef.current = null;
    }

    hideTimeoutRef.current = setTimeout(() => {
      hideTimeoutRef.current = null;

      if (isReducedMotion) {
        progress.value = 0;
        setDisplayMessage(null);
        onDismissRef.current?.();
        return;
      }

      cancelAnimation(progress);
      progress.value = withTiming(0, {
        duration: REMINDER_TOAST_EXIT_MS,
        easing: Easing.inOut(Easing.quad),
      });

      clearTimeoutRef.current = setTimeout(() => {
        clearTimeoutRef.current = null;
        setDisplayMessage(null);
        onDismissRef.current?.();
      }, REMINDER_TOAST_EXIT_MS);
    }, REMINDER_TOAST_VISIBLE_MS);
  }, [isReducedMotion, message, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [
      {
        translateY: interpolate(progress.value, [0, 1], [12, 0], Extrapolation.CLAMP),
      },
      {
        scale: interpolate(progress.value, [0, 1], [0.98, 1], Extrapolation.CLAMP),
      },
    ],
  }));

  return { displayMessage, animatedStyle };
}

type ReminderToastOverlayProps = {
  message: string;
  bottomInset: number;
  /** Set to show the toast at the top, clear of the buttons at the bottom. */
  topInset?: number;
  animatedStyle: ReturnType<typeof useAnimatedStyle>;
  testID: string;
};

export function ReminderToastOverlay({
  message,
  bottomInset,
  topInset,
  animatedStyle,
  testID,
}: ReminderToastOverlayProps) {
  const overlayStyle = useMemo(
    () => [
      styles.overlay,
      topInset === undefined
        ? { bottom: getReminderToastBottom(bottomInset) }
        : { top: topInset + SPACING.md },
    ],
    [bottomInset, topInset]
  );

  return (
    <Animated.View style={[overlayStyle, animatedStyle]} pointerEvents="none" testID={testID}>
      <View style={styles.toast}>
        <Text style={styles.toastText}>{message}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    left: SPACING.lg,
    right: SPACING.lg,
    alignItems: 'center',
    zIndex: 45,
  },
  toast: {
    maxWidth: 420,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: RADII.xl,
    backgroundColor: COLORS.ink,
    boxShadow: `4px 4px 0px ${withAlpha(COLORS.ink, 0.16)}`,
  },
  toastText: {
    color: COLORS.inverseText,
    fontSize: TYPE_SCALE.base,
    lineHeight: 20,
    fontFamily: FONT_FAMILIES.medium,
    fontWeight: FONT_WEIGHT.medium,
    textAlign: 'center',
  },
});
