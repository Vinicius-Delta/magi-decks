import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

export function useReducedMotionPreference(initialValue: boolean | null = false) {
  const [isReducedMotion, setIsReducedMotion] = useState<boolean | null>(initialValue);
  const valueRef = useRef<boolean | null>(initialValue);

  useEffect(() => {
    let isMounted = true;
    const updateValue = (nextValue: boolean) => {
      if (!isMounted || valueRef.current === nextValue) {
        return;
      }

      valueRef.current = nextValue;
      setIsReducedMotion(nextValue);
    };

    if (typeof AccessibilityInfo.isReduceMotionEnabled === 'function') {
      AccessibilityInfo.isReduceMotionEnabled()
        .then(updateValue)
        .catch(() => {
          updateValue(false);
        });
    }

    const subscription = typeof AccessibilityInfo.addEventListener === 'function'
      ? AccessibilityInfo.addEventListener('reduceMotionChanged', updateValue)
      : null;

    return () => {
      isMounted = false;
      subscription?.remove?.();
    };
  }, []);

  return isReducedMotion;
}
