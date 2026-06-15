const posthogClientMock = {
  isPostHogEnabled: true,
  posthog: {},
};

jest.mock('../posthogClient', () => posthogClientMock);

import { isPreviewRoute } from '../events';
import { sanitizeScreenParams, trackScreenChange } from '../screenTracking';

describe('screenTracking', () => {
  beforeEach(() => {
    posthogClientMock.isPostHogEnabled = true;
  });

  it('detects preview routes', () => {
    expect(isPreviewRoute('FocusLensPreview')).toBe(true);
    expect(isPreviewRoute('Home')).toBe(false);
  });

  it('sanitizes deck params', () => {
    expect(sanitizeScreenParams({ deckId: 'portfolio' })).toEqual({ deck_id: 'portfolio' });
    expect(sanitizeScreenParams(undefined)).toEqual({});
  });

  it('tracks screen changes with sanitized params', () => {
    const screen = jest.fn();

    trackScreenChange({ screen }, 'Home', 'Card', { deckId: 'curriculo' });

    expect(screen).toHaveBeenCalledWith('Card', {
      route_name: 'Card',
      previous_screen: 'Home',
      deck_id: 'curriculo',
    });
  });

  it('skips preview routes', () => {
    const screen = jest.fn();

    trackScreenChange({ screen }, 'Home', 'ReviewLayoutPreview', undefined);

    expect(screen).not.toHaveBeenCalled();
  });
});
