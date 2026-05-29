import React, { useCallback, useEffect, useRef, useState } from 'react';
import { NativeScrollEvent, NativeSyntheticEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { useLocale } from '../i18n/LocaleContext';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE, withAlpha } from '../theme/tokens';

export const GLOBAL_NAV_FLOATING_OFFSET = SPACING.lg;
export const GLOBAL_NAV_SCROLL_CLEARANCE = 72;
const GLOBAL_NAV_HIDE_DISTANCE = 88;
const GLOBAL_NAV_SCROLL_DIRECTION_THRESHOLD = 12;
const GLOBAL_NAV_SHOW_TOP_OFFSET = 24;
const GLOBAL_NAV_SHOW_ANIMATION_DURATION_MS = 220;
const GLOBAL_NAV_HIDE_ANIMATION_DURATION_MS = 280;

type GlobalNavigationProps = {
  activeRoute: 'Home' | 'EntryRitual';
  onPressDeckCatalog?: () => void;
  onPressEntryRitual?: () => void;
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

export function GlobalNavigation({ activeRoute, onPressDeckCatalog, onPressEntryRitual }: GlobalNavigationProps) {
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
        active={activeRoute === 'EntryRitual'}
        label={t('globalNav.entryRitual')}
        onPress={onPressEntryRitual}
        testID="global-navigation-entry-ritual"
      />
    </View>
  );
}

export function GlobalNavigationOverlay({
  activeRoute,
  onPressDeckCatalog,
  onPressEntryRitual,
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
        onPressEntryRitual={onPressEntryRitual}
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
    padding: 4,
    borderRadius: RADII.pill,
    backgroundColor: withAlpha(COLORS.surface, 0.96),
    borderWidth: 1,
    borderColor: withAlpha(COLORS.textSecondary, 0.14),
    shadowColor: COLORS.ink,
    shadowOpacity: 0.1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  destination: {
    minHeight: 44,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.pill,
    justifyContent: 'center',
  },
  destinationActive: {
    backgroundColor: withAlpha(COLORS.ember, 0.16),
  },
  destinationPressed: {
    opacity: 0.72,
  },
  destinationLabel: {
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.medium,
    fontSize: TYPE_SCALE.label,
    fontWeight: FONT_WEIGHT.medium,
  },
  destinationLabelActive: {
    color: COLORS.ink,
    fontWeight: FONT_WEIGHT.medium,
  },
});
