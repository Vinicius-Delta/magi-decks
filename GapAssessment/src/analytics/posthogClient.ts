import PostHog from 'posthog-react-native';

const apiKey = process.env.EXPO_PUBLIC_POSTHOG_KEY ?? '';
const host = process.env.EXPO_PUBLIC_POSTHOG_HOST ?? 'https://us.i.posthog.com';
const internalFlag = process.env.EXPO_PUBLIC_POSTHOG_INTERNAL ?? '';

export const isPostHogEnabled = apiKey.length > 0;
export const isPostHogInternalUser = internalFlag === 'true' || internalFlag === '1';
export const posthogDistinctIdOverride = process.env.EXPO_PUBLIC_POSTHOG_DISTINCT_ID?.trim() ?? '';

export const posthog = new PostHog(apiKey || 'placeholder_key', {
  host,
  disabled: !isPostHogEnabled,
  captureAppLifecycleEvents: true,
});
