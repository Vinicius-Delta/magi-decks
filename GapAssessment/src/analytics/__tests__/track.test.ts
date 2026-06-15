const posthogClientMock = {
  isPostHogEnabled: false,
  posthog: {},
};

jest.mock('../posthogClient', () => posthogClientMock);

import { trackEvent } from '../track';

describe('trackEvent', () => {
  beforeEach(() => {
    posthogClientMock.isPostHogEnabled = false;
  });

  it('no-ops when PostHog is disabled', () => {
    const capture = jest.fn();

    trackEvent({ capture }, 'deck_started', {
      deck_id: 'portfolio',
      has_completed_other_deck: false,
    });

    expect(capture).not.toHaveBeenCalled();
  });

  it('no-ops when client is missing', () => {
    posthogClientMock.isPostHogEnabled = true;

    trackEvent(undefined, 'deck_started', {
      deck_id: 'portfolio',
      has_completed_other_deck: false,
    });
  });

  it('captures typed events when PostHog is enabled', () => {
    posthogClientMock.isPostHogEnabled = true;
    const capture = jest.fn();

    trackEvent({ capture }, 'card_answered', {
      deck_id: 'curriculo',
      card_id: 'curriculo-1',
      response: 'ja-fiz',
      answered_count: 1,
      total_cards: 12,
      is_final_card: false,
    });

    expect(capture).toHaveBeenCalledWith('card_answered', {
      deck_id: 'curriculo',
      card_id: 'curriculo-1',
      response: 'ja-fiz',
      answered_count: 1,
      total_cards: 12,
      is_final_card: false,
    });
  });
});
