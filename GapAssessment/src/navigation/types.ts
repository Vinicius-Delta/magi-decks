import type { NativeStackScreenProps } from '@react-navigation/native-stack';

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
  EntryRitual:
    | {
        entry?: 'reminder';
      }
    | undefined;
  ImproveCarouselPreview: undefined;
  ReviewLayoutPreview: undefined;
  ReviewExpandMotionPreview: undefined;
  Card: { deckId: string };
  Review: { deckId: string };
};

export type OnboardingScreenProps = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;
export type HomeScreenProps = NativeStackScreenProps<RootStackParamList, 'Home'>;
export type EntryRitualScreenProps = NativeStackScreenProps<RootStackParamList, 'EntryRitual'>;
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
