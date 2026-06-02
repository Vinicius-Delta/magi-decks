import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { EntryRitualRenderableStatus } from '../screens/entryRitualData';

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
  EntryRitualPreview: { state: EntryRitualRenderableStatus };
  ImproveCarouselPreview: undefined;
  ReviewLayoutPreview: undefined;
  ReviewExpandMotionPreview: undefined;
  Card: { deckId: string };
  Review: { deckId: string };
};

export type OnboardingScreenProps = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;
export type HomeScreenProps = NativeStackScreenProps<RootStackParamList, 'Home'>;
export type EntryRitualScreenProps = NativeStackScreenProps<RootStackParamList, 'EntryRitual'>;
export type EntryRitualPreviewScreenProps = NativeStackScreenProps<RootStackParamList, 'EntryRitualPreview'>;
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
