import React, { useCallback, useEffect, useRef, useState } from 'react';
import { NativeScrollEvent, NativeSyntheticEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { useLocale } from '../i18n/LocaleContext';
import { ReliefTone } from './ui/ReliefTone';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE } from '../theme/tokens';

export const GLOBAL_NAV_FLOATING_OFFSET = SPACING.lg;
export const GLOBAL_NAV_SCROLL_CLEARANCE = 72;
const GLOBAL_NAV_HIDE_DISTANCE = 88;
const NAV_DESTINATION_RADIUS = 22;
const GLOBAL_NAV_SCROLL_DIRECTION_THRESHOLD = 12;
const GLOBAL_NAV_SHOW_TOP_OFFSET = 24;
const GLOBAL_NAV_SHOW_ANIMATION_DURATION_MS = 220;
const GLOBAL_NAV_HIDE_ANIMATION_DURATION_MS = 280;

type GlobalNavigationProps = {
  activeRoute: 'Home' | 'FocusLens';
  onPressDeckCatalog?: () => void;
  onPressFocusLens?: () => void;
};

type GlobalNavigationOverlayProps = GlobalNavigationProps & {
  bottomInset: number;
  visible: boolean;
};

type DestinationButtonProps = {
  active: boolean;
  label: string;
  onPress?: () => void;
  testID: string;
};

const DestinationButton = React.memo(function DestinationButton({ active, label, onPress, testID }: DestinationButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={active || !onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active, disabled: active || !onPress }}
      style={({ pressed }) => [
        styles.destination,
        active && styles.destinationActive,
        pressed && !active && styles.destinationPressed,
      ]}
      testID={testID}
    >
      {active ? (
        <ReliefTone color={COLORS.buttonFillShade} radius={NAV_DESTINATION_RADIUS} />
      ) : null}
      <Text style={[styles.destinationLabel, active && styles.destinationLabelActive]}>{label}</Text>
    </Pressable>
  );
});

export function useGlobalNavigationVisibility() {
  const [isVisible, setIsVisible] = useState(true);
  const isVisibleRef = useRef(true);
  const lastOffsetYRef = useRef(0);

  const setVisibleIfNeeded = useCallback((nextVisible: boolean) => {
    if (isVisibleRef.current === nextVisible) {
      return;
    }

    isVisibleRef.current = nextVisible;
    setIsVisible(nextVisible);
  }, []);

  const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const nextOffsetY = Math.max(0, event.nativeEvent.contentOffset.y);
    const deltaY = nextOffsetY - lastOffsetYRef.current;

    if (nextOffsetY <= GLOBAL_NAV_SHOW_TOP_OFFSET) {
      lastOffsetYRef.current = nextOffsetY;
      setVisibleIfNeeded(true);
      return;
    }

    if (Math.abs(deltaY) < GLOBAL_NAV_SCROLL_DIRECTION_THRESHOLD) {
      return;
    }

    setVisibleIfNeeded(deltaY < 0);
    lastOffsetYRef.current = nextOffsetY;
  }, [setVisibleIfNeeded]);

  return {
    isVisible,
    handleScroll,
  };
}

export function GlobalNavigation({ activeRoute, onPressDeckCatalog, onPressFocusLens }: GlobalNavigationProps) {
  const { t } = useLocale();

  return (
    <View style={styles.container} testID="global-navigation">
      <DestinationButton
        active={activeRoute === 'Home'}
        label={t('globalNav.deckCatalog')}
        onPress={onPressDeckCatalog}
        testID="global-navigation-home"
      />
      <DestinationButton
        active={activeRoute === 'FocusLens'}
        label={t('globalNav.focusLens')}
        onPress={onPressFocusLens}
        testID="global-navigation-focus-lens"
      />
    </View>
  );
}

export function GlobalNavigationOverlay({
  activeRoute,
  onPressDeckCatalog,
  onPressFocusLens,
  bottomInset,
  visible,
}: GlobalNavigationOverlayProps) {
  const isReducedMotion = useReducedMotionPreference() === true;
  const visibilityProgress = useSharedValue(visible ? 1 : 0);

  useEffect(() => {
    visibilityProgress.value = withTiming(visible ? 1 : 0, {
      duration: isReducedMotion
        ? 0
        : visible
          ? GLOBAL_NAV_SHOW_ANIMATION_DURATION_MS
          : GLOBAL_NAV_HIDE_ANIMATION_DURATION_MS,
      easing: Easing.out(Easing.cubic),
    });
  }, [isReducedMotion, visibilityProgress, visible]);

  const overlayAnimatedStyle = useAnimatedStyle(() => {
    const visibilityValue = isReducedMotion ? (visible ? 1 : 0) : visibilityProgress.value;

    return {
      opacity: visibilityValue,
      transform: [{ translateY: (1 - visibilityValue) * GLOBAL_NAV_HIDE_DISTANCE }],
    };
  });

  return (
    <Animated.View
      pointerEvents={visible ? 'box-none' : 'none'}
      style={[
        styles.overlay,
        { bottom: bottomInset + GLOBAL_NAV_FLOATING_OFFSET },
        overlayAnimatedStyle,
      ]}
      testID="global-navigation-overlay"
    >
      <GlobalNavigation
        activeRoute={activeRoute}
        onPressDeckCatalog={onPressDeckCatalog}
        onPressFocusLens={onPressFocusLens}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 20,
  },
  container: {
    flexDirection: 'row',
    alignSelf: 'center',
    gap: 2,
    padding: 3,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.paperCard,
    borderWidth: 1.4,
    borderColor: COLORS.ink,
  },
  destination: {
    minHeight: 44,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: NAV_DESTINATION_RADIUS,
    borderWidth: 2.2,
    borderColor: 'transparent',
    justifyContent: 'center',
  },
  destinationActive: {
    backgroundColor: COLORS.buttonFill,
    borderColor: COLORS.ink,
    boxShadow: `0px 3px 0px ${COLORS.ink}`,
  },
  destinationPressed: {
    opacity: 0.72,
  },
  destinationLabel: {
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.medium,
    fontSize: TYPE_SCALE.label,
    fontWeight: FONT_WEIGHT.medium,
  },
  destinationLabelActive: {
    fontFamily: FONT_FAMILIES.bold,
    fontWeight: FONT_WEIGHT.bold,
  },
});
