import { useCallback } from 'react';
import { usePostHog } from 'posthog-react-native';

import type { AnalyticsEventName, AnalyticsEventProperties } from './events';
import { trackEvent } from './track';

export function useAnalytics() {
  const posthog = usePostHog();

  const track = useCallback(
    <E extends AnalyticsEventName>(event: E, properties: AnalyticsEventProperties<E>) => {
      trackEvent(posthog, event, properties);
    },
    [posthog]
  );

  const reset = useCallback(() => {
    posthog?.reset();
  }, [posthog]);

  return { track, reset };
}
