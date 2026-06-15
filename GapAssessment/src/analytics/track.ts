import type PostHog from 'posthog-react-native';

import type { AnalyticsEventName, AnalyticsEventProperties } from './events';
import { isPostHogEnabled } from './posthogClient';

type PostHogCaptureClient = Pick<PostHog, 'capture'>;

export function trackEvent<E extends AnalyticsEventName>(
  client: PostHogCaptureClient | null | undefined,
  event: E,
  properties: AnalyticsEventProperties<E>
): void {
  if (!isPostHogEnabled || !client) {
    return;
  }

  client.capture(event, properties);
}
