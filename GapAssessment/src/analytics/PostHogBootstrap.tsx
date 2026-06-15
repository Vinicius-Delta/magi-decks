import { useEffect } from 'react';
import { Platform } from 'react-native';
import { usePostHog } from 'posthog-react-native';

import { useLocale } from '../i18n/LocaleContext';
import { isPostHogEnabled, isPostHogInternalUser, posthogDistinctIdOverride } from './posthogClient';

export function PostHogBootstrap() {
  const posthog = usePostHog();
  const { locale } = useLocale();

  useEffect(() => {
    if (!isPostHogEnabled || !posthog) {
      return;
    }

    posthog.register({
      platform: Platform.OS,
      app_locale: locale,
      is_preview_route: false,
      ...(isPostHogInternalUser ? { $internal_or_test_user: true } : {}),
    });

    if (!isPostHogInternalUser) {
      return;
    }

    if (posthogDistinctIdOverride) {
      posthog.identify(posthogDistinctIdOverride, {
        $set: { $internal_or_test_user: true },
      });
      return;
    }

    posthog.setPersonProperties({ $internal_or_test_user: true });
  }, [locale, posthog]);

  return null;
}
