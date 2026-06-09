import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { FocusLensRenderableStatus } from '../screens/focusLensData';

export type RootStackParamList = {
  Onboarding: { mode?: 'first-run' | 'review' } | undefined;
  Home:
    | {
        entry?: 'onboarding-first-run';
        reminderToast?: {
          message: string;
        };
      }
    | undefined;
  FocusLens:
    | {
        entry?: 'reminder';
      }
    | undefined;
  FocusLensPreview: { state: FocusLensRenderableStatus };
  ImproveCarouselPreview: undefined;
  ReviewLayoutPreview: undefined;
  ReviewExpandMotionPreview: undefined;
  Card: { deckId: string };
  Review: { deckId: string };
};

export type OnboardingScreenProps = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;
export type HomeScreenProps = NativeStackScreenProps<RootStackParamList, 'Home'>;
export type FocusLensScreenProps = NativeStackScreenProps<RootStackParamList, 'FocusLens'>;
export type FocusLensPreviewScreenProps = NativeStackScreenProps<RootStackParamList, 'FocusLensPreview'>;
export type ImproveCarouselPreviewScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'ImproveCarouselPreview'
>;
export type ReviewLayoutPreviewScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'ReviewLayoutPreview'
>;
export type ReviewExpandMotionPreviewScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'ReviewExpandMotionPreview'
>;
export type CardScreenProps = NativeStackScreenProps<RootStackParamList, 'Card'>;
export type ReviewScreenProps = NativeStackScreenProps<RootStackParamList, 'Review'>;
