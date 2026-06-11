export const FULL_APP_URL_ENV = 'NEXT_PUBLIC_DEMO_FULL_APP_URL';
export const DEFAULT_FULL_APP_URL = 'https://example.com/magi-decks';

export function getFullAppUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_DEMO_FULL_APP_URL?.trim();
  return configuredUrl && configuredUrl.length > 0
    ? configuredUrl
    : DEFAULT_FULL_APP_URL;
}

