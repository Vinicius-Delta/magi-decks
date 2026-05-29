import { Easing } from 'react-native-reanimated';

export {
  REVIEW_EXPAND_REVEAL_PX,
  REVIEW_SWIPE_EASE,
  REVIEW_SWIPE_ENTER_MS,
  REVIEW_SWIPE_EXIT_MS,
} from '../../components/review/reviewAccordionSwipeMotion';

export const REVIEW_EXPAND_MOTION_EASE = Easing.bezier(0.16, 1, 0.3, 1);
export const REVIEW_EXPAND_MOTION_ENTER_MS = 420;
export const REVIEW_EXPAND_MOTION_EXIT_MS = 280;
export const REVIEW_EXPAND_MOTION_STAGGER_STEP_MS = 110;

export const REVIEW_SWIPE_PANEL_LAG = 0.08;