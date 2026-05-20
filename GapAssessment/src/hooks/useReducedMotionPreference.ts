import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

export function useReducedMotionPreference(initialValue: boolean | null = false) {
  const [isReducedMotion, setIsReducedMotion] = useState<boolean | null>(initialValue);

  useEffect(() => {
    let isMounted = true;

    if (typeof AccessibilityInfo.isReduceMotionEnabled === 'function') {
      AccessibilityInfo.isReduceMotionEnabled()
        .then((enabled) => {
          if (isMounted) {
            setIsReducedMotion(enabled);
          }
        })
        .catch(() => {
          if (isMounted) {
            setIsReducedMotion(false);
          }
        });
    }

    const subscription = typeof AccessibilityInfo.addEventListener === 'function'
      ? AccessibilityInfo.addEventListener('reduceMotionChanged', setIsReducedMotion)
      : null;

    return () => {
      isMounted = false;
      subscription?.remove?.();
    };
  }, []);

  return isReducedMotion;
}