import type { CardResponse } from '../types';

export type FocusLensAnalyticsStatus =
  | 'locked'
  | 'pre-reveal'
  | 'focus'
  | 'completion'
  | 'no-focus';

export type AnalyticsEventMap = {
  onboarding_completed: {
    mode: 'first-run' | 'review';
  };
  deck_started: {
    deck_id: string;
    has_completed_other_deck: boolean;
  };
  card_answered: {
    deck_id: string;
    card_id: string;
    response: CardResponse;
    answered_count: number;
    total_cards: number;
    is_final_card: boolean;
  };
  deck_completed: {
    deck_id: string;
    flagged_count: number;
  };
  review_summary_opened: {
    deck_id: string;
    entry: 'home_completed_deck';
  };
  focus_lens_unlocked: {
    eligible_count: number;
  };
  focus_lens_viewed: {
    status: FocusLensAnalyticsStatus;
    eligible_count: number;
    entry?: 'reminder';
  };
  focus_lens_revealed: {
    deck_id: string;
    card_id: string;
  };
  focus_lens_completed: {
    deck_id: string;
    card_id: string;
  };
  focus_lens_reminder_scheduled: {
    deck_id: string;
    card_id: string;
    replaced_existing: boolean;
  };
  user_data_reset: Record<string, never>;
};

export type AnalyticsEventName = keyof AnalyticsEventMap;

export type AnalyticsEventProperties<E extends AnalyticsEventName> = AnalyticsEventMap[E];

export const PREVIEW_ROUTE_SUFFIX = 'Preview';

export function isPreviewRoute(routeName: string | undefined): boolean {
  return routeName != null && routeName.endsWith(PREVIEW_ROUTE_SUFFIX);
}
