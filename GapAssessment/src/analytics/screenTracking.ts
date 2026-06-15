import type PostHog from 'posthog-react-native';

import { isPreviewRoute } from './events';
import { isPostHogEnabled } from './posthogClient';

type PostHogScreenClient = Pick<PostHog, 'screen'>;

type ScreenRouteParams = {
  deckId?: string;
  deck_id?: string;
};

export function sanitizeScreenParams(params: unknown): Record<string, string> {
  if (!params || typeof params !== 'object') {
    return {};
  }

  const routeParams = params as ScreenRouteParams;
  const deckId = routeParams.deckId ?? routeParams.deck_id;

  return deckId ? { deck_id: deckId } : {};
}

export function trackScreenChange(
  client: PostHogScreenClient | null | undefined,
  previousRouteName: string | undefined,
  currentRouteName: string | undefined,
  params: unknown
): void {
  if (!isPostHogEnabled || !client || !currentRouteName) {
    return;
  }

  if (previousRouteName === currentRouteName) {
    return;
  }

  if (isPreviewRoute(currentRouteName)) {
    return;
  }

  client.screen(currentRouteName, {
    route_name: currentRouteName,
    ...(previousRouteName ? { previous_screen: previousRouteName } : {}),
    ...sanitizeScreenParams(params),
  });
}
