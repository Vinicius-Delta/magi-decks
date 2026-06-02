import React, { useState, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  Platform,
  useWindowDimensions,
  type ListRenderItemInfo,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Constants from 'expo-constants';
import Animated, {
  cancelAnimation,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  withSequence,
  withRepeat,
  interpolate,
  interpolateColor,
  Extrapolation,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import type { HomeScreenProps } from '../navigation/types';
import { getDecks } from '../data/decks';
import type { DeckState } from '../types';
import { loadDeckStates, markDeckStarted } from '../storage/deckStorage';
import { recordDeckEntry } from '../storage/metricsStorage';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';
import { WEB_APP_FOREGROUND_FRAME, WEB_SHRINK_FLEX_CHILD, WEB_STRETCH_CARD, getScreenFrameStyle } from '../theme/layout';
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
import { useAppSession } from '../appSession/AppSessionContext';
import { triggerDiagnosticHaptic } from '../utils/diagnosticHaptics';
import { useSonicFeedback } from '../sonicFeedback/SonicFeedbackContext';
import { triggerSonicFeedback } from '../utils/sonicFeedback';
import {
  GLOBAL_NAV_SCROLL_CLEARANCE,
  GlobalNavigationOverlay,
  useGlobalNavigationVisibility,
} from '../components/GlobalNavigation';
import { ReminderToastOverlay, useReminderToast } from '../components/ReminderToast';

const BREATH_EASE = Easing.bezier(0.16, 1, 0.3, 1);
const GRADIENT_DRIFT_EASE = Easing.inOut(Easing.sin);
const COUNTER_SPARKLE_SIZE = 12;
const HOME_DRAWER_WIDTH_RATIO = 0.82;
const HOME_DRAWER_MAX_WIDTH = 360;
const HOME_DRAWER_CLOSE_THRESHOLD = 0.24;
const HOME_DRAWER_APP_NAME = 'MAGI';
const HOME_DRAWER_CREATOR_NAME = 'Vinicius Santos';
const HOME_DRAWER_SOUND_COPYRIGHT = 'Sound: Tranquility by Helton Yan (CC BY 4.0)';

function compressProgress(progress: number, start: number, end: number) {
  'worklet';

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
  const idleLabelColor = withAlpha(accent, 0.24);
  const armedLabelColor = withAlpha(accent, 1);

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
      borderColor: interpolateColor(visualProgress, [0, 1], [idleHintBorderColor, armedHintBorderColor]),
      backgroundColor: interpolateColor(visualProgress, [0, 1], [idleHintBackgroundColor, armedHintBackgroundColor]),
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
      color: interpolateColor(visualProgress, [0, 1], [idleLabelColor, COLORS.textSecondary]),
    };
  });

  const armedLabelStyle = useAnimatedStyle(() => {
    const progress = threshold <= 0 ? 0 : Math.max(0, Math.min(1, dragX.value / threshold));
    const visualProgress = compressProgress(progress, 0.88, 1);

    return {
      opacity: visualProgress,
      transform: [{ translateY: interpolate(progress, [0, 1], [6, 0], Extrapolation.CLAMP) }],
      color: interpolateColor(visualProgress, [0, 1], [COLORS.textSecondary, armedLabelColor]),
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

function HomeOverflowDeckSeparator() {
  return <View style={styles.overflowDeckSeparator} />;
}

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
      borderColor: withAlpha(COLORS.ember, 0.24),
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
  const { requestUserDataReset } = useAppSession();
  const { isEnabled: isSonicFeedbackEnabled, setEnabled: setSonicFeedbackEnabled } = useSonicFeedback();
  const showCardAnimationDebug =
    Platform.OS === 'web' &&
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('cardAnimationDebug') === '1';
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const insets = useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;
  const [deckStates, setDeckStates] = useState<Record<string, DeckState>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const isReducedMotion = useReducedMotionPreference() === true;
  const [isNavigating, setIsNavigating] = useState(false);
  const [reminderToastMessage, setReminderToastMessage] = useState<string | null>(null);
  const [isEraseConfirmationOpen, setIsEraseConfirmationOpen] = useState(false);
  const [isResettingUserData, setIsResettingUserData] = useState(false);
  const [eraseErrorMessage, setEraseErrorMessage] = useState<string | null>(null);
  const {
    displayMessage: reminderToastDisplayMessage,
    animatedStyle: reminderToastAnimatedStyle,
  } = useReminderToast(reminderToastMessage, isReducedMotion, {
    onDismiss: () => setReminderToastMessage(null),
  });
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const appVersion = Constants.expoConfig?.version ?? '1.0.0';
  const decks = useMemo(() => getDecks(locale), [locale]);
  const deckProgress = useMemo(() => {
    let answeredTotal = 0;
    let completedCount = 0;

    const deckSummaries = decks.map((deck) => {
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

    const inProgressIndex = deckSummaries.findIndex(
      (summary) => summary.answered > 0 && !summary.completed
    );

    return {
      answeredTotal,
      completedCount,
      totalDecks: decks.length,
      deckSummaries,
      inProgressIndex,
    };
  }, [deckStates, decks]);
  const deckSummaryById = useMemo(
    () => Object.fromEntries(deckProgress.deckSummaries.map((summary) => [summary.deck.id, summary])),
    [deckProgress.deckSummaries]
  );
  const heroDeckSummaries = useMemo(
    () => deckProgress.deckSummaries.slice(0, 3),
    [deckProgress.deckSummaries]
  );
  const overflowDeckSummaries = useMemo(
    () => deckProgress.deckSummaries.slice(3).map((summary, offset) => ({
      summary,
      absoluteIndex: offset + 3,
    })),
    [deckProgress.deckSummaries]
  );
  const showFirstRunHelper =
    route.params?.entry === 'onboarding-first-run' && deckProgress.answeredTotal === 0;
  const isAllDecksCompleted =
    deckProgress.totalDecks > 0 && deckProgress.completedCount === deckProgress.totalDecks;
  const hasActionableCompletedAnswer = useMemo(
    () =>
      Object.values(deckStates).some((deckState) =>
        Object.values(deckState.answers).some((answer) => answer.response === 'preciso-melhorar')
      ),
    [deckStates]
  );
  const showCompletedDiagnosisHelper = isAllDecksCompleted && !showFirstRunHelper;
  const completedDiagnosisHelperCopy = hasActionableCompletedAnswer
    ? {
        eyebrow: t('home.completedHelper.actionable.eyebrow'),
        title: t('home.completedHelper.actionable.title'),
        body: t('home.completedHelper.actionable.body'),
      }
    : {
        eyebrow: t('home.completedHelper.calm.eyebrow'),
        title: t('home.completedHelper.calm.title'),
        body: t('home.completedHelper.calm.body'),
      };
  const screenOpacity = useSharedValue(1);
  const screenTranslateX = useSharedValue(0);
  const screenTranslateY = useSharedValue(0);
  const headerEnterProgress = useSharedValue(1);
  const headerAccentOpacity = useSharedValue(0);
  const titleEnterProgress = useSharedValue(0);
  const menuEnterProgress = useSharedValue(0);
  const menuDrawerTranslateX = useSharedValue(0);
  const ruleEnterProgress = useSharedValue(0);
  const hasLoadedOnce = useRef(false);
  const hasConsumedFirstRunEntry = useRef(false);
  const cardPressBlockedUntilRef = useRef<Record<number, number>>({});
  const isNavigatingRef = useRef(false);
  const deckSummaryByIdRef = useRef(deckSummaryById);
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
  const completedCounterSparkleProgress = useSharedValue(0);
  const [card1SwipeStage, setCard1SwipeStage] = useState<'idle' | 'dragging' | 'armed'>('idle');
  const [card2SwipeStage, setCard2SwipeStage] = useState<'idle' | 'dragging' | 'armed'>('idle');
  const [card3SwipeStage, setCard3SwipeStage] = useState<'idle' | 'dragging' | 'armed'>('idle');

  useEffect(() => {
    isNavigatingRef.current = isNavigating;
  }, [isNavigating]);

  useEffect(() => {
    const toastMessage = route.params?.reminderToast?.message;

    if (!toastMessage) {
      return;
    }

    setReminderToastMessage(toastMessage);
    navigation.setParams?.({ reminderToast: undefined });
  }, [navigation, route.params?.reminderToast?.message]);

  useEffect(() => {
    deckSummaryByIdRef.current = deckSummaryById;
  }, [deckSummaryById]);

  useEffect(() => {
    cancelAnimation(completedCounterSparkleProgress);

    if (isReducedMotion) {
      completedCounterSparkleProgress.value = 1;
      return;
    }

    completedCounterSparkleProgress.value = 0;
    completedCounterSparkleProgress.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 1500, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );

    return () => {
      cancelAnimation(completedCounterSparkleProgress);
    };
  }, [completedCounterSparkleProgress, isReducedMotion]);

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
    setIsEraseConfirmationOpen(false);
    setEraseErrorMessage(null);
  }, []);
  const toggleMenu = useCallback(() => {
    setIsMenuOpen((current) => !current);
    setIsEraseConfirmationOpen(false);
    setEraseErrorMessage(null);
  }, []);

  const loadAllStates = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      setDeckStates(await loadDeckStates(decks.map((deck) => deck.id)));
    } catch (error) {
      console.error('Failed to load home screen state:', error);
      setLoadError(t('home.error.loadFailed'));
    } finally {
      setIsLoading(false);
    }
  }, [decks, t]);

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
  const resetNavigatingState = useCallback(() => {
    isNavigatingRef.current = false;
    setIsNavigating(false);
  }, []);

  const getHeroPressState = (index: number) => {
    if (index === 0) {
      return { scale: card1PressScale, opacity: card1PressOpacity };
    }

    if (index === 1) {
      return { scale: card2PressScale, opacity: card2PressOpacity };
    }

    if (index === 2) {
      return { scale: card3PressScale, opacity: card3PressOpacity };
    }

    return null;
  };

  const handleDeckPress = useCallback(
    async (deckId: string, index: number) => {
      try {
        await markDeckStarted(deckId);
        const deckSummary = deckSummaryByIdRef.current[deckId];
        const hasCompletedOtherDeck = Object.values(deckSummaryByIdRef.current).some(
          (summary) => summary.deck.id !== deckId && summary.completed
        );
        await recordDeckEntry(deckId, hasCompletedOtherDeck);
        await triggerDiagnosticHaptic('deck-start');
        triggerSonicFeedback('deck-start');
        navigation.navigate('Card', { deckId });
      } catch (error) {
        console.error('Failed to handle deck press:', error);
        setLoadError(t('home.error.openDeck'));
        const pressState = getHeroPressState(index);

        if (pressState) {
          pressState.scale.value = withSpring(1, { stiffness: 300, damping: 28 });
          pressState.opacity.value = withTiming(1, { duration: 220, easing: BREATH_EASE });
        }

        resetNavigatingState();
      }
    },
    [card1PressOpacity, card1PressScale, card2PressOpacity, card2PressScale, card3PressOpacity, card3PressScale, navigation, resetNavigatingState, t]
  );

  const startDeckPress = useCallback(
    (deckId: string, index: number, skipPressBlock = false) => {
      if (isNavigatingRef.current) {
        return;
      }

      if (!skipPressBlock && (cardPressBlockedUntilRef.current[index] ?? 0) > Date.now()) {
        return;
      }

      setIsNavigating(true);
      isNavigatingRef.current = true;

      const deckSummary = deckSummaryByIdRef.current[deckId];
      if (deckSummary?.completed) {
        navigation.navigate('Review', { deckId });
        resetNavigatingState();
        return;
      }

      const pressState = getHeroPressState(index);

      if (isReducedMotion || !pressState) {
        handleDeckPress(deckId, index);
        return;
      }

      pressState.scale.value = withTiming(0.972, { duration: 180, easing: BREATH_EASE });
      pressState.opacity.value = withTiming(
        0.88,
        { duration: 180, easing: BREATH_EASE },
        () => {
          runOnJS(handleDeckPress)(deckId, index);
        }
      );
    },
    [card1PressOpacity, card1PressScale, card2PressOpacity, card2PressScale, card3PressOpacity, card3PressScale, handleDeckPress, isReducedMotion, navigation, resetNavigatingState]
  );

  const scrollContentStyle = React.useMemo(
    () => getScreenFrameStyle(insets, { bottom: SPACING.section + GLOBAL_NAV_SCROLL_CLEARANCE }),
    [insets.bottom, insets.top]
  );
  const {
    isVisible: isGlobalNavigationVisible,
    handleScroll: handleGlobalNavigationScroll,
  } = useGlobalNavigationVisibility();
  const menuDrawerWidth = useMemo(
    () => Math.min(Math.round(windowWidth * HOME_DRAWER_WIDTH_RATIO), HOME_DRAWER_MAX_WIDTH),
    [windowWidth]
  );
  const handleOverflowDeckPress = useCallback((deckId: string, absoluteIndex: number) => {
    startDeckPress(deckId, absoluteIndex);
  }, [startDeckPress]);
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
    if (!isMenuOpen) {
      menuDrawerTranslateX.value = -menuDrawerWidth;
      return;
    }

    menuDrawerTranslateX.value = isReducedMotion
      ? withTiming(0, { duration: 140, easing: Easing.out(Easing.quad) })
      : withTiming(0, { duration: 230, easing: Easing.out(Easing.cubic) });
  }, [isMenuOpen, isReducedMotion, menuDrawerTranslateX, menuDrawerWidth]);

  useEffect(() => {
    if (!isLoading && !loadError && !hasLoadedOnce.current) {
      hasLoadedOnce.current = true;
      cancelAnimation(cardEnterProgress);

      if (isReducedMotion) {
        headerEnterProgress.value = 1;
        cardEnterProgress.value = 1;
        titleEnterProgress.value = 1;
        menuEnterProgress.value = 1;
        ruleEnterProgress.value = 1;
      } else {
        headerEnterProgress.value = 1;
        titleEnterProgress.value = withTiming(1, { duration: 480, easing: BREATH_EASE });
        menuEnterProgress.value = withDelay(
          140,
          withTiming(1, { duration: 360, easing: BREATH_EASE })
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
        cardEnterProgress.value = withDelay(
          cardEnterDelay,
          withTiming(1, {
            duration: cardEnterDuration,
            easing: BREATH_EASE,
          })
        );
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
        'worklet';

        dragActive.value = 1;
        dragMoved.value = 0;
        runOnJS(updateCardSwipeStage)(index, 'dragging');
      })
      .onUpdate((event) => {
        'worklet';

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
        'worklet';

        if (isHomeCardSwipeArmed(event.translationX, homeCardSwipeThreshold)) {
          dragX.value = withSpring(0, { stiffness: 260, damping: 24, mass: 0.9 });
          dragY.value = withSpring(0, { stiffness: 260, damping: 24, mass: 0.9 });
          runOnJS(updateCardSwipeStage)(index, 'idle');
          runOnJS(startDeckPress)(deckId, index, true);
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
        'worklet';

        dragActive.value = 0;
        dragMoved.value = 0;
        dragX.value = withSpring(0, { stiffness: 260, damping: 24, mass: 0.9 });
        dragY.value = withSpring(0, { stiffness: 260, damping: 24, mass: 0.9 });
        runOnJS(updateCardSwipeStage)(index, 'idle');
      });
  };

  const card1Gesture = useMemo(
    () => createCardPanGesture(0, decks[0].id, card1DragX, card1DragY, card1DragActive, card1DragMoved),
    [blockCardPress, card1DragActive, card1DragMoved, card1DragX, card1DragY, clearCardPressBlock, decks, homeCardSwipeThreshold, startDeckPress, updateCardSwipeStage]
  );
  const card2Gesture = useMemo(
    () => createCardPanGesture(1, decks[1].id, card2DragX, card2DragY, card2DragActive, card2DragMoved),
    [blockCardPress, card2DragActive, card2DragMoved, card2DragX, card2DragY, clearCardPressBlock, decks, homeCardSwipeThreshold, startDeckPress, updateCardSwipeStage]
  );
  const card3Gesture = useMemo(
    () => createCardPanGesture(2, decks[2].id, card3DragX, card3DragY, card3DragActive, card3DragMoved),
    [blockCardPress, card3DragActive, card3DragMoved, card3DragX, card3DragY, clearCardPressBlock, decks, homeCardSwipeThreshold, startDeckPress, updateCardSwipeStage]
  );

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

  const menuBackdropTransitionStyle = useAnimatedStyle(
    () => ({
      opacity: interpolate(
        menuDrawerTranslateX.value,
        [-menuDrawerWidth, 0],
        [0, 1],
        Extrapolation.CLAMP
      ),
    }),
    [menuDrawerWidth]
  );

  const menuDrawerTransitionStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: menuDrawerTranslateX.value }],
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

  const completedCounterSparkleStyle = useAnimatedStyle(() => {
    if (isReducedMotion) {
      return {
        opacity: 0.84,
        transform: [{ scale: 1 }],
      };
    }

    return {
      opacity: interpolate(completedCounterSparkleProgress.value, [0, 0.5, 1], [0.56, 1, 0.62], Extrapolation.CLAMP),
      transform: [
        {
          scale: interpolate(completedCounterSparkleProgress.value, [0, 0.5, 1], [0.9, 1.08, 0.94], Extrapolation.CLAMP),
        },
      ],
    };
  }, [isReducedMotion]);

  const menuDrawerSwipeGesture = useMemo(
    () =>
      Gesture.Pan()
        .onUpdate((event) => {
          if (!isMenuOpen) {
            return;
          }

          const clampedX = Math.max(-menuDrawerWidth, Math.min(0, event.translationX));
          menuDrawerTranslateX.value = clampedX;
        })
        .onEnd((event) => {
          if (!isMenuOpen) {
            return;
          }

          const shouldClose =
            event.translationX <= -menuDrawerWidth * HOME_DRAWER_CLOSE_THRESHOLD ||
            event.velocityX < -460;

          if (shouldClose) {
            if (isReducedMotion) {
              runOnJS(closeMenu)();
              return;
            }

            menuDrawerTranslateX.value = withTiming(
              -menuDrawerWidth,
              { duration: 170, easing: BREATH_EASE },
              (finished) => {
                if (finished) {
                  runOnJS(closeMenu)();
                }
              }
            );
            return;
          }

          menuDrawerTranslateX.value = isReducedMotion
            ? 0
            : withTiming(0, { duration: 160, easing: BREATH_EASE });
        }),
    [closeMenu, isMenuOpen, isReducedMotion, menuDrawerTranslateX, menuDrawerWidth]
  );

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
      resetNavigatingState();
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
      resetNavigatingState,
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

  const handleToggleSonicFeedback = useCallback(async () => {
    const nextEnabled = !isSonicFeedbackEnabled;
    closeMenu();

    const didPersist = await setSonicFeedbackEnabled(nextEnabled);
    if (didPersist && nextEnabled) {
      triggerSonicFeedback('sound-on');
    }
  }, [closeMenu, isSonicFeedbackEnabled, setSonicFeedbackEnabled]);

  const handleOpenEraseConfirmation = useCallback(() => {
    setEraseErrorMessage(null);
    setIsEraseConfirmationOpen(true);
  }, []);

  const handleCancelEraseUserData = useCallback(() => {
    setIsEraseConfirmationOpen(false);
    setEraseErrorMessage(null);
  }, []);

  const handleConfirmEraseUserData = useCallback(async () => {
    if (isResettingUserData) {
      return;
    }

    setIsResettingUserData(true);
    setEraseErrorMessage(null);

    let resetCompleted = false;

    try {
      await requestUserDataReset();
      resetCompleted = true;
    } catch (error) {
      console.error('Failed to erase user data from home menu:', error);
      setEraseErrorMessage(t('home.menu.eraseError'));
    } finally {
      if (!resetCompleted) {
        setIsResettingUserData(false);
      }
    }
  }, [isResettingUserData, requestUserDataReset, t]);

  const handleOpenEntryRitual = useCallback(() => {
    navigation.navigate('EntryRitual');
  }, [navigation]);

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
      <Svg accessible={false} width={18} height={18} viewBox="0 0 18 18">
        <Path
          d="M3 5.5h12"
          fill="none"
          stroke={COLORS.emberGlow}
          strokeWidth={1.8}
          strokeLinecap="round"
        />
        <Path
          d="M3 9h12"
          fill="none"
          stroke={COLORS.emberGlow}
          strokeWidth={1.8}
          strokeLinecap="round"
        />
        <Path
          d="M3 12.5h12"
          fill="none"
          stroke={COLORS.emberGlow}
          strokeWidth={1.8}
          strokeLinecap="round"
        />
      </Svg>
    </Pressable>
  );

  const renderDeckCountPill = useCallback(
    (
      answered: number,
      total: number,
      accent: string,
      surface: string,
      completed: boolean,
      sparkleTestID: string,
      pillStyle?: object
    ) => (
      <View
        style={[
          styles.deckCountPill,
          pillStyle,
          {
            backgroundColor: withAlpha(surface, 0.12),
            borderColor: withAlpha(accent, 0.18),
          },
        ]}
      >
        <View style={styles.deckCountContent}>
          <Text style={[styles.deckCount, { color: accent }]}>{`${answered}/${total}`}</Text>
          {completed ? (
            <Animated.View
              testID={sparkleTestID}
              style={[styles.deckCountSparkle, completedCounterSparkleStyle]}
              pointerEvents="none"
              accessible={false}
            >
              <Svg width={COUNTER_SPARKLE_SIZE} height={COUNTER_SPARKLE_SIZE} viewBox="0 0 12 12">
                <Path
                  d="M6 0.75L7.25 4.75L11.25 6L7.25 7.25L6 11.25L4.75 7.25L0.75 6L4.75 4.75L6 0.75Z"
                  fill={accent}
                />
              </Svg>
            </Animated.View>
          ) : null}
        </View>
      </View>
    ),
    [completedCounterSparkleStyle]
  );

  const renderOverflowDeckItem = useCallback(
    ({ item, index }: ListRenderItemInfo<(typeof overflowDeckSummaries)[number]>) => {
      const { summary, absoluteIndex } = item;
      const { deck, answered, total, completed } = summary;
      const cardTheme =
        HOME_CARD_THEMES[deck.id as keyof typeof HOME_CARD_THEMES] ?? HOME_CARD_THEMES.curriculo;
      const actionLabel = completed
        ? t('home.card.review')
        : answered === 0
          ? t('home.card.start')
          : t('home.card.continue');
      const cardSubtitle = t('home.card.subtitle.' + deck.id);

      return (
        <Animated.View style={deckListTransitionStyle}>
          <Pressable
            testID={`home-card-${deck.id}`}
            style={({ pressed }) => [
              styles.overflowDeckCard,
              index === 0 && styles.overflowDeckCardFirst,
              {
                backgroundColor: completed ? cardTheme.surfaceMuted : cardTheme.surface,
                borderColor: cardTheme.border,
              },
              pressed && styles.buttonPressed,
            ]}
            onPress={() => handleOverflowDeckPress(deck.id, absoluteIndex)}
            disabled={isNavigating}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={`${actionLabel} deck ${deck.title}`}
            accessibilityHint={completed
              ? `${answered} de ${total} ${t('home.card.statusReview').toLowerCase()}. ${t('home.card.review')}.`
              : `${answered} de ${total} itens checados neste deck.`}
          >
            <View style={styles.overflowDeckMetaRow}>
              {renderDeckCountPill(
                answered,
                total,
                cardTheme.accent,
                cardTheme.surface,
                completed,
                `home-counter-sparkle-overflow-${deck.id}`,
                styles.overflowDeckCountPill
              )}
              <Text style={[styles.overflowDeckAction, { color: cardTheme.accent }]}>{actionLabel}</Text>
            </View>
            <Text style={styles.overflowDeckTitle}>{deck.title}</Text>
            <Text style={styles.overflowDeckSubtitle}>{cardSubtitle}</Text>
          </Pressable>
        </Animated.View>
      );
    },
    [deckListTransitionStyle, handleOverflowDeckPress, isNavigating, renderDeckCountPill, t]
  );

  const homeListHeader = (
    <>
      {!showCardAnimationDebug ? (
        <Animated.View style={[styles.header, WEB_APP_FOREGROUND_FRAME, headerTransitionStyle]}>
          <View style={styles.headerTopRow}>
            <Animated.View style={[styles.menuWrap, isMenuOpen && styles.menuWrapOpen, menuTransitionStyle]}>
              {isMenuOpen ? <View style={styles.menuTriggerPlaceholder} /> : menuTrigger}
            </Animated.View>
            <Animated.View style={styles.titleScreenCenter} pointerEvents="none">
              <Animated.Text style={[styles.title, titleTransitionStyle]}>{t('home.title')}</Animated.Text>
            </Animated.View>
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
        {showCompletedDiagnosisHelper ? (
          <Pressable
            testID="home-completed-diagnosis-helper"
            style={({ pressed }) => [styles.firstRunHelper, pressed && styles.buttonPressed]}
            onPress={handleOpenEntryRitual}
            disabled={isNavigating}
            accessibilityRole="button"
            accessibilityLabel={completedDiagnosisHelperCopy.title}
          >
            <Text style={styles.firstRunHelperEyebrow}>{completedDiagnosisHelperCopy.eyebrow}</Text>
            <Text style={styles.firstRunHelperTitle}>{completedDiagnosisHelperCopy.title}</Text>
            <Text style={styles.firstRunHelperBody}>{completedDiagnosisHelperCopy.body}</Text>
          </Pressable>
        ) : null}
        {heroDeckSummaries.map((summary, index) => {
          const { deck, answered, total, completed } = summary;
          const cardTheme =
            HOME_CARD_THEMES[deck.id as keyof typeof HOME_CARD_THEMES] ?? HOME_CARD_THEMES.curriculo;
          const cardGradientRecipe =
            HOME_CARD_GRADIENT_RECIPES[deck.id as keyof typeof HOME_CARD_GRADIENT_RECIPES] ?? HOME_CARD_GRADIENT_RECIPES.curriculo;
          const cardSubtitle = t('home.card.subtitle.' + deck.id);
          const cardVariant = HOME_CARD_VARIANTS[index] ?? HOME_CARD_VARIANTS[0];
          const actionLabel = completed
            ? t('home.card.review')
            : answered === 0
              ? t('home.card.start')
              : t('home.card.continue');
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
                  onPress={() => startDeckPress(deck.id, index)}
                  disabled={isNavigating}
                  hitSlop={12}
                  accessibilityRole="button"
                  accessibilityLabel={`${actionLabel} deck ${deck.title}`}
                  accessibilityHint={completed
                    ? `${answered} de ${total} ${t('home.card.statusReview').toLowerCase()}. ${t('home.card.review')}.`
                    : `${answered} de ${total} itens checados neste deck.`}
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
                        {renderDeckCountPill(
                          answered,
                          total,
                          cardTheme.accent,
                          cardTheme.surface,
                          completed,
                          `home-counter-sparkle-hero-${deck.id}`
                        )}
                        <View style={styles.deckTopRight}>
                          <Animated.View style={[styles.deckArrowButton, cardSwipeFeedbackStyles.arrowStyle]}>
                            <Text style={styles.deckActionArrow}>{'\u2197'}</Text>
                          </Animated.View>
                        </View>
                      </View>

                      <View style={[styles.deckBody, cardVariant.body, WEB_SHRINK_FLEX_CHILD]}>
                        <Text style={[styles.deckTitle, cardVariant.title]}>{deck.title}</Text>
                        <Text style={styles.deckSubtitle}>{cardSubtitle}</Text>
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
                      <Animated.View
                        testID={`home-swipe-hint-label-idle-${deck.id}`}
                        style={[styles.deckSwipeHintLabelLayer, cardSwipeFeedbackStyles.idleLabelStyle]}
                      >
                        <Text numberOfLines={1} style={styles.deckSwipeHintText}>
                          {t('home.card.swipe.idle')}
                        </Text>
                      </Animated.View>
                      <Animated.View
                        testID={`home-swipe-hint-label-armed-${deck.id}`}
                        style={[styles.deckSwipeHintLabelLayer, cardSwipeFeedbackStyles.armedLabelStyle]}
                      >
                        <Text numberOfLines={1} style={styles.deckSwipeHintText}>
                          {t('home.card.swipe.armed')}
                        </Text>
                      </Animated.View>
                    </Animated.View>
                  </Animated.View>
                </Animated.View>
              </Animated.View>
            </GestureDetector>
          );
        })}
      </Animated.View>
    </>
  );

  const homeListFooter = useMemo(() => {
    if (showCardAnimationDebug) {
      return null;
    }

    return (
      <View style={[styles.homeProgressRailFooter, WEB_APP_FOREGROUND_FRAME]} testID="home-progress-rail-footer">
        <View style={styles.headerProgressRail} accessible={false}>
          {deckProgress.deckSummaries.map((item, index) => {
            const deckTheme =
              HOME_CARD_THEMES[item.deck.id as keyof typeof HOME_CARD_THEMES] ?? HOME_CARD_THEMES.curriculo;
            const isCompleted = item.completed;
            const isInProgress = index === deckProgress.inProgressIndex;
            const segmentToneStyle = isCompleted
              ? { backgroundColor: withAlpha(deckTheme.accent, 0.9) }
              : isInProgress
                ? { backgroundColor: withAlpha(deckTheme.accent, 0.44) }
                : styles.headerProgressSegmentIdle;

            return (
              <View
                key={item.deck.id}
                style={[
                  styles.headerProgressSegment,
                  segmentToneStyle,
                  index === 0 && styles.headerProgressSegmentFirst,
                  index === deckProgress.deckSummaries.length - 1 && styles.headerProgressSegmentLast,
                ]}
              />
            );
          })}
        </View>
      </View>
    );
  }, [deckProgress.deckSummaries, deckProgress.inProgressIndex, showCardAnimationDebug]);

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

  return (
    <Animated.View style={[styles.screen, screenTransitionStyle]}>
      {reminderToastDisplayMessage ? (
        <ReminderToastOverlay
          message={reminderToastDisplayMessage}
          bottomInset={insets.bottom}
          animatedStyle={reminderToastAnimatedStyle}
          testID="home-reminder-success-toast"
        />
      ) : null}
      {isMenuOpen && !showCardAnimationDebug ? (
        <View style={[styles.menuOverlay, styles.boxNonePointerEvents]}>
          <Animated.View style={[styles.menuDismissLayerWrap, menuBackdropTransitionStyle]}>
            <Pressable
              style={styles.menuDismissLayer}
              onPress={closeMenu}
              accessibilityRole="button"
              accessibilityLabel={t('home.menu.close')}
              testID="home-menu-dismiss"
            />
          </Animated.View>
          <GestureDetector gesture={menuDrawerSwipeGesture}>
            <Animated.View
              style={[styles.menuPanel, { width: menuDrawerWidth }, menuDrawerTransitionStyle]}
              testID="home-menu-panel"
            >
              <Pressable
                onPress={closeMenu}
                style={({ pressed }) => [
                  styles.menuCloseButton,
                  { top: Math.max(insets.top, SPACING.sm) },
                  pressed && styles.menuCloseButtonPressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel={t('home.menu.close')}
                testID="home-menu-close-action"
              >
                <Text style={styles.menuCloseIcon}>×</Text>
              </Pressable>
              <View style={styles.menuPanelAccent} pointerEvents="none" />
              <View
                style={[
                  styles.menuPanelContentAnchor,
                  {
                    paddingBottom:
                      Math.max(insets.bottom + SPACING.lg, SPACING.section) +
                      Math.round(windowHeight * 0.1),
                  },
                ]}
              >
                {isEraseConfirmationOpen ? (
                  <View style={styles.menuConfirmPanel} testID="home-menu-erase-confirmation">
                    <Text style={styles.menuConfirmTitle}>{t('home.menu.eraseConfirmTitle')}</Text>
                    <Text style={styles.menuConfirmBody}>{t('home.menu.eraseConfirmBody')}</Text>
                    {eraseErrorMessage ? <Text style={styles.menuConfirmError}>{eraseErrorMessage}</Text> : null}
                    <View style={styles.menuConfirmActions}>
                      <Pressable
                        onPress={handleCancelEraseUserData}
                        style={({ pressed }) => [
                          styles.menuConfirmSecondary,
                          pressed && styles.menuConfirmSecondaryPressed,
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel={t('common.cancel')}
                        disabled={isResettingUserData}
                        testID="home-menu-erase-cancel"
                      >
                        <Text style={styles.menuConfirmSecondaryText}>{t('common.cancel')}</Text>
                      </Pressable>
                      <Pressable
                        onPress={handleConfirmEraseUserData}
                        style={({ pressed }) => [
                          styles.menuConfirmPrimary,
                          pressed && styles.menuConfirmPrimaryPressed,
                          isResettingUserData && styles.menuConfirmPrimaryDisabled,
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel={t('home.menu.eraseConfirmAction')}
                        disabled={isResettingUserData}
                        testID="home-menu-erase-confirm"
                      >
                        <Text style={styles.menuConfirmPrimaryText}>
                          {isResettingUserData ? t('home.menu.eraseInProgress') : t('home.menu.eraseConfirmAction')}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <>
                    <View style={styles.menuSheetBody}>
                      <View style={styles.menuSheetHeader}>
                        <Text style={styles.menuSheetTitle}>{t('home.menu.sheetTitle')}</Text>
                      </View>
                      <View style={styles.menuActionStack}>
                        <View style={styles.menuSheetSectionLead}>
                          <Text style={styles.menuSectionLabel}>{t('home.menu.guideLabel')}</Text>
                          <View style={styles.menuActionGroup}>
                            <Pressable
                              onPress={handleOpenTutorial}
                              style={({ pressed }) => [
                                styles.menuItem,
                                styles.menuItemLast,
                                pressed && styles.menuItemPressed,
                                pressed && styles.menuItemPressedMotion,
                              ]}
                              accessibilityRole="button"
                              accessibilityLabel={t('home.menu.tutorial')}
                              testID="home-menu-tutorial-action"
                            >
                              <Text style={styles.menuItemText}>{t('home.menu.tutorial')}</Text>
                            </Pressable>
                          </View>
                        </View>
                        <View style={styles.menuSheetSection}>
                          <Text style={styles.menuSectionLabel}>{t('home.menu.deviceLabel')}</Text>
                          <View style={styles.menuActionGroup}>
                            <Pressable
                              onPress={handleSwitchLanguage}
                              style={({ pressed }) => [
                                styles.menuItem,
                                pressed && styles.menuItemPressed,
                                pressed && styles.menuItemPressedMotion,
                              ]}
                              accessibilityRole="button"
                              accessibilityLabel={t('home.menu.language')}
                              testID="home-menu-language-action"
                            >
                              <View style={styles.menuItemSplitRow}>
                                <Text style={styles.menuItemText}>{t('home.menu.language')}</Text>
                                <Text style={styles.menuItemMetaText}>
                                  {locale === 'pt-BR' ? t('home.lang.en') : t('home.lang.pt')}
                                </Text>
                              </View>
                            </Pressable>
                            <Pressable
                              onPress={handleToggleSonicFeedback}
                              style={({ pressed }) => [
                                styles.menuItem,
                                styles.menuItemLast,
                                pressed && styles.menuItemPressed,
                                pressed && styles.menuItemPressedMotion,
                              ]}
                              accessibilityRole="button"
                              accessibilityLabel={t('home.menu.sonicFeedback')}
                              testID="home-menu-sonic-feedback-action"
                            >
                              <View style={styles.menuItemSplitRow}>
                                <Text style={styles.menuItemText}>{t('home.menu.sonicFeedback')}</Text>
                                <Text style={styles.menuItemMetaText}>
                                  {isSonicFeedbackEnabled ? t('home.menu.toggleOn') : t('home.menu.toggleOff')}
                                </Text>
                              </View>
                            </Pressable>
                          </View>
                        </View>
                        <View style={styles.menuSheetSectionLead}>
                          <Text style={styles.menuSectionLabel}>{t('home.menu.eraseLabel')}</Text>
                          <View style={styles.menuDangerGroup}>
                            <Pressable
                              onPress={handleOpenEraseConfirmation}
                              style={({ pressed }) => [
                                styles.menuDangerAction,
                                pressed && styles.menuDangerItemPressed,
                                pressed && styles.menuItemPressedMotion,
                              ]}
                              accessibilityRole="button"
                              accessibilityLabel={t('home.menu.eraseAll')}
                              testID="home-menu-erase-data-action"
                            >
                              <Text style={[styles.menuItemText, styles.menuItemDangerText]}>
                                {t('home.menu.eraseAll')}
                              </Text>
                            </Pressable>
                            <Text style={styles.menuDangerBody}>{t('home.menu.eraseConfirmBody')}</Text>
                          </View>
                        </View>
                      </View>
                    </View>
                    <View style={styles.menuInfoBlock} testID="home-menu-app-info">
                      <Text style={styles.menuInfoStamp}>{HOME_DRAWER_APP_NAME}</Text>
                      <Text style={styles.menuInfoLine}>{`${t('home.menu.versionLabel')} ${appVersion}`}</Text>
                      <Text style={styles.menuInfoLine}>{`${t('home.menu.creatorLabel')} ${HOME_DRAWER_CREATOR_NAME}`}</Text>
                      <Text style={styles.menuInfoLine}>{HOME_DRAWER_SOUND_COPYRIGHT}</Text>
                    </View>
                  </>
                )}
              </View>
            </Animated.View>
          </GestureDetector>
        </View>
      ) : null}
      <FlatList
        data={overflowDeckSummaries}
        renderItem={renderOverflowDeckItem}
        keyExtractor={(item) => item.summary.deck.id}
        ListHeaderComponent={homeListHeader}
        ListFooterComponent={homeListFooter}
        ItemSeparatorComponent={overflowDeckSummaries.length > 1 ? HomeOverflowDeckSeparator : undefined}
        style={styles.container}
        contentContainerStyle={[styles.content, scrollContentStyle]}
        showsVerticalScrollIndicator={false}
        onScroll={handleGlobalNavigationScroll}
        scrollEventThrottle={16}
        testID="home-scroll-view"
      />
      {!showCardAnimationDebug ? (
        <GlobalNavigationOverlay
          activeRoute="Home"
          onPressDeckCatalog={undefined}
          onPressEntryRitual={handleOpenEntryRitual}
          bottomInset={insets.bottom}
          visible={isGlobalNavigationVisible}
        />
      ) : null}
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
    zIndex: 40,
  },
  menuDismissLayerWrap: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: withAlpha(COLORS.ink, 0.24),
    zIndex: 10,
  },
  menuDismissLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 11,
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
    color: COLORS.ink,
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
    borderColor: COLORS.hairline,
  },
  retryButtonPressed: {
    opacity: 0.88,
  },
  buttonPressed: {
    opacity: 0.88,
  },
  retryButtonText: {
    color: COLORS.ink,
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
    gap: SPACING.xs,
  },
  headerTopRow: {
    position: 'relative',
    zIndex: 20,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
  },
  titleScreenCenter: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 0,
  },
  homeProgressRailFooter: {
    marginTop: SPACING.lg,
    paddingTop: SPACING.lg,
  },
  headerProgressRail: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  headerProgressSegment: {
    flex: 1,
    height: 6,
    borderRadius: RADII.pill,
  },
  headerProgressSegmentFirst: {},
  headerProgressSegmentLast: {},
  headerProgressSegmentComplete: {
    backgroundColor: COLORS.ember,
  },
  headerProgressSegmentActive: {
    backgroundColor: withAlpha(COLORS.ember, 0.72),
  },
  headerProgressSegmentIdle: {
    backgroundColor: COLORS.paperSinged,
  },
  menuWrap: {
    position: 'relative',
    zIndex: 1,
    overflow: 'visible',
  },
  menuWrapOpen: {
    zIndex: 21,
  },
  menuTriggerPlaceholder: {
    width: 44,
    height: 44,
  },
  menuButton: {
    width: 44,
    height: 44,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: withAlpha(COLORS.hairline, 0.8),
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.ink,
    shadowOpacity: 0.045,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },
  menuButtonPressed: {
    opacity: 0.84,
  },
  menuPanel: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    marginTop: 0,
    borderTopRightRadius: RADII.soft,
    borderBottomRightRadius: RADII.soft,
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
    borderWidth: 1,
    borderColor: withAlpha(COLORS.hairline, 0.82),
    backgroundColor: '#F9F5F0',
    zIndex: 20,
    overflow: 'hidden',
    shadowColor: COLORS.ink,
    shadowOpacity: 0.08,
    shadowRadius: 24,
    shadowOffset: { width: 8, height: 0 },
    elevation: 4,
    paddingTop: SPACING.section,
  },
  menuPanelAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: withAlpha(COLORS.ember, 0.42),
    zIndex: 3,
  },
  menuCloseButton: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    width: 40,
    height: 40,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: withAlpha(COLORS.hairline, 0.86),
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 4,
    shadowColor: COLORS.ink,
    shadowOpacity: 0.045,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },
  menuCloseButtonPressed: {
    opacity: 0.84,
    transform: [{ scale: 0.97 }],
  },
  menuCloseIcon: {
    color: COLORS.bodySlate,
    fontSize: 24,
    lineHeight: 24,
    fontWeight: FONT_WEIGHT.medium,
    fontFamily: FONT_FAMILIES.medium,
    marginTop: -1,
  },
  menuPanelContentAnchor: {
    flex: 1,
    justifyContent: 'space-between',
    backgroundColor: '#F9F5F0',
    paddingTop: SPACING.xxxl + SPACING.md,
  },
  menuConfirmPanel: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    gap: SPACING.md,
  },
  menuConfirmTitle: {
    color: COLORS.ink,
    fontSize: TYPE_SCALE.body,
    lineHeight: 20,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
  },
  menuConfirmBody: {
    color: COLORS.bodySlate,
    fontSize: TYPE_SCALE.base,
    lineHeight: 20,
    fontWeight: FONT_WEIGHT.regular,
    fontFamily: FONT_FAMILIES.regular,
  },
  menuConfirmError: {
    color: COLORS.curriculoAccent,
    fontSize: TYPE_SCALE.sm,
    lineHeight: 18,
    fontWeight: FONT_WEIGHT.medium,
    fontFamily: FONT_FAMILIES.medium,
  },
  menuConfirmActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  menuConfirmSecondary: {
    flex: 1,
    minHeight: 42,
    borderRadius: RADII.soft,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.sm,
  },
  menuConfirmSecondaryPressed: {
    backgroundColor: COLORS.paperBurn,
  },
  menuConfirmSecondaryText: {
    color: COLORS.ink,
    fontSize: TYPE_SCALE.sm,
    lineHeight: 18,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
  },
  menuConfirmPrimary: {
    flex: 1,
    minHeight: 42,
    borderRadius: RADII.soft,
    borderWidth: 1,
    borderColor: COLORS.warningFill,
    backgroundColor: COLORS.warningSurface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.sm,
  },
  menuConfirmPrimaryPressed: {
    backgroundColor: withAlpha(COLORS.warningFill, 0.16),
  },
  menuConfirmPrimaryDisabled: {
    opacity: 0.7,
  },
  menuConfirmPrimaryText: {
    color: COLORS.ink,
    fontSize: TYPE_SCALE.sm,
    lineHeight: 18,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
  },
  menuItem: {
    minHeight: 46,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: withAlpha(COLORS.hairline, 0.82),
  },
  menuItemLast: {
    borderBottomWidth: 0,
  },
  menuItemPressed: {
    backgroundColor: COLORS.paperBurn,
  },
  menuDangerItemPressed: {
    backgroundColor: withAlpha(COLORS.curriculoAccent, 0.14),
  },
  menuItemPressedMotion: {
    transform: [{ scale: 0.992 }, { translateY: 1 }],
  },
  menuItemText: {
    color: COLORS.ink,
    fontSize: TYPE_SCALE.body,
    lineHeight: 22,
    fontWeight: FONT_WEIGHT.regular,
    fontFamily: FONT_FAMILIES.regular,
  },
  menuItemDangerText: {
    color: COLORS.curriculoAccent,
  },
  menuItemSplitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  menuItemMetaText: {
    color: COLORS.bodySlate,
    fontSize: TYPE_SCALE.xs,
    lineHeight: 18,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  menuActionStack: {
    gap: SPACING.lg,
  },
  menuSheetBody: {
    paddingHorizontal: SPACING.md,
    gap: SPACING.xxl,
  },
  menuSheetHeader: {
    gap: SPACING.sm,
    paddingHorizontal: SPACING.sm,
  },
  menuSheetTitle: {
    color: COLORS.ink,
    fontSize: 24,
    lineHeight: 28,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
    letterSpacing: -0.4,
  },
  menuSheetSection: {
    gap: SPACING.sm,
  },
  menuSheetSectionLead: {
    gap: SPACING.sm,
    paddingTop: SPACING.lg,
  },
  menuSectionLabel: {
    color: COLORS.textSecondary,
    fontSize: TYPE_SCALE.xs,
    lineHeight: 16,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    paddingHorizontal: SPACING.sm,
  },
  menuActionGroup: {
    borderRadius: RADII.soft,
    borderWidth: 1,
    borderColor: withAlpha(COLORS.hairline, 0.88),
    backgroundColor: COLORS.surface,
    overflow: 'hidden',
  },
  menuDangerGroup: {
    borderRadius: RADII.soft,
    borderWidth: 1,
    borderColor: withAlpha(COLORS.warningFill, 0.34),
    backgroundColor: withAlpha(COLORS.warningSurface, 0.58),
    overflow: 'hidden',
    padding: SPACING.md,
    gap: SPACING.md,
  },
  menuDangerBody: {
    color: COLORS.bodySlate,
    fontSize: TYPE_SCALE.sm,
    lineHeight: 18,
    fontWeight: FONT_WEIGHT.regular,
    fontFamily: FONT_FAMILIES.regular,
    paddingLeft: SPACING.xs,
    width: 300,
  },
  menuDangerAction: {
    minHeight: 46,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    justifyContent: 'center',
    borderRadius: RADII.soft,
    borderWidth: 1,
    borderColor: withAlpha(COLORS.warningFill, 0.36),
    backgroundColor: withAlpha(COLORS.surface, 0.72),
  },
  menuInfoBlock: {
    marginTop: 30,
    paddingTop: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
    gap: SPACING.xxs,
  },
  menuInfoStamp: {
    color: COLORS.ink,
    fontSize: TYPE_SCALE.xs,
    lineHeight: 16,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  menuInfoLine: {
    color: COLORS.bodySlate,
    fontSize: TYPE_SCALE.xs,
    lineHeight: 16,
    fontWeight: FONT_WEIGHT.regular,
    fontFamily: FONT_FAMILIES.regular,
  },
  title: {
    ...TITLE_ROLES.screenHeaderTitle,
    fontSize: 16,
    lineHeight: 28,
    letterSpacing: -0.2,
    textAlign: 'center',
  },
  deckList: {
    gap: SPACING.lg,
  },
  overflowDeckCard: {
    borderRadius: RADII.softCard,
    borderWidth: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.lg,
    gap: SPACING.sm,
    shadowColor: COLORS.ink,
    shadowOpacity: 0.03,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 1,
  },
  overflowDeckCardFirst: {
    marginTop: SPACING.lg,
  },
  overflowDeckMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  overflowDeckCountPill: {
    minHeight: 28,
  },
  overflowDeckAction: {
    fontSize: TYPE_SCALE.label,
    lineHeight: 18,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  overflowDeckTitle: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
    letterSpacing: -0.4,
    color: COLORS.ink,
  },
  overflowDeckSubtitle: {
    fontSize: TYPE_SCALE.base,
    lineHeight: 22,
    fontWeight: FONT_WEIGHT.regular,
    fontFamily: FONT_FAMILIES.regular,
    color: COLORS.textSecondary,
  },
  overflowDeckSeparator: {
    height: SPACING.md,
  },
  firstRunHelper: {
    borderRadius: RADII.softCard,
    borderWidth: 1,
    borderColor: withAlpha(COLORS.hairline, 0.92),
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
    shadowColor: COLORS.ink,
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
    borderColor: withAlpha(COLORS.ember, 0.28),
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
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: COLORS.ink,
    shadowOpacity: 0.03,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  deckCountContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    height: '100%',
    gap: SPACING.xs,
  },
  deckCountSparkle: {
    width: COUNTER_SPARKLE_SIZE,
    height: COUNTER_SPARKLE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  deckDivider: {
    display: 'none',
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: COLORS.hairline,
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
    fontSize: TYPE_SCALE.body,
    lineHeight: 20,
    paddingBottom: 4,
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
    backgroundColor: withAlpha(COLORS.hairline, 0.62),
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
    shadowColor: COLORS.ink,
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
    overflow: 'hidden',
  },
  deckSwipeHintStack: {
    position: 'relative',
    alignSelf: 'center',
    width: '100%',
    minHeight: 28,
  },
  deckSwipeHintLabelLayer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deckSwipeHintText: {
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 14,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
    letterSpacing: 0.4,
    color: COLORS.ink,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  deckSwipeHintArmedText: {
    letterSpacing: 0.4,
  },
  deckArrowButton: {
    width: 44,
    height: 44,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: withAlpha(COLORS.hairline, 0.8),
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.ink,
    shadowOpacity: 0.045,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
    overflow: 'hidden',
  },
});
