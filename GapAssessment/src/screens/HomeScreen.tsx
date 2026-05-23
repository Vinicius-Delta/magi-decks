import React, { useState, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  withSequence,
  withRepeat,
  interpolate,
  Extrapolation,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import type { HomeScreenProps } from '../navigation/types';
import { getDecks, getDeckById } from '../data/decks';
import type { DeckState } from '../types';
import { loadDeckState, markDeckStarted } from '../storage/deckStorage';
import { recordStart, recordCrossDeckEngagement, loadMetrics } from '../storage/metricsStorage';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { WEB_APP_FOREGROUND_FRAME, WEB_SHRINK_FLEX_CHILD, WEB_STRETCH_CARD, getScreenFrameStyle, useTopOffsetStyle } from '../theme/layout';
import { getSharedTransitionProps } from '../utils/sharedTransitionProps';
import {
  COLORS,
  FONT_WEIGHT,
  RADII,
  SPACING,
  TITLE_ROLES,
  TYPE_SCALE,
  ZERO_INSETS,
  FONT_FAMILIES,
  withAlpha,
} from '../theme/tokens';
import {
  clampHomeCardDrag,
  getHomeCardDragRotation,
  getHomeCardSwipeThreshold,
  HOME_CARD_DRAG_LIMITS,
  HOME_CARD_NATIVE_GESTURE_LIMITS,
  isHomeCardSwipeArmed,
} from './homeScreenMotion';
import { useLocale } from '../i18n/LocaleContext';

const BREATH_EASE = Easing.bezier(0.16, 1, 0.3, 1);
const GRADIENT_DRIFT_EASE = Easing.inOut(Easing.sin);

type RgbaColor = { red: number; green: number; blue: number; alpha: number };

function parseColor(color: string): RgbaColor | null {
  const normalized = color.trim();

  if (normalized.startsWith('#')) {
    const hex = normalized.slice(1);
    const expanded =
      hex.length === 3
        ? hex
            .split('')
            .map((char) => `${char}${char}`)
            .join('')
        : hex;

    if (expanded.length !== 6) {
      return null;
    }

    return {
      red: Number.parseInt(expanded.slice(0, 2), 16),
      green: Number.parseInt(expanded.slice(2, 4), 16),
      blue: Number.parseInt(expanded.slice(4, 6), 16),
      alpha: 1,
    };
  }

  const match = normalized.match(
    /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*([0-9.]+)\s*)?\)$/
  );

  if (!match) {
    return null;
  }

  return {
    red: Number.parseInt(match[1], 10),
    green: Number.parseInt(match[2], 10),
    blue: Number.parseInt(match[3], 10),
    alpha: match[4] ? Number.parseFloat(match[4]) : 1,
  };
}

