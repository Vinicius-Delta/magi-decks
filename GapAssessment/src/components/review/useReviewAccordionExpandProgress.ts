import { useEffect, useState } from 'react';
import { useRef } from 'react';
import { Easing, runOnJS, useSharedValue, withTiming } from 'react-native-reanimated';

export const REVIEW_ACCORDION_DEFAULT_EASE = Easing.bezier(0.16, 1, 0.3, 1);
export const REVIEW_ACCORDION_DEFAULT_ENTER_MS = 420;
export const REVIEW_ACCORDION_DEFAULT_EXIT_MS = 280;

type UseReviewAccordionExpandProgressOptions = {
  enterMs?: number;
  exitMs?: number;
  easing?: typeof REVIEW_ACCORDION_DEFAULT_EASE;
  onExpandStart?: () => void;
};

export function useReviewAccordionExpandProgress(
  isExpanded: boolean,
  isReducedMotion: boolean,
  options: UseReviewAccordionExpandProgressOptions = {}
) {
  const enterMs = options.enterMs ?? REVIEW_ACCORDION_DEFAULT_ENTER_MS;
  const exitMs = options.exitMs ?? REVIEW_ACCORDION_DEFAULT_EXIT_MS;
  const easing = options.easing ?? REVIEW_ACCORDION_DEFAULT_EASE;
  const onExpandStart = options.onExpandStart;
  const progress = useSharedValue(isExpanded ? 1 : 0);
  const [isBodyMounted, setIsBodyMounted] = useState(isExpanded);
  const wasExpandedRef = useRef(isExpanded);

  useEffect(() => {
    const wasExpanded = wasExpandedRef.current;
    wasExpandedRef.current = isExpanded;

    if (isReducedMotion) {
      setIsBodyMounted(isExpanded);
      progress.value = isExpanded ? 1 : 0;
      return;
    }

    if (isExpanded) {
      setIsBodyMounted(true);

      if (!wasExpanded) {
        onExpandStart?.();
      }
    }

    progress.value = withTiming(
      isExpanded ? 1 : 0,
      { duration: isExpanded ? enterMs : exitMs, easing },
      (finished) => {
        if (finished && !isExpanded) {
          runOnJS(setIsBodyMounted)(false);
        }
      }
    );
  }, [easing, enterMs, exitMs, isExpanded, isReducedMotion, onExpandStart, progress]);

  return { progress, isBodyMounted, setIsBodyMounted };
}