function mixColors(start: string, end: string, progress: number) {
  const from = parseColor(start);
  const to = parseColor(end);

  if (!from || !to) {
    return progress < 0.5 ? start : end;
  }

  const clamped = Math.max(0, Math.min(1, progress));
  const red = Math.round(from.red + (to.red - from.red) * clamped);
  const green = Math.round(from.green + (to.green - from.green) * clamped);
  const blue = Math.round(from.blue + (to.blue - from.blue) * clamped);
  const alpha = from.alpha + (to.alpha - from.alpha) * clamped;

  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

function compressProgress(progress: number, start: number, end: number) {
  if (end <= start) {
    return progress >= end ? 1 : 0;
  }

  const clamped = Math.max(0, Math.min(1, progress));
  if (clamped <= start) {
    return 0;
  }
  if (clamped >= end) {
    return 1;
  }

  return (clamped - start) / (end - start);
}

function useHomeCardSwipeFeedbackStyles(
  dragX: { value: number },
  threshold: number,
  accent: string
) {
  const idleHintBackgroundColor = withAlpha(accent, 0.02);
  const armedHintBackgroundColor = withAlpha(accent, 0.34);
  const idleHintBorderColor = withAlpha(accent, 0.06);
  const armedHintBorderColor = withAlpha(accent, 0.58);
  const idleArrowBackgroundColor = withAlpha(accent, 0.04);
  const armedArrowBackgroundColor = withAlpha(accent, 0.36);
  const idleArrowBorderColor = withAlpha(accent, 0.1);
  const armedArrowBorderColor = withAlpha(accent, 0.56);

  const hintStyle = useAnimatedStyle(() => {
    const progress = threshold <= 0 ? 0 : Math.max(0, Math.min(1, dragX.value / threshold));
    const visualProgress = compressProgress(progress, 0.88, 1);

    return {
      opacity: interpolate(progress, [0, 0.05, 0.16, 1], [0, 0.32, 0.82, 1], Extrapolation.CLAMP),
      transform: [
        { translateX: interpolate(progress, [0, 1], [-8, 0], Extrapolation.CLAMP) },
        { translateY: interpolate(progress, [0, 1], [9, 0], Extrapolation.CLAMP) },
        { scale: interpolate(progress, [0, 1], [0.94, 1.06], Extrapolation.CLAMP) },
      ],
      borderColor: mixColors(idleHintBorderColor, armedHintBorderColor, visualProgress),
      backgroundColor: mixColors(idleHintBackgroundColor, armedHintBackgroundColor, visualProgress),
      shadowColor: accent,
      shadowOpacity: interpolate(visualProgress, [0, 1], [0.03, 0.22], Extrapolation.CLAMP),
      shadowRadius: interpolate(visualProgress, [0, 1], [6, 15], Extrapolation.CLAMP),
    };
  });

  const idleLabelStyle = useAnimatedStyle(() => {
    const progress = threshold <= 0 ? 0 : Math.max(0, Math.min(1, dragX.value / threshold));
    const visualProgress = compressProgress(progress, 0.88, 1);

    return {
      opacity: 1 - visualProgress,
      transform: [{ translateY: interpolate(progress, [0, 1], [0, -1], Extrapolation.CLAMP) }],
      color: mixColors(withAlpha(accent, 0.24), COLORS.textSecondary, visualProgress),
    };
  });

  const armedLabelStyle = useAnimatedStyle(() => {
    const progress = threshold <= 0 ? 0 : Math.max(0, Math.min(1, dragX.value / threshold));
    const visualProgress = compressProgress(progress, 0.88, 1);

    return {
      opacity: visualProgress,
      transform: [{ translateY: interpolate(progress, [0, 1], [6, 0], Extrapolation.CLAMP) }],
      color: mixColors(COLORS.textSecondary, withAlpha(accent, 1), visualProgress),
    };
  });

  const arrowStyle = useAnimatedStyle(() => {
    const progress = threshold <= 0 ? 0 : Math.max(0, Math.min(1, dragX.value / threshold));
    const armed = isHomeCardSwipeArmed(dragX.value, threshold);

    return {
      transform: [
        { translateX: interpolate(progress, [0, 1], [0, -2], Extrapolation.CLAMP) },
        { scale: interpolate(progress, [0, 1], [1, 1.05], Extrapolation.CLAMP) },
      ],
      backgroundColor: armed ? armedArrowBackgroundColor : idleArrowBackgroundColor,
      borderColor: armed ? armedArrowBorderColor : idleArrowBorderColor,
      shadowOpacity: armed ? 0.07 : 0.045,
    };
  });

  return {
    hintStyle,
    idleLabelStyle,
    armedLabelStyle,
    arrowStyle,
  };
}

const HOME_CARD_THEMES = {
  curriculo: {
    surface: COLORS.curriculoSurface,
    surfaceMuted: COLORS.curriculoSurfaceMuted,
    border: COLORS.curriculoBorder,
    accent: COLORS.curriculoAccent,
  },
  portfolio: {
    surface: COLORS.portfolioSurface,
    surfaceMuted: COLORS.portfolioSurfaceMuted,
    border: COLORS.portfolioBorder,
    accent: COLORS.portfolioAccent,
  },
  linkedin: {
    surface: COLORS.linkedinSurface,
    surfaceMuted: COLORS.linkedinSurfaceMuted,
    border: COLORS.linkedinBorder,
    accent: COLORS.linkedinAccent,
  },
} as const;

const HOME_CARD_GRADIENT_RECIPES = {
  curriculo: {
    baseColors: [
      withAlpha(COLORS.curriculoAccent, 0.38),
      withAlpha(COLORS.curriculoSurface, 0.13),
      withAlpha(COLORS.curriculoSurface, 0.62),
    ] as const,
    baseStart: { x: 0.02, y: 0.04 },
    baseEnd: { x: 0.98, y: 0.96 },
    glowColors: [
      withAlpha(COLORS.curriculoAccent, 0.32),
      withAlpha(COLORS.curriculoAccent, 0.10),
      'transparent',
    ] as const,
    glowStart: { x: 0.12, y: 0.08 },
    glowEnd: { x: 0.92, y: 0.88 },
    sweepColors: [
      'transparent',
      withAlpha(COLORS.surface, 0.20),
      withAlpha(COLORS.curriculoAccent, 0.24),
      withAlpha(COLORS.surface, 0.20),
      'transparent',
    ] as const,
  },
  portfolio: {
    baseColors: [
      withAlpha(COLORS.portfolioAccent, 0.35),
      withAlpha(COLORS.portfolioSurface, 0.11),
      withAlpha(COLORS.portfolioSurface, 0.63),
    ] as const,
    baseStart: { x: 0.12, y: 0.02 },
    baseEnd: { x: 0.82, y: 1 },
    glowColors: [
      withAlpha(COLORS.portfolioAccent, 0.28),
      withAlpha(COLORS.portfolioAccent, 0.10),
      'transparent',
    ] as const,
    glowStart: { x: 0.3, y: 0.02 },
    glowEnd: { x: 0.72, y: 0.94 },
    sweepColors: [
      'transparent',
      withAlpha(COLORS.surface, 0.17),
      withAlpha(COLORS.portfolioAccent, 0.22),
      withAlpha(COLORS.surface, 0.17),
      'transparent',
    ] as const,
  },
  linkedin: {
    baseColors: [
      withAlpha(COLORS.linkedinAccent, 0.34),
      withAlpha(COLORS.linkedinSurface, 0.10),
      withAlpha(COLORS.linkedinSurface, 0.63),
    ] as const,
    baseStart: { x: 0.35, y: 0 },
    baseEnd: { x: 1, y: 0.86 },
    glowColors: [
      withAlpha(COLORS.linkedinAccent, 0.27),
      withAlpha(COLORS.linkedinAccent, 0.08),
      'transparent',
    ] as const,
    glowStart: { x: 0.55, y: 0.08 },
    glowEnd: { x: 0.95, y: 0.82 },
    sweepColors: [
      'transparent',
      withAlpha(COLORS.surface, 0.15),
      withAlpha(COLORS.linkedinAccent, 0.21),
      withAlpha(COLORS.surface, 0.15),
      'transparent',
    ] as const,
  },
} as const;



const HOME_CARD_VARIANTS = [
  {
    shell: {
      transform: [{ rotate: '-1.2deg' }],
    },
    main: {
      paddingTop: SPACING.xxl,
      gap: SPACING.xl,
    },
    body: {
      gap: SPACING.xs,
    },
    countPill: {
      borderRadius: RADII.sm,
    },
    statusPill: {
      alignSelf: 'flex-start',
    },
    title: {
      fontSize: 29,
      lineHeight: 35,
      letterSpacing: -0.9,
    },
    divider: {
      display: 'none',
    },
  },
  {
    shell: {
      transform: [{ translateY: 2 }, { rotate: '0.6deg' }],
    },
    main: {
      paddingHorizontal: SPACING.xl,
      gap: SPACING.md,
    },
    body: {
      gap: SPACING.sm,
    },
    countPill: {
      borderRadius: RADII.pill,
    },
    statusPill: {
      alignSelf: 'flex-start',
    },
    title: {
      fontSize: 26,
      lineHeight: 32,
    },
    divider: {
      display: 'none',
    },
  },
  {
    shell: {
      transform: [{ translateY: 4 }, { rotate: '-0.2deg' }],
    },
    main: {
      paddingBottom: SPACING.xxl,
      gap: SPACING.compact,
    },
    body: {
      gap: SPACING.compact,
    },
    countPill: {
      borderRadius: RADII.md,
    },
    statusPill: {
      alignSelf: 'flex-start',
    },
    title: {
      fontSize: 27,
      lineHeight: 33,
    },
    divider: {
      display: 'none',
    },
  },
  {
    shell: {
      backgroundColor: COLORS.successSurface,
      borderColor: withAlpha(COLORS.successFill, 0.24),
    },
    main: {
      minHeight: 156,
      gap: SPACING.sm,
    },
    body: {
      gap: SPACING.sm,
    },
    countPill: {
      borderRadius: RADII.pill,
    },
    statusPill: {
      alignSelf: 'flex-start',
    },
    title: {
      fontSize: 29,
      lineHeight: 35,
    },
    divider: {
      display: 'none',
    },
  },
  {
    shell: {
      backgroundColor: COLORS.surface,
      borderColor: withAlpha(COLORS.ink, 0.12),
    },
    main: {
      paddingTop: SPACING.xxl,
      gap: SPACING.xl,
    },
    body: {
      gap: SPACING.md,
    },
    countPill: {
      borderRadius: RADII.sm,
    },
    statusPill: {
      alignSelf: 'flex-end',
    },
    title: {
      fontSize: 26,
      lineHeight: 31,
    },
    divider: {
      display: 'none',
    },
  },
] as const;



export function HomeScreen({ navigation, route }: HomeScreenProps) {
  const { t, locale, setLocale } = useLocale();
  const showCardAnimationDebug =
    Platform.OS === 'web' &&
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('cardAnimationDebug') === '1';
  const { width: windowWidth } = useWindowDimensions();
  const insets = useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;
  const [deckStates, setDeckStates] = useState<Record<string, DeckState>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const isReducedMotion = useReducedMotionPreference() === true;
  const [isNavigating, setIsNavigating] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [menuPanelShiftX, setMenuPanelShiftX] = useState(0);
  const deckProgress = useMemo(() => {
    let answeredTotal = 0;
    let completedCount = 0;

    const deckSummaries = getDecks(locale).map((deck) => {
      const answered = Object.keys(deckStates[deck.id]?.answers ?? {}).length;
      const total = deck.cards.length;
      const completed = answered >= total;

      answeredTotal += answered;
      if (completed) {
        completedCount += 1;
      }

      return {
        deck,
        answered,
        total,
        completed,
      };
    });

    return {
      answeredTotal,
      completedCount,
      totalDecks: getDecks(locale).length,
      deckSummaries,
    };
  }, [deckStates]);
  const showFirstRunHelper =
    route.params?.entry === 'onboarding-first-run' && deckProgress.answeredTotal === 0;
  const screenOpacity = useSharedValue(1);
  const screenTranslateX = useSharedValue(0);
  const screenTranslateY = useSharedValue(0);
  const headerEnterProgress = useSharedValue(1);
  const headerAccentOpacity = useSharedValue(0);
  const titleEnterProgress = useSharedValue(0);
  const prefaceEnterProgress = useSharedValue(0);
  const menuEnterProgress = useSharedValue(0);
  const ruleEnterProgress = useSharedValue(0);
  const hasLoadedOnce = useRef(false);
  const hasConsumedFirstRunEntry = useRef(false);
  const menuOverlayFrameRef = useRef<View | null>(null);
  const menuPanelRef = useRef<View | null>(null);
  const cardEnterDelayTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cardPressBlockedUntilRef = useRef<Record<number, number>>({});
  const cardEnterProgress = useSharedValue(0);
  const card1Breath = useSharedValue(0);
  const card2Motion = useSharedValue(0);
  const card3Breath = useSharedValue(0);
  const card1PressScale = useSharedValue(1);
  const card1PressOpacity = useSharedValue(1);
  const card2PressScale = useSharedValue(1);
  const card2PressOpacity = useSharedValue(1);
  const card3PressScale = useSharedValue(1);
  const card3PressOpacity = useSharedValue(1);
  const card1DragX = useSharedValue(0);
  const card1DragY = useSharedValue(0);
  const card1DragActive = useSharedValue(0);
  const card1DragMoved = useSharedValue(0);
  const card2DragX = useSharedValue(0);
  const card2DragY = useSharedValue(0);
  const card2DragActive = useSharedValue(0);
  const card2DragMoved = useSharedValue(0);
  const card3DragX = useSharedValue(0);
  const card3DragY = useSharedValue(0);
  const card3DragActive = useSharedValue(0);
  const card3DragMoved = useSharedValue(0);
  const [card1SwipeStage, setCard1SwipeStage] = useState<'idle' | 'dragging' | 'armed'>('idle');
  const [card2SwipeStage, setCard2SwipeStage] = useState<'idle' | 'dragging' | 'armed'>('idle');
  const [card3SwipeStage, setCard3SwipeStage] = useState<'idle' | 'dragging' | 'armed'>('idle');
  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
  }, []);
  const openMenu = useCallback(() => {
    setIsMenuOpen(true);
  }, []);
  const toggleMenu = useCallback(() => {
    setIsMenuOpen((current) => !current);
  }, []);

  const loadAllStates = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const deckEntries = await Promise.all(
        getDecks(locale).map(async (deck) => {
          const state = await loadDeckState(deck.id);

          return {
            deckId: deck.id,
            state,
          };
        })
      );

      const states = Object.fromEntries(
        deckEntries
          .filter((entry): entry is typeof entry & { state: DeckState } => !!entry.state)
          .map((entry) => [entry.deckId, entry.state])
      );

      setDeckStates(states);
    } catch (error) {
      console.error('Failed to load home screen state:', error);
      setLoadError(t('home.error.loadFailed'));
    } finally {
      setIsLoading(false);
    }
  }, [locale, t]);

  useFocusEffect(
    useCallback(() => {
      loadAllStates();

      const isFirstRunEntry =
        route.params?.entry === 'onboarding-first-run' && !hasConsumedFirstRunEntry.current;

      if (isFirstRunEntry) {
        hasConsumedFirstRunEntry.current = true;
        screenOpacity.value = 0;
        screenTranslateX.value = 0;
        screenTranslateY.value = isReducedMotion ? 0 : 14;
        headerEnterProgress.value = isReducedMotion ? 1 : 0;
        headerAccentOpacity.value = isReducedMotion ? 0 : 0.9;
        titleEnterProgress.value = isReducedMotion ? 1 : 0;
        prefaceEnterProgress.value = isReducedMotion ? 1 : 0;
        menuEnterProgress.value = isReducedMotion ? 1 : 0;
        ruleEnterProgress.value = isReducedMotion ? 1 : 0;
        screenOpacity.value = withTiming(1, {
          duration: isReducedMotion ? 120 : 780,
          easing: BREATH_EASE,
        });
        screenTranslateY.value = withTiming(0, {
          duration: isReducedMotion ? 120 : 840,
          easing: BREATH_EASE,
        });
        headerAccentOpacity.value = withTiming(0, {
          duration: isReducedMotion ? 120 : 1100,
          easing: BREATH_EASE,
        });
        headerEnterProgress.value = withTiming(1, {
          duration: isReducedMotion ? 120 : 760,
          easing: BREATH_EASE,
        });
        titleEnterProgress.value = withDelay(
          isReducedMotion ? 0 : 120,
          withTiming(1, { duration: isReducedMotion ? 120 : 480, easing: BREATH_EASE })
        );
        menuEnterProgress.value = withDelay(
          isReducedMotion ? 0 : 180,
          withTiming(1, { duration: isReducedMotion ? 120 : 360, easing: BREATH_EASE })
        );
        prefaceEnterProgress.value = withDelay(
          isReducedMotion ? 0 : 220,
          withTiming(1, { duration: isReducedMotion ? 120 : 440, easing: BREATH_EASE })
        );
        ruleEnterProgress.value = withDelay(
          isReducedMotion ? 0 : 320,
          withTiming(1, { duration: isReducedMotion ? 120 : 500, easing: BREATH_EASE })
        );
      } else if (hasLoadedOnce.current) {
        screenOpacity.value = 0;
        screenTranslateX.value = isReducedMotion ? 0 : -14;
        screenTranslateY.value = 0;
        headerEnterProgress.value = 1;
        headerAccentOpacity.value = 0;

        const delay = isReducedMotion ? 0 : 120;

        titleEnterProgress.value = 1;
        prefaceEnterProgress.value = 1;
        menuEnterProgress.value = 1;
        ruleEnterProgress.value = 1;

        screenOpacity.value = withDelay(
          delay,
          withTiming(1, {
            duration: isReducedMotion ? 120 : 280,
            easing: BREATH_EASE,
          })
        );
        screenTranslateX.value = withDelay(
          delay,
          withTiming(0, {
            duration: isReducedMotion ? 120 : 320,
            easing: BREATH_EASE,
          })
        );
      }
    }, [
      headerAccentOpacity,
      isReducedMotion,
      loadAllStates,
      route.params?.entry,
      screenOpacity,
      screenTranslateX,
      screenTranslateY,
    ])
  );

  const getProgress = useCallback((deckId: string) => {
    const deck = getDeckById(deckId);
    const total = deck?.cards.length ?? 0;
    const answered = Object.keys(deckStates[deckId]?.answers ?? {}).length;

    return { answered, total };
  }, [deckStates]);

  const isCompleted = useCallback((deckId: string) => {
    const deck = getDeckById(deckId);
    if (!deck) return false;

    return Object.keys(deckStates[deckId]?.answers ?? {}).length >= deck.cards.length;
  }, [deckStates]);

  const blockCardPress = useCallback((index: number) => {
    cardPressBlockedUntilRef.current[index] = Date.now() + 180;
  }, []);

  const clearCardPressBlock = useCallback((index: number) => {
    delete cardPressBlockedUntilRef.current[index];
  }, []);

  const updateCardSwipeStage = useCallback(
    (index: number, stage: 'idle' | 'dragging' | 'armed') => {
      if (index === 0) {
        setCard1SwipeStage((current) => (current === stage ? current : stage));
        return;
      }

      if (index === 1) {
        setCard2SwipeStage((current) => (current === stage ? current : stage));
        return;
      }

      setCard3SwipeStage((current) => (current === stage ? current : stage));
    },
    []
  );

  const handleDeckPress = useCallback(
    async (deckId: string, index: number, skipPressBlock = false) => {
      if (isNavigating) return;
      if (!skipPressBlock && (cardPressBlockedUntilRef.current[index] ?? 0) > Date.now()) {
        return;
      }
      setIsNavigating(true);

      if (isCompleted(deckId)) {
        navigation.navigate('Review', { deckId });
        return;
      }

      const scale = index === 0 ? card1PressScale : index === 1 ? card2PressScale : card3PressScale;
      const opacity = index === 0 ? card1PressOpacity : index === 1 ? card2PressOpacity : card3PressOpacity;

      if (!isReducedMotion) {
        scale.value = withTiming(0.972, { duration: 170, easing: BREATH_EASE });
        opacity.value = withTiming(0.88, { duration: 170, easing: BREATH_EASE });
      }

      setTimeout(async () => {
        try {
          await markDeckStarted(deckId);
          const metrics = await loadMetrics();

          if (getDecks(locale).some((deck) => deck.id !== deckId && metrics.deckCompletions[deck.id] > 0)) {
            await recordCrossDeckEngagement();
          }

          await recordStart(deckId);
          navigation.navigate('Card', { deckId });
        } catch (error) {
          console.error('Failed to handle deck press:', error);
          setLoadError(t('home.error.openDeck'));
          scale.value = withSpring(1, { stiffness: 300, damping: 28 });
          opacity.value = withTiming(1, { duration: 220, easing: BREATH_EASE });
          setIsNavigating(false);
        }
      }, isReducedMotion ? 0 : 180);
    },
    [isCompleted, isNavigating, isReducedMotion, navigation, card1PressOpacity, card1PressScale, card2PressOpacity, card2PressScale, card3PressOpacity, card3PressScale]
  );

  const scrollContentStyle = React.useMemo(() => getScreenFrameStyle(insets), [insets.bottom, insets.top]);
  const menuOverlayTopStyle = useTopOffsetStyle(scrollContentStyle.paddingTop);
  const menuOverlayFrameStyle = React.useMemo(
    () => [styles.menuOverlayFrame, menuOverlayTopStyle],
    [menuOverlayTopStyle]
  );
  const menuOverlayAnchorStyle = React.useMemo(
    () => [styles.menuOverlayAnchor, WEB_APP_FOREGROUND_FRAME],
    []
  );
  const menuPanelStyle = React.useMemo(
    () => [styles.menuPanel, menuPanelShiftX !== 0 ? { transform: [{ translateX: menuPanelShiftX }] } : null],
    [menuPanelShiftX]
  );
  const homeCardSwipeThreshold = getHomeCardSwipeThreshold(windowWidth);
  const card1SwipeFeedbackStyles = useHomeCardSwipeFeedbackStyles(
    card1DragX,
    homeCardSwipeThreshold,
    HOME_CARD_THEMES.curriculo.accent
  );
  const card2SwipeFeedbackStyles = useHomeCardSwipeFeedbackStyles(
    card2DragX,
    homeCardSwipeThreshold,
    HOME_CARD_THEMES.portfolio.accent
  );
  const card3SwipeFeedbackStyles = useHomeCardSwipeFeedbackStyles(
    card3DragX,
    homeCardSwipeThreshold,
    HOME_CARD_THEMES.linkedin.accent
  );

  useEffect(() => {
    if (!(Platform.OS === 'web' && isMenuOpen)) {
      if (menuPanelShiftX !== 0) {
        setMenuPanelShiftX(0);
      }
      return;
    }

    const frameNode = menuOverlayFrameRef.current;
    const panelNode = menuPanelRef.current;

    if (
      !frameNode ||
      !panelNode ||
      typeof frameNode.measureInWindow !== 'function' ||
      typeof panelNode.measureInWindow !== 'function'
    ) {
      return;
    }

    const frameInset = SPACING.xs;
    const recalculateMenuPanelShift = () => {
      frameNode.measureInWindow((frameX, _frameY, frameWidth) => {
        panelNode.measureInWindow((panelX, _panelY, panelWidth) => {
          const minX = frameX + frameInset;
          const maxX = frameX + frameWidth - panelWidth - frameInset;
          let nextShift = 0;

          if (panelX < minX) {
            nextShift = minX - panelX;
          } else if (panelX > maxX) {
            nextShift = maxX - panelX;
          }

          setMenuPanelShiftX((current) => (Math.abs(current - nextShift) < 0.5 ? current : nextShift));
        });
      });
    };

    const handle = setTimeout(recalculateMenuPanelShift, 0);
    return () => clearTimeout(handle);
  }, [isMenuOpen, menuPanelShiftX, windowWidth]);

  useEffect(() => {
    return () => {
      if (cardEnterDelayTimeoutRef.current) {
        clearTimeout(cardEnterDelayTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isLoading && !loadError && !hasLoadedOnce.current) {
      hasLoadedOnce.current = true;

      if (isReducedMotion) {
        headerEnterProgress.value = 1;
        cardEnterProgress.value = 1;
        titleEnterProgress.value = 1;
        prefaceEnterProgress.value = 1;
        menuEnterProgress.value = 1;
        ruleEnterProgress.value = 1;
      } else {
        headerEnterProgress.value = 1;
        titleEnterProgress.value = withTiming(1, { duration: 480, easing: BREATH_EASE });
        menuEnterProgress.value = withDelay(
          140,
          withTiming(1, { duration: 360, easing: BREATH_EASE })
        );
        prefaceEnterProgress.value = withDelay(
          180,
          withTiming(1, { duration: 440, easing: BREATH_EASE })
        );
        ruleEnterProgress.value = withDelay(
          280,
          withTiming(1, { duration: 500, easing: BREATH_EASE })
        );
        const cardEnterDelay = showCardAnimationDebug ? 0 : route.params?.entry === 'onboarding-first-run' ? 360 : 160;
        const cardEnterDuration = showCardAnimationDebug
          ? 3200
          : route.params?.entry === 'onboarding-first-run'
            ? 1500
            : 820;

        cardEnterProgress.value = 0;
        if (cardEnterDelayTimeoutRef.current) {
          clearTimeout(cardEnterDelayTimeoutRef.current);
        }
        cardEnterDelayTimeoutRef.current = setTimeout(() => {
          cardEnterProgress.value = withTiming(1, {
            duration: cardEnterDuration,
            easing: BREATH_EASE,
          });
          cardEnterDelayTimeoutRef.current = null;
        }, cardEnterDelay);
      }
    }
  }, [cardEnterProgress, isLoading, isReducedMotion, loadError, route.params?.entry]);

  useEffect(() => {
    if (isReducedMotion || isLoading || loadError) {
      card1Breath.value = 0;
      card2Motion.value = 0;
      card3Breath.value = 0;
      return;
    }

    card1Breath.value = withRepeat(
      withTiming(1, { duration: showCardAnimationDebug ? 18000 : 9200, easing: GRADIENT_DRIFT_EASE }),
      -1,
      true
    );
    card2Motion.value = withRepeat(
      withSequence(
        withTiming(1, { duration: showCardAnimationDebug ? 4200 : 3800, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: showCardAnimationDebug ? 4200 : 3800, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      false
    );
    card3Breath.value = withRepeat(
      withTiming(1, { duration: showCardAnimationDebug ? 26000 : 13800, easing: GRADIENT_DRIFT_EASE }),
      -1,
      true
    );
  }, [
    card1Breath,
    card2Motion,
    card3Breath,
    isLoading,
    isReducedMotion,
    loadError,
    showCardAnimationDebug,
  ]);

  const card1Style = useAnimatedStyle(() => {
    const dragRotate = getHomeCardDragRotation(card1DragX.value);

    return {
      opacity: card1PressOpacity.value * interpolate(cardEnterProgress.value, [0, 0.32], [0, 1], Extrapolation.CLAMP),
      transform: [
        { translateX: interpolate(cardEnterProgress.value, [0, 0.32], [-18, 0], Extrapolation.CLAMP) },
        { translateY: interpolate(cardEnterProgress.value, [0, 0.32], [24, 0], Extrapolation.CLAMP) },
        { rotate: `${interpolate(cardEnterProgress.value, [0, 0.32], [-1.8, 0], Extrapolation.CLAMP)}deg` },
        { translateX: card1DragX.value },
        { translateY: card1DragY.value },
        { rotate: `${dragRotate}deg` },
        { scale: card1PressScale.value * interpolate(cardEnterProgress.value, [0, 0.32], [0.97, 1], Extrapolation.CLAMP) },
      ],
    };
  });

  const card2Style = useAnimatedStyle(() => {
    const dragRotate = getHomeCardDragRotation(card2DragX.value);

    return {
      opacity: card2PressOpacity.value * interpolate(cardEnterProgress.value, [0.24, 0.64], [0, 1], Extrapolation.CLAMP),
      transform: [
        { translateX: interpolate(cardEnterProgress.value, [0.24, 0.64], [14, 0], Extrapolation.CLAMP) },
        { translateY: interpolate(cardEnterProgress.value, [0.24, 0.64], [20, 0], Extrapolation.CLAMP) },
        { rotate: `${interpolate(cardEnterProgress.value, [0.24, 0.64], [1.2, 0], Extrapolation.CLAMP)}deg` },
        { translateX: card2DragX.value },
        { translateY: card2DragY.value },
        { rotate: `${dragRotate}deg` },
        { scale: card2PressScale.value * interpolate(cardEnterProgress.value, [0.24, 0.64], [0.96, 1], Extrapolation.CLAMP) },
      ],
    };
  });

  const card3Style = useAnimatedStyle(() => {
    const dragRotate = getHomeCardDragRotation(card3DragX.value);

    return {
      opacity: card3PressOpacity.value * interpolate(cardEnterProgress.value, [0.44, 0.88], [0, 1], Extrapolation.CLAMP),
      transform: [
        { translateX: interpolate(cardEnterProgress.value, [0.44, 0.88], [20, 0], Extrapolation.CLAMP) },
        { translateY: interpolate(cardEnterProgress.value, [0.44, 0.88], [12, 0], Extrapolation.CLAMP) },
        { rotate: `${interpolate(cardEnterProgress.value, [0.44, 0.88], [-0.9, 0], Extrapolation.CLAMP)}deg` },
        { translateX: card3DragX.value },
        { translateY: card3DragY.value },
        { rotate: `${dragRotate}deg` },
        { scale: card3PressScale.value * interpolate(cardEnterProgress.value, [0.44, 0.88], [0.98, 1], Extrapolation.CLAMP) },
      ],
    };
  });

  const createCardPanGesture = (
    index: number,
    deckId: string,
    dragX: typeof card1DragX,
    dragY: typeof card1DragY,
    dragActive: typeof card1DragActive,
    dragMoved: typeof card1DragMoved
  ) => {
    const gesture = Gesture.Pan().activeOffsetX([
      -HOME_CARD_NATIVE_GESTURE_LIMITS.activeOffsetX,
      HOME_CARD_NATIVE_GESTURE_LIMITS.activeOffsetX,
    ]);

    if (Platform.OS !== 'web') {
      gesture.failOffsetY([
        -HOME_CARD_NATIVE_GESTURE_LIMITS.failOffsetY,
        HOME_CARD_NATIVE_GESTURE_LIMITS.failOffsetY,
      ]);
    }

    return gesture
      .onStart(() => {
        dragActive.value = 1;
        dragMoved.value = 0;
        runOnJS(updateCardSwipeStage)(index, 'dragging');
      })
      .onUpdate((event) => {
        const nextX = clampHomeCardDrag(event.translationX, 'x');
        const nextY = clampHomeCardDrag(event.translationY * 0.35, 'y');
        dragX.value = nextX;
        dragY.value = nextY;

        const swipeProgress = homeCardSwipeThreshold <= 0 ? 0 : Math.max(0, Math.min(1, nextX / homeCardSwipeThreshold));
        const nextSwipeStage = swipeProgress >= 1 ? 'armed' : swipeProgress > 0 ? 'dragging' : 'idle';
        runOnJS(updateCardSwipeStage)(index, nextSwipeStage);

        if (
          dragMoved.value === 0 &&
          Math.max(Math.abs(nextX), Math.abs(nextY)) >= HOME_CARD_DRAG_LIMITS.pressCancelDistance
        ) {
          dragMoved.value = 1;
          runOnJS(blockCardPress)(index);
        }
      })
      .onEnd((event) => {
        if (isHomeCardSwipeArmed(event.translationX, homeCardSwipeThreshold)) {
          dragX.value = withSpring(0, { stiffness: 260, damping: 24, mass: 0.9 });
          dragY.value = withSpring(0, { stiffness: 260, damping: 24, mass: 0.9 });
          runOnJS(updateCardSwipeStage)(index, 'idle');
          runOnJS(handleDeckPress)(deckId, index, true);
          return;
        }

        if (dragMoved.value === 0) {
          runOnJS(clearCardPressBlock)(index);
        } else {
          runOnJS(blockCardPress)(index);
        }

        runOnJS(updateCardSwipeStage)(index, 'idle');
      })
      .onFinalize(() => {
        dragActive.value = 0;
        dragMoved.value = 0;
        dragX.value = withSpring(0, { stiffness: 260, damping: 24, mass: 0.9 });
        dragY.value = withSpring(0, { stiffness: 260, damping: 24, mass: 0.9 });
        runOnJS(updateCardSwipeStage)(index, 'idle');
      });
  };

  const card1Gesture = createCardPanGesture(0, getDecks(locale)[0].id, card1DragX, card1DragY, card1DragActive, card1DragMoved);
  const card2Gesture = createCardPanGesture(1, getDecks(locale)[1].id, card2DragX, card2DragY, card2DragActive, card2DragMoved);
  const card3Gesture = createCardPanGesture(2, getDecks(locale)[2].id, card3DragX, card3DragY, card3DragActive, card3DragMoved);

  const card1GradientStyle = useAnimatedStyle(() => ({
    opacity: interpolate(cardEnterProgress.value, [0, 0.50], [0, 1], Extrapolation.CLAMP) *
      interpolate(card1Breath.value, [0, 1], [0.82, 1], Extrapolation.CLAMP),
    transform: [{ scale: interpolate(card1Breath.value, [0, 1], [1.01, 1.08], Extrapolation.CLAMP) }],
  }));

  const card2GradientStyle = useAnimatedStyle(() => ({
    opacity:
      interpolate(cardEnterProgress.value, [0.06, 0.48], [0, 1], Extrapolation.CLAMP) *
      interpolate(card2Motion.value, [0, 1], [0.78, 1], Extrapolation.CLAMP),
    transform: [
      { translateX: interpolate(card2Motion.value, [0, 1], [-18, 16], Extrapolation.CLAMP) },
      { translateY: interpolate(card2Motion.value, [0, 1], [-14, 14], Extrapolation.CLAMP) },
      { rotate: `${interpolate(card2Motion.value, [0, 1], [-3.2, 3.2], Extrapolation.CLAMP)}deg` },
      { scale: interpolate(card2Motion.value, [0, 1], [1.04, 1.16], Extrapolation.CLAMP) },
    ],
  }));

  const card3GradientStyle = useAnimatedStyle(() => ({
    opacity: interpolate(cardEnterProgress.value, [0.10, 0.56], [0, 1], Extrapolation.CLAMP),
    transform: [{ scale: interpolate(card3Breath.value, [0, 1], [1.01, 1.07], Extrapolation.CLAMP) }],
  }));

  const card1GlowStyle = useAnimatedStyle(() => ({
    opacity:
      interpolate(cardEnterProgress.value, [0, 0.50], [0, 0.72], Extrapolation.CLAMP) *
      interpolate(card1Breath.value, [0, 0.5, 1], [0.68, 1, 0.74], Extrapolation.CLAMP),
    transform: [
      { translateX: interpolate(card1Breath.value, [0, 1], [28, -30], Extrapolation.CLAMP) },
      { translateY: interpolate(card1Breath.value, [0, 1], [28, -22], Extrapolation.CLAMP) },
      { scale: interpolate(card1Breath.value, [0, 1], [0.84, 1.24], Extrapolation.CLAMP) },
    ],
  }));

  const card2GlowStyle = useAnimatedStyle(() => ({
    opacity:
      interpolate(cardEnterProgress.value, [0.06, 0.48], [0, 0.62], Extrapolation.CLAMP) *
      interpolate(card2Motion.value, [0, 0.5, 1], [0.62, 1, 0.68], Extrapolation.CLAMP),
    transform: [
      { translateX: interpolate(card2Motion.value, [0, 1], [-24, 24], Extrapolation.CLAMP) },
      { translateY: interpolate(card2Motion.value, [0, 1], [28, -36], Extrapolation.CLAMP) },
      { scale: interpolate(card2Motion.value, [0, 1], [0.9, 1.2], Extrapolation.CLAMP) },
    ],
  }));

  const card3GlowStyle = useAnimatedStyle(() => ({
    opacity:
      interpolate(cardEnterProgress.value, [0.10, 0.56], [0, 0.66], Extrapolation.CLAMP) *
      interpolate(card3Breath.value, [0, 0.5, 1], [0.66, 1, 0.72], Extrapolation.CLAMP),
    transform: [
      { translateX: interpolate(card3Breath.value, [0, 1], [32, -26], Extrapolation.CLAMP) },
      { translateY: interpolate(card3Breath.value, [0, 1], [-28, 26], Extrapolation.CLAMP) },
      { scale: interpolate(card3Breath.value, [0, 1], [0.82, 1.22], Extrapolation.CLAMP) },
    ],
  }));

  const card1SweepStyle = useAnimatedStyle(() => ({
    opacity:
      interpolate(cardEnterProgress.value, [0, 0.50], [0, 0.72], Extrapolation.CLAMP) *
      interpolate(card1Breath.value, [0, 0.5, 1], [0.44, 0.92, 0.48], Extrapolation.CLAMP),
    transform: [
      { translateX: interpolate(card1Breath.value, [0, 1], [-260, 280], Extrapolation.CLAMP) },
      { translateY: interpolate(card1Breath.value, [0, 1], [32, -32], Extrapolation.CLAMP) },
      { rotate: '-28deg' },
    ],
  }));

  const card2SweepStyle = useAnimatedStyle(() => ({
    opacity:
      interpolate(cardEnterProgress.value, [0.06, 0.48], [0, 0.54], Extrapolation.CLAMP) *
      interpolate(card2Motion.value, [0, 0.5, 1], [0.3, 0.74, 0.34], Extrapolation.CLAMP),
    transform: [
      { translateX: interpolate(card2Motion.value, [0, 1], [72, -78], Extrapolation.CLAMP) },
      { translateY: interpolate(card2Motion.value, [0, 1], [-60, 60], Extrapolation.CLAMP) },
      { rotate: '84deg' },
    ],
  }));

  const card3SweepStyle = useAnimatedStyle(() => ({
    opacity:
      interpolate(cardEnterProgress.value, [0.10, 0.56], [0, 0.64], Extrapolation.CLAMP) *
      interpolate(card3Breath.value, [0, 0.5, 1], [0.38, 0.84, 0.46], Extrapolation.CLAMP),
    transform: [
      { translateX: interpolate(card3Breath.value, [0, 1], [-250, 265], Extrapolation.CLAMP) },
      { translateY: interpolate(card3Breath.value, [0, 1], [28, -28], Extrapolation.CLAMP) },
      { rotate: '-22deg' },
    ],
  }));

  const screenTransitionStyle = useAnimatedStyle(() => ({
    opacity: screenOpacity.value,
    transform: [
      { translateX: screenTranslateX.value },
      { translateY: screenTranslateY.value },
    ],
  }));

  const headerAccentStyle = useAnimatedStyle(() => ({
    opacity: headerAccentOpacity.value,
    transform: [
      {
        scaleX: interpolate(headerAccentOpacity.value, [0, 0.9], [0.92, 1], Extrapolation.CLAMP),
      },
    ],
  }));

  const titleTransitionStyle = useAnimatedStyle(() => ({
    opacity: titleEnterProgress.value,
    transform: [
      {
        translateY: interpolate(titleEnterProgress.value, [0, 1], [8, 0], Extrapolation.CLAMP),
      },
    ],
  }));

  const menuTransitionStyle = useAnimatedStyle(() => ({
    opacity: menuEnterProgress.value,
    transform: [
      {
        scale: interpolate(menuEnterProgress.value, [0, 1], [0.92, 1], Extrapolation.CLAMP),
      },
    ],
  }));

  const prefaceTransitionStyle = useAnimatedStyle(() => ({
    opacity: prefaceEnterProgress.value,
    transform: [
      {
        translateY: interpolate(prefaceEnterProgress.value, [0, 1], [6, 0], Extrapolation.CLAMP),
      },
    ],
  }));

  const ruleTransitionStyle = useAnimatedStyle(() => ({
    opacity: ruleEnterProgress.value,
    transform: [
      {
        scaleX: interpolate(ruleEnterProgress.value, [0, 1], [0.6, 1], Extrapolation.CLAMP),
      },
    ],
  }));

  const headerTransitionStyle = useAnimatedStyle(() => ({
    opacity: headerEnterProgress.value,
    transform: [
      {
        translateY: interpolate(headerEnterProgress.value, [0, 1], [6, 0], Extrapolation.CLAMP),
      },
    ],
  }));

  const deckListTransitionStyle = useAnimatedStyle(() => ({
    opacity: interpolate(cardEnterProgress.value, [0, 0.25], [0, 1], Extrapolation.CLAMP),
    transform: [
      {
        translateY: interpolate(cardEnterProgress.value, [0, 1], [6, 0], Extrapolation.CLAMP),
      },
    ],
  }));

  useFocusEffect(
    useCallback(() => {
      cardPressBlockedUntilRef.current = {};
      card1PressScale.value = withSpring(1, { stiffness: 300, damping: 28 });
      card1PressOpacity.value = withTiming(1, { duration: 150 });
      card1DragX.value = 0;
      card1DragY.value = 0;
      card1DragActive.value = 0;
      card1DragMoved.value = 0;
      card2PressScale.value = withSpring(1, { stiffness: 300, damping: 28 });
      card2PressOpacity.value = withTiming(1, { duration: 150 });
      card2DragX.value = 0;
      card2DragY.value = 0;
      card2DragActive.value = 0;
      card2DragMoved.value = 0;
      card3PressScale.value = withSpring(1, { stiffness: 300, damping: 28 });
      card3PressOpacity.value = withTiming(1, { duration: 150 });
      card3DragX.value = 0;
      card3DragY.value = 0;
      card3DragActive.value = 0;
      card3DragMoved.value = 0;
      setIsNavigating(false);
      setIsMenuOpen(false);
    }, [
      card1DragActive,
      card1DragX,
      card1DragY,
      card1DragMoved,
      card1PressOpacity,
      card1PressScale,
      card2DragActive,
      card2DragX,
      card2DragY,
      card2DragMoved,
      card2PressOpacity,
      card2PressScale,
      card3DragActive,
      card3DragX,
      card3DragY,
      card3DragMoved,
      card3PressOpacity,
      card3PressScale,
    ])
  );

  const handleOpenTutorial = useCallback(() => {
    closeMenu();
    navigation.navigate('Onboarding', { mode: 'review' });
  }, [closeMenu, navigation]);

  const handleSwitchLanguage = useCallback(async () => {
    const nextLocale = locale === 'pt-BR' ? 'en' : 'pt-BR';
    closeMenu();
    await setLocale(nextLocale);
  }, [closeMenu, locale, setLocale]);

  if (isLoading) {
    return <View style={styles.screen} />;
  }

  if (loadError) {
    return (
      <View style={styles.errorState}>
        <Text style={styles.errorTitle}>{t('home.error.title')}</Text>
        <Text style={styles.errorText}>{loadError}</Text>
        <Pressable
          onPress={loadAllStates}
          style={({ pressed }) => [styles.retryButton, pressed && styles.retryButtonPressed]}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={t('home.error.retryA11y')}
        >
          <Text style={styles.retryButtonText}>{t('home.error.retry')}</Text>
        </Pressable>
      </View>
    );
  }

  const menuTrigger = (
    <Pressable
      onPress={toggleMenu}
      style={({ pressed }) => [styles.menuButton, pressed && styles.menuButtonPressed]}
      accessibilityRole="button"
      accessibilityLabel={isMenuOpen ? t('home.menu.close') : t('home.menu.open')}
      accessibilityState={{ expanded: isMenuOpen }}
      hitSlop={10}
      testID="home-menu-trigger"
    >
      <View style={styles.menuDotsRow} accessible={false}>
        <View style={styles.menuDot} />
        <View style={styles.menuDot} />
        <View style={styles.menuDot} />
      </View>
    </Pressable>
  );

  return (
    <Animated.View style={[styles.screen, screenTransitionStyle]}>
      {isMenuOpen && !showCardAnimationDebug ? (
        <View style={[styles.menuOverlay, styles.boxNonePointerEvents]}>
          <Pressable
            style={styles.menuDismissLayer}
            onPress={closeMenu}
            accessibilityRole="button"
            accessibilityLabel={t('home.menu.close')}
            testID="home-menu-dismiss"
          />
          <View ref={menuOverlayFrameRef} style={[menuOverlayFrameStyle, styles.boxNonePointerEvents]}>
            <View style={menuOverlayAnchorStyle}>
              <View style={styles.menuOverlayMenuWrap}>{menuTrigger}</View>
              <View ref={menuPanelRef} style={menuPanelStyle} testID="home-menu-panel">
                <Pressable
                  onPress={handleOpenTutorial}
                  style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}
                  accessibilityRole="button"
                  accessibilityLabel={t('home.menu.tutorial')}
                >
                  <Text style={styles.menuItemText}>{t('home.menu.tutorial')}</Text>
                </Pressable>
                <Pressable
                  onPress={handleSwitchLanguage}
                  style={({ pressed }) => [styles.menuItem, styles.menuItemLast, pressed && styles.menuItemPressed]}
                  accessibilityRole="button"
                  accessibilityLabel={t('home.menu.language')}
                >
                  <Text style={styles.menuItemText}>
                    {locale === 'pt-BR' ? t('home.lang.en') : t('home.lang.pt')}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      ) : null}
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.content, scrollContentStyle]}
        showsVerticalScrollIndicator={false}
      >
        {!showCardAnimationDebug ? (
          <Animated.View style={[styles.header, WEB_APP_FOREGROUND_FRAME, headerTransitionStyle]}>
            <View style={styles.headerTopRow}>
              <Animated.Text style={[styles.title, titleTransitionStyle]}>{t('home.title')}</Animated.Text>
              <Animated.View style={[styles.menuWrap, isMenuOpen && styles.menuWrapOpen, menuTransitionStyle]}>
                {isMenuOpen ? <View style={styles.menuTriggerPlaceholder} /> : menuTrigger}
              </Animated.View>
            </View>
            <Animated.Text style={[styles.headerPreface, prefaceTransitionStyle]}>{t('home.preface')}</Animated.Text>
            <View style={styles.headerProgressRail} accessible={false}>
              {deckProgress.deckSummaries.map((item, index) => (
                <View
                  key={item.deck.id}
                  style={[
                    styles.headerProgressSegment,
                    item.completed
                      ? styles.headerProgressSegmentComplete
                      : item.answered > 0
                        ? styles.headerProgressSegmentActive
                        : styles.headerProgressSegmentIdle,
                    index === 0 && styles.headerProgressSegmentFirst,
                    index === deckProgress.deckSummaries.length - 1 && styles.headerProgressSegmentLast,
                  ]}
                />
              ))}
            </View>
          </Animated.View>
        ) : null}

        <Animated.View style={[styles.deckList, WEB_APP_FOREGROUND_FRAME, deckListTransitionStyle]}>
          {showFirstRunHelper ? (
            <View style={styles.firstRunHelper} testID="home-first-run-helper">
              <Text style={styles.firstRunHelperEyebrow}>{t('home.firstRun.eyebrow')}</Text>
              <Text style={styles.firstRunHelperTitle}>{t('home.firstRun.title')}</Text>
              <Text style={styles.firstRunHelperBody}>{t('home.firstRun.body')}</Text>
            </View>
          ) : null}
          {getDecks(locale).map((deck, index) => {
            const progress = getProgress(deck.id);
            const completed = isCompleted(deck.id);
            const cardTheme =
              HOME_CARD_THEMES[deck.id as keyof typeof HOME_CARD_THEMES] ?? HOME_CARD_THEMES.curriculo;
            const cardGradientRecipe =
              HOME_CARD_GRADIENT_RECIPES[deck.id as keyof typeof HOME_CARD_GRADIENT_RECIPES] ?? HOME_CARD_GRADIENT_RECIPES.curriculo;
            const cardSubtitle = t('home.card.subtitle.' + deck.id);
            const cardVariant = HOME_CARD_VARIANTS[index] ?? HOME_CARD_VARIANTS[0];
            const actionLabel = completed
              ? t('home.card.review')
              : progress.answered === 0
                ? t('home.card.start')
                : t('home.card.continue');
            const statusLabel =
              completed
                ? t('home.card.statusReview')
                : progress.answered === 0
                  ? t('home.card.statusNew')
                  : null;
            const isDebugCard = showCardAnimationDebug;
            const cardAnimStyle = index === 0 ? card1Style : index === 1 ? card2Style : card3Style;
            const cardGradientStyle =
              index === 0 ? card1GradientStyle : index === 1 ? card2GradientStyle : card3GradientStyle;
            const cardGlowStyle =
              index === 0 ? card1GlowStyle : index === 1 ? card2GlowStyle : card3GlowStyle;
            const cardSwipeFeedbackStyles =
              index === 0
                ? card1SwipeFeedbackStyles
                : index === 1
                  ? card2SwipeFeedbackStyles
                  : card3SwipeFeedbackStyles;
            const cardSwipeStage =
              index === 0 ? card1SwipeStage : index === 1 ? card2SwipeStage : card3SwipeStage;
            const debugCardGradientColors: [string, string, string] = isDebugCard
              ? ([
                  withAlpha(cardTheme.accent, 0.64),
                  cardTheme.surface,
                  cardTheme.surface,
                ] as const)
              : completed
                ? ([
                    withAlpha(cardTheme.accent, 0.16),
                    withAlpha(cardTheme.surfaceMuted, 0.08),
                    withAlpha(cardTheme.surfaceMuted, 0.9),
                  ] as const)
                : [...cardGradientRecipe.baseColors];
            const cardSurfaceStyle = isDebugCard
              ? {
                  backgroundColor: 'transparent',
                  borderColor: 'transparent',
                }
              : completed
                ? {
                    backgroundColor: cardTheme.surfaceMuted,
                    borderColor: cardTheme.border,
                  }
                : {
                    backgroundColor: cardTheme.surface,
                    borderColor: cardTheme.border,
                  };
            const cardGesture = index === 0 ? card1Gesture : index === 1 ? card2Gesture : card3Gesture;

            return (
              <GestureDetector key={deck.id} gesture={cardGesture}>
                <Animated.View
                  {...getSharedTransitionProps(`deckCard-${deck.id}`)}
                  testID={`home-card-wrap-${deck.id}`}
                  style={[styles.deckCardWrap, cardAnimStyle]}
                >
                  <Pressable
                    testID={`home-card-${deck.id}`}
                    style={({ pressed }) => [
                      styles.deckCard,
                      WEB_STRETCH_CARD,
                      cardSurfaceStyle,
                      cardVariant.shell,
                      showCardAnimationDebug && styles.deckCardDebug,
                      pressed && styles.deckMainPressed,
                    ]}
                    onPress={() => handleDeckPress(deck.id, index)}
                    disabled={isNavigating}
                    hitSlop={12}
                    accessibilityRole="button"
                    accessibilityLabel={`${actionLabel} deck ${deck.title}`}
                    accessibilityHint={completed
                      ? `${progress.answered} de ${progress.total} ${t('home.card.statusReview').toLowerCase()}. ${t('home.card.review')}.`
                      : `${progress.answered} de ${progress.total} itens checados neste deck.`}
                  >
                    <Animated.View
                      pointerEvents="none"
                      style={[
                        styles.deckCardGradient,
                        cardGradientStyle,
                        isDebugCard && styles.deckCardGradientDebug,
                      ]}
                    >
                      <LinearGradient
                        colors={debugCardGradientColors}
                        start={cardGradientRecipe.baseStart}
                        end={cardGradientRecipe.baseEnd}
                        style={styles.deckGradientFill}
                      />
                    </Animated.View>
                    {!isDebugCard ? (
                      <Animated.View
                        pointerEvents="none"
                        style={[
                          styles.deckCardGlow,
                          cardGlowStyle,
                        ]}
                      >
                        <LinearGradient
                          colors={
                            completed
                              ? [
                                  withAlpha(cardTheme.accent, 0.12),
                                  withAlpha(cardTheme.accent, 0.04),
                                  'transparent',
                                ]
                              : [...cardGradientRecipe.glowColors]
                          }
                          start={cardGradientRecipe.glowStart}
                          end={cardGradientRecipe.glowEnd}
                          style={styles.deckGradientFill}
                        />
                      </Animated.View>
                    ) : null}
                    {!isDebugCard ? (
                      <View style={[styles.deckMain, cardVariant.main]}>
                        <Text style={[styles.deckNumberGhost, { color: withAlpha(cardTheme.accent, 0.14) }]}>
                          {String(index + 1).padStart(2, '0')}
                        </Text>
                        {index === 0 && showFirstRunHelper ? (
                          <View
                            style={[
                              styles.deckFirstRunBadge,
                              {
                                borderColor: withAlpha(cardTheme.accent, 0.16),
                                backgroundColor: withAlpha(cardTheme.accent, 0.08),
                              },
                            ]}
                          >
                            <Text style={[styles.deckFirstRunBadgeText, { color: cardTheme.accent }]}>
                              {t('home.card.badge.startHere')}
                            </Text>
                          </View>
                        ) : null}
                        <View style={styles.deckTopRow}>
                          <View
                            style={[
                              styles.deckCountPill,
                              {
                                backgroundColor: withAlpha(cardTheme.accent, 0.12),
                              },
                              { borderColor: withAlpha(cardTheme.accent, 0.18) },
                            ]}
                          >
                            <Text style={[styles.deckCount, { color: cardTheme.accent }]}>
                              {`${progress.answered}/${progress.total}`}
                            </Text>
                          </View>
                          <View style={styles.deckTopRight}>
                            <Animated.View style={[styles.deckArrowButton, cardSwipeFeedbackStyles.arrowStyle]}>
                              <Text style={styles.deckActionArrow}>{'\u2197'}</Text>
                            </Animated.View>
                          </View>
                        </View>

                        <View style={[styles.deckBody, cardVariant.body, WEB_SHRINK_FLEX_CHILD]}>
                          <Text style={[styles.deckTitle, cardVariant.title]}>{deck.title}</Text>
                          <Text style={styles.deckSubtitle}>{cardSubtitle}</Text>
                          {statusLabel ? (
                            <Text
                              style={[
                                styles.deckStatusInfo,
                                cardVariant.statusPill,
                                {
                                  color: cardTheme.accent,
                                },
                              ]}
                            >
                              {statusLabel}
                            </Text>
                          ) : null}
                        </View>
                    </View>
                  ) : null}
                  </Pressable>
                  <Animated.View
                    testID={`home-swipe-hint-${deck.id}`}
                    pointerEvents="none"
                    style={styles.deckSwipeHintWrap}
                  >
                    <Animated.View style={[styles.deckSwipeHintPill, cardSwipeFeedbackStyles.hintStyle]}>
                      <Animated.View style={styles.deckSwipeHintStack}>
                        <Animated.Text
                          testID={`home-swipe-hint-label-idle-${deck.id}`}
                          numberOfLines={2}
                          style={[styles.deckSwipeHintText, cardSwipeFeedbackStyles.idleLabelStyle]}
                        >
                          {t('home.card.swipe.idle')}
                        </Animated.Text>
                        <Animated.Text
                          testID={`home-swipe-hint-label-armed-${deck.id}`}
                          numberOfLines={2}
                          style={[styles.deckSwipeHintText, cardSwipeFeedbackStyles.armedLabelStyle]}
                        >
                          {t('home.card.swipe.armed')}
                        </Animated.Text>
                      </Animated.View>
                    </Animated.View>
                  </Animated.View>
                </Animated.View>
              </GestureDetector>
            );
          })}
        </Animated.View>
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  menuOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
  },
  menuDismissLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
  },
  boxNonePointerEvents: {
    pointerEvents: 'box-none',
  },
  errorState: {
    flex: 1,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.block,
  },
  errorTitle: {
    fontSize: TYPE_SCALE.headline,
    lineHeight: 36,
    letterSpacing: -1,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.text,
    marginBottom: SPACING.sm,
    textAlign: 'center',
    fontFamily: FONT_FAMILIES.bold,
  },
  errorText: {
    fontSize: TYPE_SCALE.body,
    fontWeight: FONT_WEIGHT.regular,
    color: COLORS.textMuted,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: SPACING.xl,
    fontFamily: FONT_FAMILIES.regular,
  },
  retryButton: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    paddingHorizontal: SPACING.inset,
    paddingVertical: SPACING.md,
    minHeight: 48,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  retryButtonPressed: {
    opacity: 0.88,
  },
  buttonPressed: {
    opacity: 0.88,
  },
  retryButtonText: {
    color: COLORS.text,
    fontSize: TYPE_SCALE.label,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: 0.6,
    fontFamily: FONT_FAMILIES.bold,
  },
  content: {
  },
  header: {
    position: 'relative',
    zIndex: 30,
    overflow: 'visible',
    marginBottom: SPACING.block,
    gap: SPACING.sm,
  },
  headerTopRow: {
    position: 'relative',
    zIndex: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },
  headerProgressRail: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginTop: SPACING.xs,
  },
  headerProgressSegment: {
    flex: 1,
    height: 6,
    borderRadius: RADII.pill,
  },
  headerProgressSegmentFirst: {},
  headerProgressSegmentLast: {},
  headerProgressSegmentComplete: {
    backgroundColor: COLORS.successFill,
  },
  headerProgressSegmentActive: {
    backgroundColor: withAlpha(COLORS.ember, 0.72),
  },
  headerProgressSegmentIdle: {
    backgroundColor: COLORS.paperSinged,
  },
  menuWrap: {
    position: 'relative',
    overflow: 'visible',
  },
  menuWrapOpen: {
    zIndex: 21,
  },
  menuTriggerPlaceholder: {
    width: 44,
    height: 44,
  },
  menuOverlayFrame: {
    position: 'absolute',
    left: 0,
    right: 0,
    paddingHorizontal: SPACING.screen,
    zIndex: 30,
  },
  menuOverlayAnchor: {
    width: '100%',
    alignSelf: 'center',
    alignItems: 'flex-end',
    overflow: 'visible',
  },
  menuOverlayMenuWrap: {
    position: 'absolute',
    top: 0,
    right: 0,
    zIndex: 31,
  },
  menuButton: {
    width: 44,
    height: 44,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: withAlpha(COLORS.borderSoft, 0.8),
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.shadow,
    shadowOpacity: 0.045,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },
  menuButtonPressed: {
    opacity: 0.84,
  },
  menuDotsRow: {
    marginTop: -1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
  },
  menuDot: {
    width: 4,
    height: 4,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.emberGlow,
  },
  menuPanel: {
    marginTop: 50,
    marginRight: 0,
    minWidth: 196,
    maxWidth: '100%',
    borderRadius: RADII.soft,
    borderWidth: 1,
    borderColor: withAlpha(COLORS.borderSoft, 0.82),
    backgroundColor: COLORS.surface,
    zIndex: 30,
    overflow: 'hidden',
    shadowColor: COLORS.shadow,
    shadowOpacity: 0.06,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2,
  },
  menuItem: {
    minHeight: 46,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSoft,
  },
  menuItemLast: {
    borderBottomWidth: 0,
  },
  menuItemPressed: {
    backgroundColor: COLORS.infoSurface,
  },
  menuItemText: {
    color: COLORS.text,
    fontSize: TYPE_SCALE.body,
    lineHeight: 22,
    fontWeight: FONT_WEIGHT.regular,
    fontFamily: FONT_FAMILIES.regular,
  },
  title: {
    ...TITLE_ROLES.screenHeaderTitle,
    flex: 1,
  },
  headerPreface: {
    paddingBottom: SPACING.sm,
  },
  deckList: {
    gap: SPACING.lg,
  },
  firstRunHelper: {
    borderRadius: RADII.softCard,
    borderWidth: 1,
    borderColor: withAlpha(COLORS.borderSoft, 0.92),
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.inset,
    gap: SPACING.sm,
  },
  firstRunHelperEyebrow: {
    fontSize: TYPE_SCALE.xs,
    lineHeight: 16,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 1.1,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
  },
  firstRunHelperTitle: {
    width: '100%',
    flexShrink: 1,
    fontSize: 20,
    lineHeight: 25,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
    letterSpacing: -0.5,
    color: COLORS.ink,
  },
  firstRunHelperBody: {
    width: '100%',
    flexShrink: 1,
    fontSize: TYPE_SCALE.base,
    lineHeight: 22,
    fontWeight: FONT_WEIGHT.regular,
    fontFamily: FONT_FAMILIES.regular,
    color: COLORS.bodySlate,
  },
  deckCardWrap: {
    position: 'relative',
    paddingBottom: SPACING.sm,
  },
  deckCard: {
    position: 'relative',
    borderRadius: RADII.softCard,
    borderWidth: 1,
    overflow: 'hidden',
    zIndex: 3,
    shadowColor: COLORS.shadow,
    shadowOpacity: 0.045,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 1,
  },
  deckCardGradient: {
    position: 'absolute',
    top: -28,
    right: -28,
    bottom: -28,
    left: -28,
    borderRadius: RADII.softCard + 28,
    opacity: 0.9,
  },
  deckCardGradientDebug: {},
  deckGradientFill: {
    ...StyleSheet.absoluteFillObject,
  },
  deckCardGlow: {
    position: 'absolute',
    width: 220,
    height: 220,
    right: -58,
    top: -76,
    borderRadius: 999,
  },
  deckCardWarm: {
    backgroundColor: COLORS.ember,
    borderColor: withAlpha(COLORS.emberGlow, 0.18),
  },
  deckCardLight: {
    backgroundColor: COLORS.successSurface,
    borderColor: withAlpha(COLORS.emberGlow, 0.16),
  },
  deckCardCompleted: {
    backgroundColor: COLORS.successSurface,
    borderColor: withAlpha(COLORS.successFill, 0.28),
  },
  deckMain: {
    position: 'relative',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xl,
    minHeight: 148,
    gap: SPACING.lg,
  },
  deckMainPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  deckNumberGhost: {
    position: 'absolute',
    right: -10,
    bottom: -20,
    fontSize: 112,
    lineHeight: 112,
    color: withAlpha(COLORS.surface, 0.28),
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
    letterSpacing: -4,
    zIndex: 0,
  },
  deckFirstRunBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xxs,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  deckFirstRunBadgeText: {
    fontSize: TYPE_SCALE.label,
    lineHeight: 18,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 0.6,
  },
  deckTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 1,
  },
  deckTopRight: {
    alignItems: 'flex-end',
    gap: SPACING.xxs,
  },
  deckSwipeHintWrap: {
    position: 'absolute',
    zIndex: 4,
    left: -116,
    top: '50%',
    width: 140,
    height: 40,
    marginTop: -20,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  deckCountPill: {
    alignSelf: 'flex-start',
    minHeight: 30,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xxs,
    borderRadius: RADII.pill,
    borderWidth: 1,
    backgroundColor: withAlpha(COLORS.surface, 0.94),
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: COLORS.shadow,
    shadowOpacity: 0.03,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  deckStatusInfo: {
    fontSize: TYPE_SCALE.sm,
    lineHeight: 18,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
    letterSpacing: 0,
    alignSelf: 'flex-start',
  },
  deckDivider: {
    display: 'none',
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: COLORS.borderSoft,
  },
  deckBody: {
    flex: 1,
    justifyContent: 'flex-start',
    minHeight: 74,
    paddingTop: 0,
    gap: SPACING.xs,
    zIndex: 1,
  },
  deckCount: {
    marginTop: 0,
    fontSize: TYPE_SCALE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    letterSpacing: 0,
    fontFamily: FONT_FAMILIES.semibold,
    lineHeight: 18,
  },
  deckTitle: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
    letterSpacing: -0.6,
    color: COLORS.ink,
  },
  deckSubtitle: {
    fontSize: TYPE_SCALE.base,
    lineHeight: 20,
    fontWeight: FONT_WEIGHT.regular,
    fontFamily: FONT_FAMILIES.regular,
    letterSpacing: 0,
    color: COLORS.textSecondary,
    width: '100%',
    flexShrink: 1,
  },
  deckRule: {
    height: 1,
    marginTop: SPACING.lg,
    backgroundColor: withAlpha(COLORS.borderSoft, 0.62),
  },
  deckActionArrow: {
    fontSize: 17,
    lineHeight: 34,
    fontFamily: FONT_FAMILIES.medium,
    fontWeight: FONT_WEIGHT.medium,
    textAlign: 'center',
    color: COLORS.ink,
  },
  deckCardDebug: {
    borderWidth: 0,
    shadowOpacity: 0,
  },
  deckSwipeHintPill: {
    minHeight: 34,
    minWidth: 96,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xxs,
    borderRadius: RADII.pill,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: withAlpha(COLORS.surface, 0.92),
    shadowColor: COLORS.shadow,
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
    overflow: 'hidden',
  },
  deckSwipeHintStack: {
    position: 'relative',
    alignSelf: 'stretch',
    minHeight: 28,
  },
  deckSwipeHintText: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 14,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
    letterSpacing: 0.4,
    color: COLORS.ink,
  },
  deckSwipeHintArmedText: {
    letterSpacing: 0.4,
  },
  deckArrowButton: {
    width: 44,
    height: 44,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: withAlpha(COLORS.borderSoft, 0.8),
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.shadow,
    shadowOpacity: 0.045,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
    overflow: 'hidden',
  },
});


